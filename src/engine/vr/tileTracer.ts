import type { Vec3 } from "../catalog";
import type { Frame, Region } from "../frame";
import { cameraUniforms, sampleSequenceUniforms, subpixelOffset } from "../frameUniforms";
import type { UniformValues } from "../gl";
import type { AccumulateOptions, ImageTarget } from "../landscapeRenderer";
import { CUBE_FACES } from "./cubeFaces";
import type { RefinementTile } from "./refinement";

/** A frame and the place that its rays start from, which must not move while the panorama is traced. */
export interface TracedView {
  readonly frame: Frame;
  readonly eye: Vec3;
}

/** Traces the tiles of a panorama on either graphics interface, one tile at a time. */
export interface TileTracer {
  /** Goes on building what this view needs; true once its tiles can be traced. */
  isReady(frame: Frame): boolean;
  eye(frame: Frame): Vec3;
  /** Traces a part of a tile, counted from its lower left corner. */
  trace(view: TracedView, tile: RefinementTile, region: Region): void;
  /**
   * Hands over the tile that was just traced whole: `store` gets the inputs of `STORE_TILE`, at once or some frames
   * later, in the order of the calls.
   */
  collect(tile: RefinementTile, store: (inputs: UniformValues) => void): void;
  /** Settles once every tile collected so far was stored; rejects if one was lost. */
  settle(): Promise<void>;
  dispose(): void;
}

/** Half of a cube face spans 45 degrees. */
const FACE_TAN_HALF_FOV = 1;

export interface TileRays {
  readonly image: ImageTarget;
  readonly options: AccumulateOptions;
  /** Where the rays of the tile start and point. They replace those of the page's camera. */
  readonly uniforms: UniformValues;
}

export function tileRays({ frame, eye }: TracedView, { stage, face, origin }: RefinementTile): TileRays {
  const { faceSize, sample, quality, waterDetail } = stage;
  return {
    image: { width: faceSize, height: faceSize, samples: sample },
    options: { quality, waterDetail, tileOrigin: origin },
    uniforms: {
      ...cameraUniforms({ eye, ...CUBE_FACES[face]!, tanHalfFov: FACE_TAN_HALF_FOV }, frame.camera.altitude),
      ...sampleSequenceUniforms(sample * CUBE_FACES.length + face),
      // Every face shifts by the same share of a pixel, so that they still meet.
      subpixel: subpixelOffset(sample),
      stillPicture: 1,
    },
  };
}
