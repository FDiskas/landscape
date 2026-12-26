import { serve } from "bun";
import { SHADER_WORKER_PATH } from "./engine/webgpu/shaderWarmUp";
import index from "./index.html";
import { getOpeningPoster, getPoster } from "./server/posters";
import { getPreviewImage, putPreviewImage } from "./server/previews";
import {
  MAX_SHARE_REQUEST_BYTES,
  MAX_VR_PICTURE_BYTES,
  createShare,
  getShareVrPicture,
  openShare,
  openShareInVr,
  putShareVrPicture,
  shareImage,
} from "./server/share";
import { getShaderWorker } from "./server/shaderWorker";
import { starMapDetail } from "./server/starMapDetail";
import { getVrScene } from "./server/vrScenes";

const server = serve({
  maxRequestBodySize: Math.max(MAX_SHARE_REQUEST_BYTES, MAX_VR_PICTURE_BYTES),
  routes: {
    "/api/share": { POST: createShare },
    "/api/previews/:version/:file": { GET: getPreviewImage, PUT: putPreviewImage },
    "/api/posters/opening": { GET: getOpeningPoster },
    "/api/posters/:version/:file": { GET: getPoster },
    "/api/vr/:version/:file": getVrScene,
    "/s/:id": openShare,
    "/s/:id/vr": openShareInVr,
    "/s/:id/preview.jpg": shareImage,
    "/s/:id/picture.vrp": { GET: getShareVrPicture, PUT: putShareVrPicture },
    "/assets/stars-16k/:face": starMapDetail,
    [SHADER_WORKER_PATH]: getShaderWorker,
    "/*": index,
  },
  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`Landscape Lab running at ${server.url}`);
