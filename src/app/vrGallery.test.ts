import { describe, expect, test } from "bun:test";
import type { VrPicture } from "../engine/vr/vrPicture";
import { VrGallery, type PictureSource } from "./vrGallery";
import { VR_SCENES } from "./vrScenes";

const [first, second, third] = VR_SCENES;

class FakeSource implements PictureSource {
  isLoading = true;
  hasFailed = false;
  picture: VrPicture | null = null;
  isDisposed = false;

  arrive(): void {
    this.isLoading = false;
    this.picture = {} as VrPicture;
  }

  fail(): void {
    this.isLoading = false;
    this.hasFailed = true;
  }

  dispose(): void {
    this.isDisposed = true;
  }
}

/** A stay in VR that started with a scene of the gallery, or with a view of the person's own. */
class Visit {
  readonly opened: FakeSource[] = [];
  readonly gallery: VrGallery;

  constructor(startId: string | null) {
    this.gallery = new VrGallery({
      startId,
      open: () => {
        const source = new FakeSource();
        this.opened.push(source);
        return source;
      },
    });
  }

  choose(id: string): void {
    this.gallery.choose(this.gallery.scenes.findIndex((scene) => scene.id === id));
  }

  goTo(id: string): void {
    this.choose(id);
    this.opened.at(-1)!.arrive();
    this.gallery.advance();
  }
}

describe("VrGallery", () => {
  test("offers only the gallery when VR started with one of its scenes", () => {
    expect(new Visit(first!.id).gallery.scenes.map(({ id }) => id)).toEqual(VR_SCENES.map(({ id }) => id));
  });

  test("offers the way back to a view of the person's own", () => {
    const { gallery } = new Visit(null);
    expect([gallery.scenes.length, gallery.scenes[0]!.id]).toEqual([VR_SCENES.length + 1, gallery.shownId]);
  });

  test("keeps the old scene while the new one loads", () => {
    const visit = new Visit(first!.id);
    visit.choose(second!.id);
    expect([visit.gallery.advance(), visit.gallery.shownId, visit.gallery.openingId]).toEqual([false, first!.id, second!.id]);
  });

  test("shows the new scene once it is there", () => {
    const visit = new Visit(first!.id);
    visit.goTo(second!.id);
    expect([visit.gallery.shownId, visit.gallery.openingId]).toEqual([second!.id, null]);
  });

  test("tells of a new scene only once", () => {
    const visit = new Visit(first!.id);
    visit.goTo(second!.id);
    expect(visit.gallery.advance()).toBe(false);
  });

  test("frees the scene that the next one replaces", () => {
    const visit = new Visit(first!.id);
    visit.goTo(second!.id);
    visit.goTo(third!.id);
    expect(visit.opened.map(({ isDisposed }) => isDisposed)).toEqual([true, false]);
  });

  test("drops a scene that is still loading when another one is chosen", () => {
    const visit = new Visit(first!.id);
    visit.choose(second!.id);
    visit.choose(third!.id);
    expect([visit.opened[0]!.isDisposed, visit.gallery.openingId]).toEqual([true, third!.id]);
  });

  test("goes on loading when the same scene is pressed again", () => {
    const visit = new Visit(first!.id);
    visit.choose(second!.id);
    visit.choose(second!.id);
    expect(visit.opened.map(({ isDisposed }) => isDisposed)).toEqual([false]);
  });

  test("goes back to the start without loading anything", () => {
    const visit = new Visit(first!.id);
    visit.goTo(second!.id);
    visit.choose(first!.id);
    expect([visit.gallery.advance(), visit.gallery.place, visit.opened.length]).toEqual([true, null, 1]);
  });

  test("stays where it is when another scene is chosen before the way back is taken", () => {
    const visit = new Visit(first!.id);
    visit.goTo(second!.id);
    visit.choose(first!.id);
    visit.choose(third!.id);
    expect([visit.gallery.advance(), visit.gallery.shownId]).toEqual([false, second!.id]);
  });

  test("stays in the old scene and names the one that failed", () => {
    const visit = new Visit(first!.id);
    visit.choose(second!.id);
    visit.opened[0]!.fail();
    expect([visit.gallery.advance(), visit.gallery.shownId, visit.gallery.failedId]).toEqual([false, first!.id, second!.id]);
  });

  test("tries a failed scene again", () => {
    const visit = new Visit(first!.id);
    visit.choose(second!.id);
    visit.opened[0]!.fail();
    visit.gallery.advance();
    visit.goTo(second!.id);
    expect([visit.gallery.shownId, visit.gallery.failedId]).toEqual([second!.id, null]);
  });

  test("frees everything at the end", () => {
    const visit = new Visit(first!.id);
    visit.goTo(second!.id);
    visit.choose(third!.id);
    visit.gallery.dispose();
    expect(visit.opened.every(({ isDisposed }) => isDisposed)).toBe(true);
  });
});
