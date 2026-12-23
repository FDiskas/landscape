import { describe, expect, test } from "bun:test";
import { findVrSupport } from "./vrSupport";

const xrThat = (isSessionSupported: () => Promise<boolean>) => ({ isSessionSupported }) as unknown as XRSystem;
const reasonOf = async (browser: Parameters<typeof findVrSupport>[0]) => {
  const support = await findVrSupport(browser);
  return support.available ? null : support.reason;
};

describe("findVrSupport", () => {
  test("is available with a headset on a secure page", async () => {
    expect(await findVrSupport({ isSecure: true, xr: xrThat(async () => true) })).toEqual({ available: true });
  });

  test("asks for https on an insecure page", async () => {
    expect(await reasonOf({ isSecure: false, xr: undefined })).toContain("https");
  });

  test("names the missing WebXR", async () => {
    expect(await reasonOf({ isSecure: true, xr: undefined })).toContain("WebXR");
  });

  test("says when no headset is there", async () => {
    expect(await reasonOf({ isSecure: true, xr: xrThat(async () => false) })).toContain("headset");
  });

  test("explains a refusal by the browser", async () => {
    const refused = xrThat(() => Promise.reject(new Error("permission policy")));
    expect(await reasonOf({ isSecure: true, xr: refused })).toContain("permission policy");
  });
});
