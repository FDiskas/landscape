/** Opens the app in a headless Chrome of its own, so that scripts can make pictures with the page's renderer. */
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { PROGRESS_BINDING, type PrerenderHost } from "../src/app/usePrerenderHook";

const PORT = 3097;
const READY_TIMEOUT_MS = 30_000;
const POLL_MS = 150;
/** What a shell reports for a program that Ctrl + C ended. */
const INTERRUPTED_EXIT_CODE = 130;
/** The headless shell for Windows comes without the shader compiler that WebGPU needs. */
const TEST_BUILD = process.platform === "win32" ? { browser: "chrome", executable: "chrome.exe" } : { browser: "chrome-headless-shell", executable: "chrome-headless-shell" };
const SYSTEM_CHROMES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
];
const PUPPETEER_CACHE = join(homedir(), ".cache", "puppeteer");

export interface PrerenderPage {
  /** Calls a function of the page's prerender hook and returns the file that it made. Some tell how much is done, 0 to 1. */
  make(kind: keyof PrerenderHost, name: string, onProgress?: (share: number) => void): Promise<Buffer>;
}

/** Test builds first: an installed Chrome may quit by itself during long headless work. */
function findChrome(): string {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const cache = join(PUPPETEER_CACHE, TEST_BUILD.browser);
  const testBuilds = existsSync(cache) ? [...new Bun.Glob(`*/*/${TEST_BUILD.executable}`).scanSync({ cwd: cache, absolute: true })] : [];
  const newest = testBuilds.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1);
  const found = newest ?? SYSTEM_CHROMES.find((path) => existsSync(path));
  if (!found) throw new Error(`No Chrome found. Set CHROME_PATH, or run: bunx @puppeteer/browsers install ${TEST_BUILD.browser}@stable --path "${PUPPETEER_CACHE}"`);
  return found;
}

async function poll<T>(what: string, attempt: () => Promise<T | null>): Promise<T> {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const result = await attempt().catch((problem) => {
      if (problem instanceof PageError) throw problem;
      return null;
    });
    if (result !== null) return result;
    await Bun.sleep(POLL_MS);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

class PageError extends Error {}

/** Runs code in the page through the DevTools protocol. */
class DevToolsPage implements PrerenderPage {
  private sequence = 0;
  private onProgress: ((share: number) => void) | undefined;
  private readonly pending = new Map<number, { resolve: (result: any) => void; reject: (problem: Error) => void }>();

  private constructor(private readonly socket: WebSocket) {
    socket.onmessage = ({ data }) => this.receive(JSON.parse(String(data)));
    socket.onclose = () => {
      for (const { reject } of this.pending.values()) reject(new Error("Chrome closed before the work was done."));
      this.pending.clear();
    };
  }

  static async connect(debugPort: number): Promise<DevToolsPage> {
    const targets = (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
    const target = targets.find(({ type }) => type === "page");
    if (!target) throw new Error("No headless Chrome page target available.");
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });
    return new DevToolsPage(socket);
  }

  async open(url: string): Promise<void> {
    await this.send("Page.enable");
    await this.send("Runtime.enable");
    await this.send("Runtime.addBinding", { name: PROGRESS_BINDING });
    await this.send("Page.navigate", { url });
    await poll("the prerender hook", async () => {
      const { ready, error } = await this.evaluate(`({ ready: Boolean(window.__prerender), error: document.querySelector(".status.error")?.textContent ?? null })`);
      if (error) throw new PageError(`App startup error: ${error}`);
      return ready || null;
    });
  }

  async make(kind: keyof PrerenderHost, name: string, onProgress?: (share: number) => void): Promise<Buffer> {
    this.onProgress = onProgress;
    const dataUrl: string = await this.evaluate(`window.__prerender.${kind}(${JSON.stringify(name)})`);
    return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  }

  close(): void {
    this.socket.close();
  }

  private async evaluate(expression: string): Promise<any> {
    const { result, exceptionDetails } = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  private send(method: string, params: Record<string, unknown> = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      const id = ++this.sequence;
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  private receive({ id, method, params, result, error }: any): void {
    if (method === "Runtime.consoleAPICalled") {
      console.error("[chrome]", params.type, params.args.map((argument: any) => argument.value ?? argument.description).join(" "));
    } else if (method === "Runtime.exceptionThrown") {
      console.error("[chrome]", params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    } else if (method === "Runtime.bindingCalled" && params.name === PROGRESS_BINDING) {
      this.onProgress?.(Number(params.payload));
    }
    const waiting = this.pending.get(id);
    if (!waiting) return;
    this.pending.delete(id);
    if (error) waiting.reject(new Error(error.message));
    else waiting.resolve(result);
  }
}

const hasEnded = ({ exitCode, signalCode }: ChildProcess): boolean => exitCode !== null || signalCode !== null;

async function stop(child: ChildProcess): Promise<void> {
  if (hasEnded(child)) return;
  const ended = new Promise((resolve) => child.once("exit", resolve));
  child.kill();
  await ended;
}

/** Starts the app and a browser, hands over the page, and stops both again, also on Ctrl + C. The query chooses renderer and quality. */
export async function withPrerenderPage(query: string, work: (page: PrerenderPage) => Promise<void>): Promise<void> {
  const chromePath = findChrome();
  const debugPort = 9422 + Math.floor(Math.random() * 300);
  const profile = await mkdtemp(join(tmpdir(), "landscape-prerender-"));
  const server = spawn("bun", ["src/index.ts"], { env: { ...process.env, PORT: String(PORT), NODE_ENV: "production" }, stdio: "ignore" });
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profile}`,
      ...(process.platform === "darwin" ? ["--use-angle=metal"] : []),
      "--enable-gpu",
      "--ignore-gpu-blocklist",
      "--window-size=640,360",
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const usePage = async () => {
    const app = `http://127.0.0.1:${PORT}/`;
    await poll("the app", async () => ((await fetch(app)).ok ? true : null));
    const page = await poll("Chrome", () => DevToolsPage.connect(debugPort));
    await page.open(`${app}?prerender=1&${query}`);
    await work(page);
    page.close();
  };
  const interruption = Promise.withResolvers<void>();
  let isInterrupted = false;
  const interrupt = () => {
    isInterrupted = true;
    interruption.resolve();
  };
  process.once("SIGINT", interrupt);
  process.once("SIGTERM", interrupt);
  try {
    await Promise.race([usePage(), interruption.promise]);
  } finally {
    await Promise.all([stop(server), stop(chrome)]);
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", interrupt);
    if (isInterrupted) process.exit(INTERRUPTED_EXIT_CODE);
  }
}
