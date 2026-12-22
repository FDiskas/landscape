/**
 * Pre-renders the finite set of Landscape × Lighting preset previews (6×8 = 48)
 * plus every Gallery preview into `src/assets/previews/<PREVIEW_RENDERER_VERSION>/`.
 * Run with: `bun scripts/prerender-previews.ts`
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { allPreRenderedPreviews, PREVIEW_RENDERER_VERSION } from "../src/app/previewKey";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "google-chrome",
  "chromium",
].filter((p): p is string => Boolean(p));

function findChrome(): string {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate.startsWith("/") && existsSync(candidate)) return candidate;
  }
  return CHROME_CANDIDATES[0] ?? "google-chrome";
}

async function waitForUrl(url: string, timeoutMs = 15_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await Bun.sleep(150);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const outDir = join("src", "assets", "previews", PREVIEW_RENDERER_VERSION);
await mkdir(outDir, { recursive: true });

const force = process.argv.includes("--force");
const entries = allPreRenderedPreviews();
const missing = force ? entries : entries.filter((entry) => !existsSync(join(outDir, `${entry.hash}.jpg`)));

if (missing.length === 0) {
  console.log(`All ${entries.length} previews for ${PREVIEW_RENDERER_VERSION} already exist in ${outDir}.`);
  process.exit(0);
}

console.log(`Pre-rendering ${missing.length}/${entries.length} previews for ${PREVIEW_RENDERER_VERSION} into ${outDir}...`);

const port = 3097;
const debugPort = 9422 + Math.floor(Math.random() * 300);
const userDataDir = `/tmp/landscape-prerender-${Date.now()}`;
await mkdir(userDataDir, { recursive: true });

const server = spawn("bun", ["src/index.ts"], {
  env: { ...process.env, PORT: String(port), NODE_ENV: "production" },
  stdio: ["ignore", "pipe", "pipe"],
});

const chrome = spawn(
  findChrome(),
  [
    "--headless=new",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    "--enable-gpu",
    "--ignore-gpu-blocklist",
    "--window-size=640,360",
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ],
  { stdio: ["ignore", "pipe", "pipe"] },
);

async function cleanup() {
  try { chrome.kill("SIGTERM"); } catch {}
  try { server.kill("SIGTERM"); } catch {}
  await Bun.sleep(250);
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.kill("SIGKILL"); } catch {}
}

try {
  await waitForUrl(`http://127.0.0.1:${port}/`);
  await waitForUrl(`http://127.0.0.1:${debugPort}/json/version`);
  const targets = (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
  const page = targets.find((t) => t.type === "page");
  if (!page) throw new Error("No headless Chrome page target available.");

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let seq = 0;
  const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  ws.onmessage = (event) => {
    const msg = JSON.parse(String(event.data));
    if (msg.method === "Runtime.consoleAPICalled") {
      console.error("[chrome]", msg.params.type, msg.params.args.map((a: any) => a.value ?? a.description).join(" "));
    } else if (msg.method === "Runtime.exceptionThrown") {
      console.error("[chrome-exc]", msg.params.exceptionDetails?.exception?.description ?? msg.params.exceptionDetails?.text);
    } else if (msg.id && pending.has(msg.id)) {
      const entry = pending.get(msg.id)!;
      pending.delete(msg.id);
      if (msg.error) entry.reject(new Error(msg.error.message));
      else entry.resolve(msg.result);
    }
  };
  const send = (method: string, params: Record<string, unknown> = {}) =>
    new Promise<any>((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${port}/?prerender=1&tier=low` });

  // Wait for __prerenderPreviews to mount
  let mounted = false;
  for (let i = 0; i < 60; i++) {
    const ready = await send("Runtime.evaluate", {
      expression: `({ ready: typeof window.__prerenderPreviews === "function", err: document.querySelector(".status.error")?.textContent ?? null })`,
      returnByValue: true,
    });
    const val = ready.result?.value;
    if (val?.err) throw new Error(`App startup error: ${val.err}`);
    if (val?.ready) {
      mounted = true;
      break;
    }
    await Bun.sleep(250);
  }
  if (!mounted) throw new Error("Timed out waiting for __prerenderPreviews hook");
  console.log("Hook ready; rendering previews one by one...");

  const started = Date.now();
  let totalBytes = 0;
  for (let idx = 0; idx < missing.length; idx++) {
    const entry = missing[idx]!;
    const evalRes = await send("Runtime.evaluate", {
      expression: `window.__prerenderOne(${JSON.stringify(entry.hash)})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (evalRes.exceptionDetails) {
      throw new Error(`Preview ${entry.id}: ${evalRes.exceptionDetails.exception?.description || evalRes.exceptionDetails.text}`);
    }
    const dataUrl = evalRes.result?.value as string;
    const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
    const buf = Buffer.from(base64, "base64");
    totalBytes += buf.byteLength;
    await writeFile(join(outDir, `${entry.hash}.jpg`), buf);
    if ((idx + 1) % 10 === 0 || idx === missing.length - 1) {
      console.log(`  rendered ${idx + 1}/${missing.length} (${entry.id}, ${(buf.byteLength / 1024).toFixed(1)} KB)`);
    }
  }
  ws.close();
  console.log(
    `Saved ${missing.length} previews (${(totalBytes / 1024).toFixed(1)} KB total) in ${((Date.now() - started) / 1000).toFixed(1)}s.`,
  );
} finally {
  await cleanup();
}
