/**
 * Traces the VR picture of every Gallery scene into `src/assets/vr/`, but only if its view or the
 * renderer version has changed.
 * Needs a computer with a GPU. Run with: `bun run vr-scenes [scene id…]` (`--force` makes them in any case)
 */
import { VR_SCENES } from "../src/app/vrScenes";
import { VR_SCENES_DIR } from "../src/server/storedPictures";
import { PictureStore } from "./pictureStore";
import { withPrerenderPage } from "./prerenderPage";
import { withProgressLine } from "./progressLine";

const options = process.argv.slice(2);
const force = options.includes("--force");
const ids = options.filter((option) => !option.startsWith("--"));
const unknown = ids.filter((id) => !VR_SCENES.some((scene) => scene.id === id));
if (unknown.length > 0) throw new Error(`Unknown scene: ${unknown.join(", ")}. Known: ${VR_SCENES.map(({ id }) => id).join(", ")}`);

const store = new PictureStore(VR_SCENES_DIR);
const scenes = VR_SCENES.map(({ id, hash }) => ({ id, hash, file: `${id}.vrp` }));
for (const file of await store.removeAllExcept(scenes)) console.log(`Removed ${file}: its scene no longer exists.`);
const wanted = scenes.filter(({ id }) => ids.length === 0 || ids.includes(id));
const missing = force ? wanted : wanted.filter((scene) => !store.isCurrent(scene));
if (missing.length === 0) {
  console.log(`All ${wanted.length} VR scenes already exist in ${VR_SCENES_DIR}.`);
  process.exit(0);
}

/** Direct3D never finishes compiling the single WebGL camera shader that VR needs. */
const renderer = process.platform === "win32" ? "webgpu" : "webgl";

console.log(`${missing.length} of ${wanted.length} VR scenes to make. Starting the app and Chrome…`);
await withPrerenderPage(`tier=low&renderer=${renderer}`, async (page) => {
  for (const scene of missing) {
    const started = Date.now();
    const picture = await withProgressLine(scene.id, (report) => page.make("vrScene", scene.hash, report));
    await store.save(scene, picture);
    console.log(`  ${scene.id}: ${(picture.byteLength / 1024 ** 2).toFixed(2)} MB in ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
});
