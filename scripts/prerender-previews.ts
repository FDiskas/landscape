/**
 * Pre-renders the finite set of Landscape × Lighting preset previews (6×8 = 48) plus every Gallery preview into
 * `src/assets/previews/`, and the screen-size picture of every Gallery scene into `src/assets/posters/`. Makes only
 * those whose view or renderer version has changed. Run with: `bun run previews` (`--force` makes all of them again)
 */
import { POSTERS } from "../src/app/posters";
import { allPreRenderedPreviews, PREVIEW_RENDERER_VERSION } from "../src/app/previewKey";
import type { PrerenderHost } from "../src/app/usePrerenderHook";
import { POSTERS_DIR, PREVIEWS_DIR } from "../src/server/storedPictures";
import { PictureStore, type Picture } from "./pictureStore";
import { withPrerenderPage, type PrerenderPage } from "./prerenderPage";

const isForced = process.argv.includes("--force");

interface PictureSet {
  readonly kind: keyof PrerenderHost;
  readonly dir: string;
  readonly store: PictureStore;
  readonly missing: readonly Picture[];
}

async function findMissing(kind: keyof PrerenderHost, dir: string, wanted: readonly Picture[]): Promise<PictureSet> {
  const store = new PictureStore(dir);
  for (const file of await store.removeAllExcept(wanted)) console.log(`Removed ${file}: its scene no longer exists.`);
  const missing = isForced ? wanted : wanted.filter((picture) => !store.isCurrent(picture));
  console.log(`${dir}: ${missing.length} of ${wanted.length} pictures to make for ${PREVIEW_RENDERER_VERSION}.`);
  return { kind, dir, store, missing };
}

async function makePictures(page: PrerenderPage, { kind, dir, store, missing }: PictureSet): Promise<void> {
  for (const [index, picture] of missing.entries()) {
    const started = Date.now();
    const image = await page.make(kind, picture.hash);
    await store.save(picture, image);
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`  ${index + 1}/${missing.length} ${dir}/${picture.file}, ${(image.byteLength / 1024).toFixed(0)} KB in ${seconds} s`);
  }
}

const sets = [
  await findMissing("preview", PREVIEWS_DIR, allPreRenderedPreviews()),
  await findMissing("poster", POSTERS_DIR, POSTERS),
];
if (sets.some(({ missing }) => missing.length > 0)) {
  await withPrerenderPage("tier=low", async (page) => {
    for (const set of sets) await makePictures(page, set);
  });
}
