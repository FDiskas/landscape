import { spawn } from "bun";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { VIEWS, withCrowns } from "./views";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const distBase = process.argv[2] ?? ".tmp/tree-upgrade/dist-base";
const distNew = process.argv[3] ?? ".tmp/tree-upgrade/dist-new";
const pairs = Number(process.argv[4] ?? "3");
const filterArg = process.argv[5]; // optional comma-separated viewId:crowns or viewId

interface BenchCase {
  readonly id: string;
  readonly crowns: "solid" | "volume";
  readonly hash: string;
}

const DEFAULT_CASES: readonly { id: string; crowns: "solid" | "volume" }[] = [
  { id: "user-forest", crowns: "solid" },
  { id: "user-forest", crowns: "volume" },
  { id: "veg-edge", crowns: "solid" },
  { id: "veg-edge", crowns: "volume" },
  { id: "meadows-shore", crowns: "solid" },
  { id: "meadows-shore", crowns: "volume" },
  { id: "fjord-wall", crowns: "solid" },
  { id: "landing", crowns: "solid" },
  { id: "alpine", crowns: "solid" },
  { id: "orbital", crowns: "solid" },
];

const requested = filterArg
  ? filterArg.split(",").map((tok) => {
      const [id, crowns] = tok.split(":");
      return { id: id!, crowns: (crowns as "solid" | "volume") ?? "solid" };
    })
  : DEFAULT_CASES;

const cases: BenchCase[] = requested.map(({ id, crowns }) => {
  const view = VIEWS.find((v) => v.id === id);
  if (!view) throw new Error(`Unknown view: ${id}`);
  return { id, crowns, hash: withCrowns(view.hash, crowns) };
});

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

const portA = 18100 + Math.floor(Math.random() * 400);
const portB = 18600 + Math.floor(Math.random() * 400);
const serverA = spawn(["python3", "-m", "http.server", String(portA), "--directory", distBase, "--bind", "127.0.0.1"], {
  stdout: "pipe",
  stderr: "pipe",
});
const serverB = spawn(["python3", "-m", "http.server", String(portB), "--directory", distNew, "--bind", "127.0.0.1"], {
  stdout: "pipe",
  stderr: "pipe",
});

let activeChrome: ReturnType<typeof spawn> | null = null;
let activeDir: string | null = null;

const cleanup = async () => {
  try { activeChrome?.kill(); } catch {}
  try { serverA.kill(); } catch {}
  try { serverB.kill(); } catch {}
  await Promise.allSettled([activeChrome?.exited, serverA.exited, serverB.exited]);
  if (activeDir) rmSync(activeDir, { recursive: true, force: true });
};
process.on("SIGINT", async () => { await cleanup(); process.exit(130); });
process.on("SIGTERM", async () => { await cleanup(); process.exit(143); });

/**
 * Injected before page scripts: hooks WebGL2 drawArrays to sync with 1px readPixels on canvas resolve
 * draws so we measure true per-frame GPU time (accumulate + resolve) and total refine time.
 */
const HOOK_SCRIPT = `
(() => {
  window.__bench = { frameMs: [], firstFrameAt: 0, refinedAt: 0, draws: 0 };
  const px = new Uint8Array(4);
  const origDraw = WebGL2RenderingContext.prototype.drawArrays;
  let frameStart = 0;
  let sawAccum = false;
  WebGL2RenderingContext.prototype.drawArrays = function(mode, first, count) {
    const fb = this.getParameter(this.FRAMEBUFFER_BINDING);
    const w = this.canvas ? this.canvas.width : 0;
    const h = this.canvas ? this.canvas.height : 0;
    const isMainCanvas = w >= 1200 && h >= 700;
    if (isMainCanvas && fb !== null && !sawAccum) {
      // Flush prior work before starting main accumulation draw
      frameStart = performance.now();
      sawAccum = true;
    }
    const r = origDraw.call(this, mode, first, count);
    if (isMainCanvas && fb === null && sawAccum) {
      this.readPixels(0, 0, 1, 1, this.RGBA, this.UNSIGNED_BYTE, px);
      const dt = performance.now() - frameStart;
      window.__bench.draws++;
      if (window.__bench.draws === 1) window.__bench.firstFrameAt = performance.now();
      else window.__bench.frameMs.push(dt);
      sawAccum = false;
    }
    return r;
  };
})();
`;

function median(vals: readonly number[]): number {
  const s = [...vals].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] ?? 0;
}

async function runOnce(port: number, hash: string): Promise<{ gpuFrameMs: number; refineMs: number; samples: number }> {
  const cdpPort = 23000 + Math.floor(Math.random() * 5000);
  const userDataDir = mkdtempSync(join(tmpdir(), "chrome-ab-"));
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
    await send("Page.addScriptToEvaluateOnNewDocument", { source: HOOK_SCRIPT });
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1600,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await send("Page.navigate", { url: `http://127.0.0.1:${port}/index.html${hash}` });

    const deadline = performance.now() + 90_000;
    let done = false;
    while (performance.now() < deadline) {
      const check = await send("Runtime.evaluate", {
        expression: `document.querySelector('main')?.getAttribute('data-refined') === 'true'`,
        returnByValue: true,
      });
      if (check.result?.value === true) {
        done = true;
        break;
      }
      await Bun.sleep(80);
    }
    if (!done) throw new Error("Timed out waiting for refined");

    const data = await send("Runtime.evaluate", {
      expression: `(() => {
        const b = window.__bench;
        return {
          frameMs: b.frameMs,
          refineMs: b.firstFrameAt ? (performance.now() - b.firstFrameAt) : 0,
          draws: b.draws,
        };
      })()`,
      returnByValue: true,
    });
    ws.close();
    const val = data.result.value as { frameMs: number[]; refineMs: number; draws: number };
    // Drop first 2 frames (warm-up) when enough samples exist
    const steady = val.frameMs.length > 4 ? val.frameMs.slice(2) : val.frameMs;
    return {
      gpuFrameMs: Number(median(steady).toFixed(2)),
      refineMs: Number(val.refineMs.toFixed(0)),
      samples: val.draws,
    };
  } finally {
    try { chrome.kill(); } catch {}
    await chrome.exited;
    activeChrome = null;
    rmSync(userDataDir, { recursive: true, force: true });
    activeDir = null;
  }
}

try {
  await waitForHttp(`http://127.0.0.1:${portA}/`);
  await waitForHttp(`http://127.0.0.1:${portB}/`);

  const report: Record<string, {
    baseFrame: number[];
    newFrame: number[];
    baseRefine: number[];
    newRefine: number[];
    baseFrameMed: number;
    newFrameMed: number;
    frameDeltaPct: number;
    baseRefineMed: number;
    newRefineMed: number;
    refineDeltaPct: number;
  }> = {};

  for (const c of cases) {
    const key = `${c.id}-${c.crowns}`;
    const baseFrame: number[] = [];
    const newFrame: number[] = [];
    const baseRefine: number[] = [];
    const newRefine: number[] = [];

    for (let i = 0; i < pairs; i++) {
      const a = await runOnce(portA, c.hash);
      baseFrame.push(a.gpuFrameMs);
      baseRefine.push(a.refineMs);
      const b = await runOnce(portB, c.hash);
      newFrame.push(b.gpuFrameMs);
      newRefine.push(b.refineMs);
      console.log(`${key} pair ${i + 1}: Base=${a.gpuFrameMs}ms (${a.refineMs}ms) | New=${b.gpuFrameMs}ms (${b.refineMs}ms)`);
    }

    const baseFrameMed = median(baseFrame);
    const newFrameMed = median(newFrame);
    const baseRefineMed = median(baseRefine);
    const newRefineMed = median(newRefine);
    const frameDeltaPct = Number((((newFrameMed - baseFrameMed) / baseFrameMed) * 100).toFixed(1));
    const refineDeltaPct = Number((((newRefineMed - baseRefineMed) / baseRefineMed) * 100).toFixed(1));
    report[key] = {
      baseFrame, newFrame, baseRefine, newRefine,
      baseFrameMed, newFrameMed, frameDeltaPct,
      baseRefineMed, newRefineMed, refineDeltaPct,
    };
    console.log(`==> ${key}: frame ${baseFrameMed} -> ${newFrameMed} ms (${frameDeltaPct >= 0 ? "+" : ""}${frameDeltaPct}%) | refine ${baseRefineMed} -> ${newRefineMed} ms (${refineDeltaPct >= 0 ? "+" : ""}${refineDeltaPct}%)\n`);
  }

  writeFileSync(".tmp/tree-upgrade/ab-results.json", JSON.stringify(report, null, 2));
} finally {
  await cleanup();
}
