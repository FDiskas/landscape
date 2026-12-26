import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { version } from "../../../package.json";
import type { PipelineSource } from "./fullscreenPipeline";
import { SHADER_WORKER_PATH, warmUpShader, type ShaderWorkerReply } from "./shaderWarmUp";

const SOURCE: PipelineSource = { label: "Test", shader: { code: "", uniforms: [], uniformByteLength: 0, textures: [], outputCount: 1 }, formats: [] };
const SHORT_SILENCE_MS = 20;
const LONG_SILENCE_MS = 60_000;

type Answer = (worker: FakeWorker) => void;

let answer: Answer = () => {};
let isKnownOption = true;

class FakeWorker {
  onerror: (() => void) | null = null;
  readonly port = {
    onmessage: null as ((event: { data: ShaderWorkerReply }) => void) | null,
    postMessage: () => answer(this),
    close() {},
  };

  constructor(readonly url: string, options: { readonly extendedLifetime: boolean }) {
    if (isKnownOption) void options.extendedLifetime;
  }

  reply(data: ShaderWorkerReply): void {
    this.port.onmessage?.({ data });
  }
}

describe("warmUpShader", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "SharedWorker");

  beforeEach(() => {
    isKnownOption = true;
    Object.defineProperty(globalThis, "SharedWorker", { configurable: true, value: FakeWorker });
  });

  afterEach(() => {
    if (original) Object.defineProperty(globalThis, "SharedWorker", original);
    else Reflect.deleteProperty(globalThis, "SharedWorker");
  });

  test("waits until the worker has finished", async () => {
    let worker: FakeWorker | null = null;
    let isDone = false;
    answer = (asked) => {
      worker = asked;
      asked.reply("compiling");
    };
    const warmUp = warmUpShader(SOURCE, LONG_SILENCE_MS).then(() => (isDone = true));
    await Bun.sleep(0);
    expect(isDone).toBe(false);
    worker!.reply("finished");
    await warmUp;
    expect(isDone).toBe(true);
  });

  test("asks for the worker of its own version, not for one that an older page left running", async () => {
    let address = "";
    answer = (worker) => {
      address = worker.url;
      worker.reply("finished");
    };
    await warmUpShader(SOURCE, LONG_SILENCE_MS);
    expect(address).toBe(`${SHADER_WORKER_PATH}?v=${version}`);
  });

  test("goes on without a worker that fails to load", async () => {
    answer = (worker) => worker.onerror?.();
    expect(await warmUpShader(SOURCE, LONG_SILENCE_MS)).toBeUndefined();
  });

  test("goes on without a worker that falls silent", async () => {
    answer = (worker) => worker.reply("compiling");
    expect(await warmUpShader(SOURCE, SHORT_SILENCE_MS)).toBeUndefined();
  });

  test("asks no worker that would end with the page", async () => {
    let wasAsked = false;
    isKnownOption = false;
    answer = () => (wasAsked = true);
    await warmUpShader(SOURCE, LONG_SILENCE_MS);
    expect(wasAsked).toBe(false);
  });

  test("goes on where the browser has no shared workers", async () => {
    Reflect.deleteProperty(globalThis, "SharedWorker");
    expect(await warmUpShader(SOURCE, LONG_SILENCE_MS)).toBeUndefined();
  });
});
