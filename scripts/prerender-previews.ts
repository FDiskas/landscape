/**
 * Pre-renders the finite set of Landscape × Lighting preset previews (6×8 = 48) plus every Gallery preview into
 * `src/assets/previews/`, and the screen-size picture of every Gallery scene into `src/assets/posters/`. Deletes the
 * existing pictures first and makes all of them again. Run with: `bun run previews`
 */
import { POSTERS } from "../src/app/posters";
import { allPreRenderedPreviews, PREVIEW_RENDERER_VERSION } from "../src/app/previewKey";
import type { PrerenderHost } from "../src/app/usePrerenderHook";
import { POSTERS_DIR, PREVIEWS_DIR } from "../src/server/storedPictures";
import { PictureStore, type Picture } from "./pictureStore";
import { withPrerenderPage, type PrerenderPage } from "./prerenderPage";

interface PictureSet {
  readonly kind: keyof PrerenderHost;
  readonly dir: string;
  readonly pictures: readonly Picture[];
}

const PICTURE_SETS: readonly PictureSet[] = [
  { kind: "preview", dir: PREVIEWS_DIR, pictures: allPreRenderedPreviews() },
  { kind: "poster", dir: POSTERS_DIR, pictures: POSTERS },
];

async function remakePictures(page: PrerenderPage, { kind, dir, pictures }: PictureSet): Promise<void> {
  const store = new PictureStore(dir);
  await store.clear();
  console.log(`${dir}: deleted the old pictures. ${pictures.length} to make for ${PREVIEW_RENDERER_VERSION}.`);
  for (const [index, picture] of pictures.entries()) {
    const started = Date.now();
    const image = await page.make(kind, picture.hash);
    await store.save(picture, image);
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`  ${index + 1}/${pictures.length} ${dir}/${picture.file}, ${(image.byteLength / 1024).toFixed(0)} KB in ${seconds} s`);
  }
}

console.log("Starting the app and Chrome…");
await withPrerenderPage("tier=low", async (page) => {
  for (const set of PICTURE_SETS) await remakePictures(page, set);
});
