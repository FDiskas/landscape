import { serve } from "bun";
import index from "./index.html";
import { MAX_SHARE_REQUEST_BYTES, createShare, openShare, shareImage } from "./server/share";

const server = serve({
  maxRequestBodySize: MAX_SHARE_REQUEST_BYTES,
  routes: {
    "/api/share": { POST: createShare },
    "/s/:id": openShare,
    "/s/:id/preview.jpg": shareImage,
    "/*": index,
  },
  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`Landscape Lab running at ${server.url}`);
