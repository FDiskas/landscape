import { spawn } from "bun";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const userDataDir = mkdtempSync(join(tmpdir(), "chrome-check-"));
const port = 19222 + Math.floor(Math.random() * 1000);

const chrome = spawn([
  CHROME,
  "--headless=new",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${userDataDir}`,
  "--disable-gpu-program-cache",
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank",
], { stdout: "pipe", stderr: "pipe" });

async function waitForPort(p: number): Promise<string> {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${p}/json/version`);
      if (res.ok) {
        const data = await res.json() as { webSocketDebuggerUrl: string };
        return data.webSocketDebuggerUrl;
      }
    } catch {}
    await Bun.sleep(100);
  }
  throw new Error("Chrome CDP port never came up");
}

try {
  const wsUrl = await waitForPort(port);
  console.log("CDP OK:", wsUrl);
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json() as Array<{ webSocketDebuggerUrl: string; type: string }>;
  const page = targets.find((t) => t.type === "page");
  if (!page) throw new Error("No page target");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise<void>((resolve, reject) => {
    ws.onopen = () => resolve();
    ws.onerror = (e) => reject(e);
  });
  let id = 1;
  const send = (method: string, params: Record<string, unknown> = {}) =>
    new Promise<unknown>((resolve, reject) => {
      const reqId = id++;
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
  const res = await send("Runtime.evaluate", {
    expression: `(() => {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2');
      if (!gl) return { error: 'no webgl2' };
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      return {
        renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
        vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
        maxTexUnits: gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),
        max3D: gl.getParameter(gl.MAX_3D_TEXTURE_SIZE),
      };
    })()`,
    returnByValue: true,
  });
  console.log("WebGL2:", JSON.stringify(res));
  ws.close();
} finally {
  chrome.kill();
  await chrome.exited;
  rmSync(userDataDir, { recursive: true, force: true });
}
