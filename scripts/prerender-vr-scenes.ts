/**
 * Traces the VR picture of every Gallery scene into `src/assets/vr/<PREVIEW_RENDERER_VERSION>/`.
 * Needs a computer with a GPU. Run with: `bun run vr-scenes [scene id…]` (`--force` makes existing ones again)
 */
import { existsSync } from "node:fs";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { VR_SCENES } from "../src/app/vrScenes";
import { VR_SCENES_DIR } from "../src/server/vrScenes";
import { withPrerenderPage } from "./prerenderPage";

const options = process.argv.slice(2);
const force = options.includes("--force");
const ids = options.filter((option) => !option.startsWith("--"));
const unknown = ids.filter((id) => !VR_SCENES.some((scene) => scene.id === id));
if (unknown.length > 0) throw new Error(`Unknown scene: ${unknown.join(", ")}. Known: ${VR_SCENES.map(({ id }) => id).join(", ")}`);

const wanted = VR_SCENES.filter(({ id }) => ids.length === 0 || ids.includes(id));
const missing = force ? wanted : wanted.filter(({ file }) => !existsSync(join(VR_SCENES_DIR, file)));
if (missing.length === 0) {
  console.log(`All ${wanted.length} VR scenes already exist in ${VR_SCENES_DIR}.`);
  process.exit(0);
}

await mkdir(VR_SCENES_DIR, { recursive: true });
await withPrerenderPage("tier=low&renderer=webgl", async (page) => {
  for (const { id, file } of missing) {
    const started = Date.now();
    const picture = await page.make("vrScene", file);
    const path = join(VR_SCENES_DIR, file);
    // An interrupted run must not leave half a file that looks finished.
    await writeFile(`${path}.part`, picture);
    await rename(`${path}.part`, path);
    console.log(`  ${id}: ${(picture.byteLength / 1024 ** 2).toFixed(2)} MB in ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
});
