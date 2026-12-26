/**
 * Traces the VR picture of every Gallery scene into `src/assets/vr/`. Deletes the existing pictures first and makes
 * all of them again; with scene ids, it replaces only those.
 * Needs a computer with a GPU. Run with: `bun run vr-scenes [scene id…]`
 */
import { VR_SCENES } from "../src/app/vrScenes";
import { VR_SCENES_DIR } from "../src/server/storedPictures";
import { PictureStore } from "./pictureStore";
import { withPrerenderPage } from "./prerenderPage";
import { withProgressLine } from "./progressLine";

const ids = process.argv.slice(2);
const unknown = ids.filter((id) => !VR_SCENES.some((scene) => scene.id === id));
if (unknown.length > 0) throw new Error(`Unknown scene: ${unknown.join(", ")}. Known: ${VR_SCENES.map(({ id }) => id).join(", ")}`);

const isEveryScene = ids.length === 0;
const scenes = VR_SCENES.filter(({ id }) => isEveryScene || ids.includes(id));

/** Direct3D never finishes compiling the single WebGL camera shader that VR needs. */
const renderer = process.platform === "win32" ? "webgpu" : "webgl";

console.log(`${scenes.length} VR scenes to make. Starting the app and Chrome…`);
await withPrerenderPage(`tier=low&renderer=${renderer}`, async (page) => {
  const store = new PictureStore(VR_SCENES_DIR);
  if (isEveryScene) {
    await store.clear();
    console.log(`${VR_SCENES_DIR}: deleted the old pictures.`);
  }
  for (const { id, hash } of scenes) {
    const started = Date.now();
    const picture = await withProgressLine(id, (report) => page.make("vrScene", hash, report));
    await store.save({ file: `${id}.vrp`, hash }, picture);
    console.log(`  ${id}: ${(picture.byteLength / 1024 ** 2).toFixed(2)} MB in ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
});
