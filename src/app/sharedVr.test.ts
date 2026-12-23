import { describe, expect, test } from "bun:test";
import { questLaunchUrl, readSharedVrId, sharedVrPageUrl, withoutSharedVr } from "./sharedVr";

const ID = "8FZ44nYT1E";

describe("a shared scene for VR", () => {
  test("names itself in the page address", () => {
    const { search } = new URL(sharedVrPageUrl(ID, "seed=7"), "https://example.com");
    expect(readSharedVrId(search)).toBe(ID);
  });

  test.each(["", "?vr=", "?vr=../../etc", "?vr=toolongtobeanid"])("is not found in %p", (query) => {
    expect(readSharedVrId(query)).toBeNull();
  });

  test("leaves the rest of the address when the person wants the normal page", () => {
    expect(withoutSharedVr(`https://example.com/?tier=low&vr=${ID}#seed=7`)).toBe("https://example.com/?tier=low#seed=7");
  });
});

describe("questLaunchUrl", () => {
  test("encodes the address, as Meta requires", () => {
    expect(questLaunchUrl(`https://example.com/s/${ID}`)).toBe(
      `https://www.oculus.com/open_url/?url=https%3A%2F%2Fexample.com%2Fs%2F${ID}%2Fvr`,
    );
  });

  test("does not exist for an address that is not secure", () => {
    expect(questLaunchUrl(`http://localhost:3000/s/${ID}`)).toBeNull();
  });
});
