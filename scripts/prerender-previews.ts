/**
 * Pre-renders the finite set of Landscape × Lighting preset previews (6×8 = 48)
 * plus every Gallery preview into `src/assets/previews/`. Makes only those whose view or renderer
 * version has changed. Run with: `bun run previews` (`--force` makes all of them again)
 */
import { allPreRenderedPreviews, PREVIEW_RENDERER_VERSION } from "../src/app/previewKey";
import { PREVIEWS_DIR } from "../src/server/storedPictures";
import { PictureStore } from "./pictureStore";
import { withPrerenderPage } from "./prerenderPage";

const LOG_EVERY = 10;
const store = new PictureStore(PREVIEWS_DIR);
const entries = allPreRenderedPreviews();
for (const file of await store.removeAllExcept(entries)) console.log(`Removed ${file}: its scene no longer exists.`);
const missing = process.argv.includes("--force") ? entries : entries.filter((entry) => !store.isCurrent(entry));

if (missing.length === 0) {
  console.log(`All ${entries.length} previews for ${PREVIEW_RENDERER_VERSION} already exist in ${PREVIEWS_DIR}.`);
  process.exit(0);
}

console.log(`Pre-rendering ${missing.length}/${entries.length} previews for ${PREVIEW_RENDERER_VERSION} into ${PREVIEWS_DIR}...`);
await withPrerenderPage("tier=low", async (page) => {
  const started = Date.now();
  let totalBytes = 0;
  for (const [index, entry] of missing.entries()) {
    const image = await page.make("preview", entry.hash);
    totalBytes += image.byteLength;
    await store.save(entry, image);
    const count = index + 1;
    if (count % LOG_EVERY === 0 || count === missing.length) {
      console.log(`  rendered ${count}/${missing.length} (${entry.id}, ${(image.byteLength / 1024).toFixed(1)} KB)`);
    }
  }
  console.log(`Saved ${missing.length} previews (${(totalBytes / 1024).toFixed(1)} KB total) in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
});
