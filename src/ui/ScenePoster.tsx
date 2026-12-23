import type { ScenePosterState } from "../app/useScenePoster";

export function ScenePoster({ src, isShown, onLoad }: ScenePosterState) {
  if (src === null) return null;
  return <img key={src} className={`scene-poster${isShown ? " is-shown" : ""}`} src={src} alt="" aria-hidden="true" draggable={false} onLoad={onLoad} />;
}
