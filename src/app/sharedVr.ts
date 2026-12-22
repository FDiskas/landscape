/** Meta's page that sends an address to the headset of the person who is signed in there. */
const QUEST_LAUNCHER = "https://www.oculus.com/open_url/";
const VR_PARAMETER = "vr";
const SHARE_ID = /^[\w-]{10}$/;

/** The page that offers to enter VR in a shared scene instead of rendering it. */
export const sharedVrPageUrl = (id: string, state: string) => `/?${VR_PARAMETER}=${id}#${state}`;

/** The shared scene that this page address wants to show in VR; null for the normal page. */
export function readSharedVrId(query: string): string | null {
  const id = new URLSearchParams(query).get(VR_PARAMETER);
  return id !== null && SHARE_ID.test(id) ? id : null;
}

/** The same page address without the wish for VR. */
export function withoutSharedVr(address: string): string {
  const url = new URL(address);
  url.searchParams.delete(VR_PARAMETER);
  return url.href;
}

export const sharedVrPictureUrl = (id: string) => `/s/${id}/picture.vrp`;

/** Address that opens a shared scene on the person's own Quest; null where a headset could not reach it. */
export function questLaunchUrl(shareUrl: string): string | null {
  const { protocol, href } = new URL(shareUrl);
  if (protocol !== "https:") return null;
  const launcher = new URL(QUEST_LAUNCHER);
  launcher.searchParams.set("url", `${href}/vr`);
  return launcher.href;
}
