import { useCallback, useState } from "react";
import { App } from "./App";
import { readSharedVrId, withoutSharedVr } from "./app/sharedVr";
import { VrLanding } from "./ui/VrLanding";

/** Chooses between the full page and the light one that only opens a shared scene in VR. */
export function Root() {
  const [sharedId, setSharedId] = useState(() => readSharedVrId(location.search));
  const openPage = useCallback(() => {
    history.replaceState(null, "", withoutSharedVr(location.href));
    setSharedId(null);
  }, []);
  return sharedId === null ? <App /> : <VrLanding sharedId={sharedId} onOpenPage={openPage} />;
}
