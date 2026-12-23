export type VrSupport = { readonly available: true } | { readonly available: false; readonly reason: string };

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
