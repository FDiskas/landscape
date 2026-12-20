import { spawn } from "bun";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { VIEWS, withCrowns } from "./views";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const distDir = process.argv[2] ?? ".tmp/tree-upgrade/dist-new";

async function waitForHttp(url: string): Promise<void> {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await Bun.sleep(100);
  }
  throw new Error(`HTTP never came up: ${url}`);
}

const httpPort = 18850 + Math.floor(Math.random() * 100);
const server = spawn(["python3", "-m", "http.server", String(httpPort), "--directory", distDir, "--bind", "127.0.0.1"], {
  stdout: "pipe",
  stderr: "pipe",
});

let activeChrome: ReturnType<typeof spawn> | null = null;
let activeDir: string | null = null;
const cleanup = async () => {
  try { activeChrome?.kill(); } catch {}
  try { server.kill(); } catch {}
  await Promise.allSettled([activeChrome?.exited, server.exited]);
  if (activeDir) rmSync(activeDir, { recursive: true, force: true });
};

const HOOK_EXPORT = `
(() => {
  window.__exportedJpg = null;
  const orig = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => {
    if (blob instanceof Blob && blob.type === 'image/jpeg') {
      blob.arrayBuffer().then((buf) => {
        const bytes = new Uint8Array(buf);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
          bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        window.__exportedJpg = btoa(bin);
      });
    }
    return orig(blob);
  };
})();
`;

async function export4KOnce(name: string, hash: string, qualityLabel: "Draft" | "High" = "Draft"): Promise<{ bytes: number; sha256: string; width: number; height: number; ms: number }> {
  const cdpPort = 25000 + Math.floor(Math.random() * 3000);
  const userDataDir = mkdtempSync(join(tmpdir(), "chrome-exp-"));
  activeDir = userDataDir;
  const chrome = spawn([
    CHROME,
    "--headless=new",
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    "--window-size=1600,900",
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ], { stdout: "pipe", stderr: "pipe" });
  activeChrome = chrome;

  try {
    await waitForHttp(`http://127.0.0.1:${cdpPort}/json/version`);
    const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json() as Array<{ webSocketDebuggerUrl: string; type: string }>;
    const page = targets.find((t) => t.type === "page")!;
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = (e) => reject(e);
    });
    let nextId = 1;
    const send = (method: string, params: Record<string, unknown> = {}) =>
      new Promise<any>((resolve, reject) => {
        const reqId = nextId++;
        const handler = (ev: MessageEvent) => {
          const msg = JSON.parse(String(ev.data));
          if (msg.id === reqId) {
            ws.removeEventListener("message", handler);
            if (msg.error) reject(new Error(JSON.stringify(msg.error)));
            else resolve(msg.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id: reqId, method, params }));
      });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", { source: HOOK_EXPORT });
    await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `http://127.0.0.1:${httpPort}/index.html${hash}` });

    // Wait for initial render to settle
    for (let i = 0; i < 400; i++) {
      const r = await send("Runtime.evaluate", {
        expression: `document.querySelector('main')?.getAttribute('data-refined') === 'true'`,
        returnByValue: true,
      });
      if (r.result?.value === true) break;
      await Bun.sleep(100);
    }

    const t0 = performance.now();
    // Open Save wallpaper panel
    await send("Runtime.evaluate", {
      expression: `document.querySelector('button[aria-label="Save wallpaper"]')?.click()`,
    });
    // Wait for Save panel and checkStillSupport to enable Render button
    for (let i = 0; i < 120; i++) {
      const ready = await send("Runtime.evaluate", {
        expression: `(() => {
          const btn = document.querySelector('.export-panel .primary-button');
          return btn && !btn.disabled;
        })()`,
        returnByValue: true,
      });
      if (ready.result?.value === true) break;
      await Bun.sleep(100);
    }

    // Select 4K UHD and requested quality, then click Render
    await send("Runtime.evaluate", {
      expression: `(() => {
        const radios = [...document.querySelectorAll('.export-panel [role="radio"]')];
        const r4k = radios.find(el => el.textContent?.includes('4K UHD'));
        const rQ = radios.find(el => el.textContent?.includes(${JSON.stringify(qualityLabel)}));
        r4k?.click();
        rQ?.click();
      })()`,
    });
    await Bun.sleep(100);
    await send("Runtime.evaluate", {
      expression: `document.querySelector('.export-panel .primary-button')?.click()`,
    });

    // Wait for JPEG blob capture
    let b64: string | null = null;
    const deadline = performance.now() + 180_000;
    while (performance.now() < deadline) {
      const check = await send("Runtime.evaluate", {
        expression: `(() => {
          const err = document.querySelector('.export-panel [role="alert"]')?.textContent?.trim() || null;
          return { done: window.__exportedJpg !== null, err };
        })()`,
        returnByValue: true,
      });
      if (check.result?.value?.err) {
        throw new Error(`Export error on ${name}: ${check.result.value.err}`);
      }
      if (check.result?.value?.done) {
        const got = await send("Runtime.evaluate", { expression: `window.__exportedJpg`, returnByValue: true });
        b64 = got.result.value;
        break;
      }
      await Bun.sleep(200);
    }
    if (!b64) throw new Error(`Timed out exporting 4K for ${name}`);
    const ms = performance.now() - t0;

    // Decode dimensions inside Chrome to verify 3840x2160
    const dims = await send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/jpeg;base64,' + window.__exportedJpg; });
        return { width: img.naturalWidth, height: img.naturalHeight };
      })()`,
    });

    const buf = Buffer.from(b64, "base64");
    const sha256 = createHash("sha256").update(buf).digest("hex");
    writeFileSync(`.tmp/tree-upgrade/proof/export4k-${name}.jpg`, buf);
    ws.close();
    return { bytes: buf.length, sha256, width: dims.result.value.width, height: dims.result.value.height, ms: Number(ms.toFixed(0)) };
  } finally {
    try { chrome.kill(); } catch {}
    await chrome.exited;
    activeChrome = null;
    rmSync(userDataDir, { recursive: true, force: true });
    activeDir = null;
  }
}

try {
  await waitForHttp(`http://127.0.0.1:${httpPort}/`);
  const meadows = withCrowns(VIEWS.find((v) => v.id === "meadows-shore")!.hash, "solid");
  const fjord = withCrowns(VIEWS.find((v) => v.id === "fjord-wall")!.hash, "solid");
  // Night / star-map scene stressing peak VRAM alongside StarMapLoader 8K/16K
  const nightStars = "#landscape=alpine&seed=10202&crowns=solid&lighting=night&clouds=0.15&c.x=1.299&c.z=0.75&c.altitude=0.34&c.yaw=-2.3562&c.pitch=0.12&c.fov=56&c.lat=46.58&c.lon=7.96";

  const m1 = await export4KOnce("meadows-shore-1", meadows, "Draft");
  console.log("4K meadows-shore run 1:", m1);
  const m2 = await export4KOnce("meadows-shore-2", meadows, "Draft");
  console.log("4K meadows-shore run 2:", m2);
  const deterministic = m1.sha256 === m2.sha256 && m1.bytes === m2.bytes;
  console.log("Double export byte-identical:", deterministic);

  const f1 = await export4KOnce("fjord-wall", fjord, "Draft");
  console.log("4K fjord-wall:", f1);

  const n1 = await export4KOnce("night-starmap", nightStars, "Draft");
  console.log("4K night-starmap (peak VRAM + StarMapLoader):", n1);

  const out = { meadowsRun1: m1, meadowsRun2: m2, deterministic, fjordWall: f1, nightStarMap: n1 };
  writeFileSync(".tmp/tree-upgrade/proof/export-4k-results.json", JSON.stringify(out, null, 2));
  if (!deterministic) throw new Error("Double export was NOT byte-identical!");
} finally {
  await cleanup();
}
