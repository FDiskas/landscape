import type { CameraState } from "../engine/camera";
import { outlookFor } from "../engine/vr/roomAnchor";
import { vrContext } from "../engine/vr/vrContext";
import { runVrSession, type VrReport, type VrStage } from "./vrSession";

/** A stay in the headset for which the page's own view waits. */
export interface VrVisit extends Omit<VrStage, "startSceneId"> {
  readonly end: () => void;
}

export interface VrHost {
  readonly beginVrVisit: () => VrVisit;
}

export interface VisitRequest {
  readonly camera: CameraState;
  /** The gallery scene that the view shows; null when it is none of them. */
  readonly startSceneId: string | null;
  /** The page's renderer; null while it starts. */
  readonly findHost: () => VrHost | null;
  /** Why the page's renderer will not start; null while that is open. */
  readonly findProblem: () => string | null;
}

/**
 * Opens the view in the headset at once. Browsers allow that only right after a click, so when the page's renderer has
 * not started yet, it starts while the person waits in the headset.
 */
export async function visitInVr(xr: XRSystem, { camera, startSceneId, findHost, findProblem }: VisitRequest): Promise<VrReport> {
  let visit = findHost()?.beginVrVisit() ?? null;
  const gl = visit?.gl ?? vrContext();
  const findPicture = () => {
    const problem = findProblem();
    if (problem) throw new Error(problem);
    visit ??= findHost()?.beginVrVisit() ?? null;
    if (visit && visit.gl !== gl) throw new Error("This browser has no WebGPU, which VR needs here. Start live 3D first.");
    return visit?.findPicture() ?? null;
  };
  try {
    return await runVrSession(xr, {
      gl,
      outlook: visit?.outlook ?? outlookFor(camera),
      startSceneId,
      findPicture,
      findScenery: () => visit?.findScenery() ?? null,
      loadingProgress: () => visit?.loadingProgress() ?? 0,
      onProgress: (step, percent) => visit?.onProgress(step, percent),
    });
  } finally {
    visit?.end();
  }
}
