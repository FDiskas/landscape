import type { DeviceClass } from "../capabilities";
import { createFramebuffer, createTexture2D, deleteRenderTexture, GpuContextLostError, type ShaderProgram } from "../gl";
import type { GpuFence, GpuFences } from "../landscapeRenderer";
import { BakePace } from "./bakePace";
import { compress, packBaked } from "./bakedFile";
import { CUBE_FACES } from "./cubeFaces";
import type { Panorama } from "./panorama";
import type { Stage } from "./refinement";

/** Edge (px) of a stored face, at most: about as fine as a Quest 3 can show, at half the memory of the next useful size. */
const LARGEST_BAKED_FACE = 1536;
const SMALL_IMAGE = { type: "image/webp", quality: 0.92 } as const;
/** WebP keeps every pixel at quality 1. */
const EXACT_IMAGE = { type: "image/webp", quality: 1 } as const;
/** A face of black sky stays below this without any loss, and small stars need that. */
const MOST_EXACT_BYTES = 512 * 1024;
/** Few enough that the display of the device stays fluid. */
const RAYS_PER_STEP: Readonly<Record<DeviceClass, number>> = { mobile: 16_384, desktop: 65_536 };
/** The distances and two rays for each pixel. */
const FEWEST_STAGES = 3;
/** Keeps the GPU busy while the page waits for its timer. */
const MOST_STEPS_IN_FLIGHT = 4;
const FENCE_POLL_MS = 2;

const pause = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

/** Holds the page back while the GPU still has several steps to do. */
class StepQueue {
  private readonly steps: GpuFence[] = [];

  constructor(private readonly fences: GpuFences) {}

  async add(): Promise<void> {
    const { fences, steps } = this;
    const step = fences.createFence();
    if (!step) throw new GpuContextLostError();
    steps.push(step);
    if (steps.length < MOST_STEPS_IN_FLIGHT) return;
    const oldest = steps.shift()!;
    while (!fences.isFenceDone(oldest)) await pause(FENCE_POLL_MS);
    fences.deleteFence(oldest);
  }
}

export interface BakeOptions {
  readonly signal?: AbortSignal;
  /** Told how much of the work is done, 0 to 1. */
  readonly onProgress?: (share: number) => void;
  /** A slow GPU averages fewer rays, so that nobody waits much longer than this. */
  readonly timeLimitMs?: number;
}

/** The panorama to store, and what is needed to trace it. */
export interface BakeSource {
  /** Keeps the panorama. It may differ from what traces it. */
  readonly gl: WebGL2RenderingContext;
  /** Of the GPU queue that traces. */
  readonly fences: GpuFences;
  readonly deviceClass: DeviceClass;
  readonly stages: readonly Stage[];
  readonly panorama: Panorama;
  /** Made of `FINISH_FACE`. */
  readonly faceProgram: ShaderProgram;
}

/** Traces a panorama in every direction, and stores it in its final colours. */
export async function bakePanorama(source: BakeSource, options: BakeOptions = {}): Promise<Blob> {
  await traceEverywhere(source, options);
  const { panorama } = source;
  const distances = Float16Array.from(CUBE_FACES.keys().flatMap((face) => panorama.readDistances(face)));
  return packBaked({ faces: await encodeFaces(source), distances: await compress(new Blob([distances])) });
}

async function traceEverywhere(
  { fences, deviceClass, stages, panorama }: BakeSource,
  { signal, onProgress, timeLimitMs = Number.POSITIVE_INFINITY }: BakeOptions,
): Promise<void> {
  const steps = new StepQueue(fences);
  const stageRays = stages.map(({ faceSize }) => CUBE_FACES.length * faceSize ** 2);
  const pace = new BakePace({ stageRays, fewestStages: FEWEST_STAGES, timeLimitMs });
  const start = performance.now();
  const elapsedMs = () => performance.now() - start;
  for (let stage = 0; pace.isWorthwhile(stage, elapsedMs()); stage++) {
    for (const { forward } of CUBE_FACES) {
      while (panorama.aim(forward, stage + 1)) {
        pace.record(panorama.trace(RAYS_PER_STEP[deviceClass]));
        await steps.add();
        signal?.throwIfAborted();
        onProgress?.(pace.progress(elapsedMs()));
      }
    }
  }
  await panorama.settle();
}

async function encodeFaces({ gl, panorama, faceProgram }: BakeSource): Promise<Blob[]> {
  const edge = Math.min(LARGEST_BAKED_FACE, panorama.faceSize);
  const size = { width: edge, height: edge };
  const texture = createTexture2D(gl, { ...size, internalFormat: gl.RGBA8 });
  const target = { texture, framebuffer: createFramebuffer(gl, texture) };
  try {
    const canvas = new OffscreenCanvas(edge, edge);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot store pictures.");
    const images: Blob[] = [];
    for (const face of CUBE_FACES.keys()) {
      panorama.drawFace(faceProgram, face, { framebuffer: target.framebuffer, viewport: { x: 0, y: 0, ...size } });
      // The first row of the image is the first row of the texture, so no face has to be turned over.
      const image = context.createImageData(edge, edge);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.readPixels(0, 0, edge, edge, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(image.data.buffer));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      context.putImageData(image, 0, 0);
      images.push(await encode(canvas));
    }
    return images;
  } finally {
    deleteRenderTexture(gl, target);
  }
}

async function encode(canvas: OffscreenCanvas): Promise<Blob> {
  const exact = await canvas.convertToBlob(EXACT_IMAGE);
  return exact.size <= MOST_EXACT_BYTES ? exact : canvas.convertToBlob(SMALL_IMAGE);
}
