export type VrSupport = { readonly available: true } | { readonly available: false; readonly reason: string };

/** A browser that takes longer than this to look for a headset must not hold up the first picture. */
const DETECTION_LIMIT_MS = 1500;

const unavailable = (reason: string): VrSupport => ({ available: false, reason });

/** Whether this browser can start an immersive session here, or why it cannot, in words for the person using it. */
export async function findVrSupport(browser: { readonly isSecure: boolean; readonly xr: XRSystem | undefined }): Promise<VrSupport> {
  if (!browser.isSecure) return unavailable("VR needs a secure address. Open this page with https:// and try again.");
  if (!browser.xr) return unavailable("This browser has no WebXR. Open this page in the browser of your Meta Quest.");
  try {
    if (await browser.xr.isSessionSupported("immersive-vr")) return { available: true };
    return unavailable("No VR headset was found. Open this page in the browser of your Meta Quest.");
  } catch (problem) {
    return unavailable(`The browser blocked VR on this page. (${problem instanceof Error ? problem.message : String(problem)})`);
  }
}

let detection: Promise<VrSupport> | null = null;

/** Looks for a headset once per page. */
export function detectVrSupport(): Promise<VrSupport> {
  detection ??= findVrSupport({ isSecure: isSecureContext, xr: navigator.xr });
  return detection;
}

/** Whether the page should start with the renderer that can draw for a headset. */
export async function prefersVrRenderer(): Promise<boolean> {
  const tooSlow = new Promise<VrSupport>((resolve) => setTimeout(() => resolve(unavailable("")), DETECTION_LIMIT_MS));
  return (await Promise.race([detectVrSupport(), tooSlow])).available;
}
