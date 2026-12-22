/**
 * Pre-renders the finite set of Landscape × Lighting preset previews (6×8 = 48)
 * plus every Gallery preview into `src/assets/previews/<PREVIEW_RENDERER_VERSION>/`.
 * Run with: `bun run previews` (`--force` makes existing ones again)
 */
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { allPreRenderedPreviews, PREVIEW_RENDERER_VERSION } from "../src/app/previewKey";
import { withPrerenderPage } from "./prerenderPage";

const LOG_EVERY = 10;
const outDir = join("src", "assets", "previews", PREVIEW_RENDERER_VERSION);
const fileOf = ({ hash }: { readonly hash: string }) => join(outDir, `${hash}.jpg`);

await mkdir(outDir, { recursive: true });
const entries = allPreRenderedPreviews();
const missing = process.argv.includes("--force") ? entries : entries.filter((entry) => !existsSync(fileOf(entry)));

if (missing.length === 0) {
  console.log(`All ${entries.length} previews for ${PREVIEW_RENDERER_VERSION} already exist in ${outDir}.`);
  process.exit(0);
}

console.log(`Pre-rendering ${missing.length}/${entries.length} previews for ${PREVIEW_RENDERER_VERSION} into ${outDir}...`);
await withPrerenderPage("tier=low", async (page) => {
  const started = Date.now();
  let totalBytes = 0;
  for (const [index, entry] of missing.entries()) {
    const image = await page.make("preview", entry.hash);
    totalBytes += image.byteLength;
    await writeFile(fileOf(entry), image);
    const count = index + 1;
    if (count % LOG_EVERY === 0 || count === missing.length) {
      console.log(`  rendered ${count}/${missing.length} (${entry.id}, ${(image.byteLength / 1024).toFixed(1)} KB)`);
    }
  }
  console.log(`Saved ${missing.length} previews (${(totalBytes / 1024).toFixed(1)} KB total) in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
});
