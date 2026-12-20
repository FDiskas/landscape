import { spawn } from "bun";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const VERT = `#version 300 es
void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`;

async function waitForPort(p: number): Promise<void> {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${p}/json/version`);
      if (res.ok) return;
    } catch {}
    await Bun.sleep(100);
  }
  throw new Error("Chrome CDP port never came up");
}

/**
 * Injects a tiny unique floating-point salt into the final frag output so macOS Metal's
 * system-wide shader binary cache cannot serve a precompiled binary from disk across runs.
 */
function saltShader(src: string, runSalt: string): string {
  const idx = src.lastIndexOf("}");
  return src.slice(0, idx) + `\n  frag.a += (${runSalt}) * 1e-30;\n}\n`;
}

async function compileOnce(fragSource: string): Promise<{ ms: number; mslBytes: number; ok: boolean; error?: string; renderer: string }> {
  const userDataDir = mkdtempSync(join(tmpdir(), "chrome-compile-"));
  const port = 20000 + Math.floor(Math.random() * 10000);
  const chrome = spawn([
    CHROME,
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "--disable-gpu-program-cache",
    "--disable-gpu-shader-disk-cache",
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ], { stdout: "pipe", stderr: "pipe" });

  try {
    await waitForPort(port);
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
      new Promise<any>((resolve, reject) => {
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

    const expr = `((vertSrc, fragSrc) => {
      const c = document.createElement('canvas');
      c.width = 4; c.height = 4;
      const gl = c.getContext('webgl2');
      if (!gl) return { ms: -1, mslBytes: 0, ok: false, error: 'no webgl2', renderer: '' };
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const dbgSh = gl.getExtension('WEBGL_debug_shaders');
      const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const t0 = performance.now();
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, vertSrc);
      gl.compileShader(vs);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, fragSrc);
      gl.compileShader(fs);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      const ok = gl.getProgramParameter(prog, gl.LINK_STATUS);
      const ms = performance.now() - t0;
      const translated = dbgSh ? dbgSh.getTranslatedShaderSource(fs) : '';
      if (!ok) {
        const vsLog = gl.getShaderInfoLog(vs);
        const fsLog = gl.getShaderInfoLog(fs);
        const pLog = gl.getProgramInfoLog(prog);
        return { ms, mslBytes: translated.length, ok: false, error: [vsLog, fsLog, pLog].filter(Boolean).join(' | '), renderer };
      }
      return { ms, mslBytes: translated.length, ok: true, renderer };
    })(${JSON.stringify(VERT)}, ${JSON.stringify(fragSource)})`;

    const res = await send("Runtime.evaluate", { expression: expr, returnByValue: true });
    ws.close();
    return res.result.value;
  } finally {
    chrome.kill();
    await chrome.exited;
    rmSync(userDataDir, { recursive: true, force: true });
  }
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
}

const files = process.argv.slice(2);
const runs = 3;
const results: Record<string, { runs: number[]; mslBytes: number }> = {};
for (const f of files) results[f] = { runs: [], mslBytes: 0 };

const saltBase = Date.now() % 100000;
for (let r = 0; r < runs; r++) {
  for (let fi = 0; fi < files.length; fi++) {
    const f = files[fi]!;
    const raw = readFileSync(f, "utf8");
    const salted = saltShader(raw, `${saltBase + r * 100 + fi}.0001`);
    const out = await compileOnce(salted);
    if (!out.ok) {
      console.error(`COMPILE FAILED for ${f}:`, out.error);
      process.exit(1);
    }
    results[f]!.runs.push(Number(out.ms.toFixed(1)));
    results[f]!.mslBytes = out.mslBytes;
    console.log(`run ${r + 1} ${f}: ${out.ms.toFixed(1)} ms (msl=${out.mslBytes} B)`);
  }
}

const summary: Record<string, { runs: number[]; medianMs: number; mslBytes: number }> = {};
console.log("\nSUMMARY:");
for (const f of files) {
  const rec = results[f]!;
  const med = Number(median(rec.runs).toFixed(1));
  summary[f] = { runs: rec.runs, medianMs: med, mslBytes: rec.mslBytes };
  console.log(`${f}: runs=[${rec.runs.join(", ")}] median=${med} ms (msl=${rec.mslBytes} B)`);
}
writeFileSync(".tmp/tree-upgrade/compile-results.json", JSON.stringify(summary, null, 2));
