import { spawn } from "bun";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { VIEWS, withCrowns } from "./views";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const distDir = process.argv[2];
const outDir = process.argv[3];
const filterIds = process.argv[4]?.split(",").filter(Boolean);
const skipExisting = process.argv.includes("--skip-existing");

if (!distDir || !outDir) {
  console.error("Usage: bun capture.ts <distDir> <outDir> [comma,separated,ids] [--skip-existing]");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

async function waitForHttp(url: string): Promise<void> {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await Bun.sleep(100);
  }
  throw new Error(`HTTP server never came up at ${url}`);
}

const httpPort = 18000 + Math.floor(Math.random() * 1000);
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
process.on("SIGINT", async () => { await cleanup(); process.exit(130); });
process.on("SIGTERM", async () => { await cleanup(); process.exit(143); });

async function captureOne(key: string, hash: string, outPath: string): Promise<number> {
  const cdpPort = 22000 + Math.floor(Math.random() * 5000);
  const userDataDir = mkdtempSync(join(tmpdir(), "chrome-cap-"));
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
    const page = targets.find((t) => t.type === "page");
    if (!page) throw new Error("No page target");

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
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1600,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const t0 = performance.now();
    await send("Page.navigate", { url: `http://127.0.0.1:${httpPort}/index.html${hash}` });

    let refined = false;
    const deadline = performance.now() + 90_000;
    while (performance.now() < deadline) {
      const check = await send("Runtime.evaluate", {
        expression: `(() => {
          const m = document.querySelector('main');
          const err = document.querySelector('.error-banner, [role="alert"]');
          return { refined: m?.getAttribute('data-refined'), err: err?.textContent?.trim() || null };
        })()`,
        returnByValue: true,
      });
      const val = check.result?.value;
      if (val?.err && (val.err.toLowerCase().includes("shader") || val.err.toLowerCase().includes("webgl"))) {
        throw new Error(`Render error on ${key}: ${val.err}`);
      }
      if (val?.refined === "true") {
        refined = true;
        break;
      }
      await Bun.sleep(100);
    }
    if (!refined) throw new Error(`Timed out waiting for refined on ${key}`);
    const refineMs = performance.now() - t0;

    await send("Runtime.evaluate", {
      expression: `document.querySelector('main')?.classList.add('ui-hidden');`,
    });
    await Bun.sleep(50);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(outPath, Buffer.from(shot.data, "base64"));
    ws.close();
    return refineMs;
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
  const selected = filterIds && filterIds[0] !== "--skip-existing"
    ? VIEWS.filter((v) => filterIds.includes(v.id))
    : VIEWS;
  const summary: Record<string, { refineMs: number; file: string }> = {};

  for (const view of selected) {
    for (const crowns of view.crownsModes) {
      const key = `${view.id}-${crowns}`;
      const outPath = join(outDir, `${key}.png`);
      if (skipExisting && existsSync(outPath)) {
        console.log(`Skipped existing ${key}`);
        continue;
      }
      const ms = await captureOne(key, withCrowns(view.hash, crowns), outPath);
      summary[key] = { refineMs: Number(ms.toFixed(0)), file: outPath };
      console.log(`Captured ${key}: ${ms.toFixed(0)} ms -> ${outPath}`);
    }
  }
  writeFileSync(join(outDir, "capture-summary.json"), JSON.stringify(summary, null, 2));
} finally {
  await cleanup();
}
