import { createRoot, type Root } from "react-dom/client";
import { Root as Page } from "./Root";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element.");

// Keep one root across hot reloads: https://bun.com/docs/bundler/hot-reloading#import-meta-hot-data
type HotData = { root?: Root };
((import.meta.hot.data as HotData).root ??= createRoot(container)).render(<Page />);
