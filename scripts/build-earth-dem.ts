import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gzipSync, inflateSync } from "node:zlib";

const WIDTH = 2048;
const HEIGHT = 1024;
const TILE_ZOOM = 4;
const TILE_GRID = 1 << TILE_ZOOM;
const TILE_PX = 256;
const MERCATOR_PX = TILE_GRID * TILE_PX;

const ELEVATION_MIN_M = -11_000;
const ELEVATION_MAX_M = 9_000;
const ELEVATION_RANGE_M = ELEVATION_MAX_M - ELEVATION_MIN_M;
const TERRARIUM_OFFSET_M = 32_768;
const MAX_UINT16 = 65_535;
const MAGIC_HEADER = "EDEM0001";
const HEADER_BYTES = 16;

interface PngImage {
  readonly width: number;
  readonly height: number;
  readonly channels: number;
  readonly data: Uint8Array;
}

interface LonLat {
  readonly lon: number;
  readonly lat: number;
}

function paethPredictor(left: number, up: number, upLeft: number): number {
  const estimate = left + up - upLeft;
  const distLeft = Math.abs(estimate - left);
  const distUp = Math.abs(estimate - up);
  const distUpLeft = Math.abs(estimate - upLeft);
  if (distLeft <= distUp && distLeft <= distUpLeft) return left;
  return distUp <= distUpLeft ? up : upLeft;
}

function unfilterPngScanlines(raw: Uint8Array, width: number, height: number, channels: number): Uint8Array {
  const stride = width * channels;
  const pixels = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    const filter = raw[rowStart] ?? 0;
    const outStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const value = raw[rowStart + 1 + x] ?? 0;
      const left = x >= channels ? (pixels[outStart + x - channels] ?? 0) : 0;
      const up = y > 0 ? (pixels[outStart - stride + x] ?? 0) : 0;
      const upLeft = y > 0 && x >= channels ? (pixels[outStart - stride + x - channels] ?? 0) : 0;
      let recon = value;
      if (filter === 1) recon = value + left;
      else if (filter === 2) recon = value + up;
      else if (filter === 3) recon = value + ((left + up) >> 1);
      else if (filter === 4) recon = value + paethPredictor(left, up, upLeft);
      pixels[outStart + x] = recon & 0xff;
    }
  }
  return pixels;
}

function decodePng(buffer: Uint8Array): PngImage {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  let width = 0;
  let height = 0;
  let colorType = 2;
  const idatChunks: Uint8Array[] = [];
  let offset = 8;
  while (offset + 8 <= buffer.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(
      buffer[offset + 4] ?? 0,
      buffer[offset + 5] ?? 0,
      buffer[offset + 6] ?? 0,
      buffer[offset + 7] ?? 0,
    );
    const dataStart = offset + 8;
    if (type === "IHDR") {
      width = view.getUint32(dataStart);
      height = view.getUint32(dataStart + 4);
      colorType = buffer[dataStart + 9] ?? 2;
    } else if (type === "IDAT") {
      idatChunks.push(buffer.subarray(dataStart, dataStart + length));
    } else if (type === "IEND") {
      break;
    }
    offset = dataStart + length + 4;
  }
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : 1;
  const compressed = Buffer.concat(idatChunks);
  const inflated = new Uint8Array(inflateSync(compressed));
  return { width, height, channels, data: unfilterPngScanlines(inflated, width, height, channels) };
}

function loadTerrariumGrid(tileDir: string): Float32Array {
  const grid = new Float32Array(MERCATOR_PX * MERCATOR_PX);
  for (let ty = 0; ty < TILE_GRID; ty++) {
    for (let tx = 0; tx < TILE_GRID; tx++) {
      const path = join(tileDir, `${tx}_${ty}.png`);
      const png = decodePng(readFileSync(path));
      const baseX = tx * TILE_PX;
      const baseY = ty * TILE_PX;
      for (let py = 0; py < TILE_PX; py++) {
        const destRow = (baseY + py) * MERCATOR_PX + baseX;
        const srcRow = py * png.width * png.channels;
        for (let px = 0; px < TILE_PX; px++) {
          const i = srcRow + px * png.channels;
          const r = png.data[i] ?? 0;
          const g = png.data[i + 1] ?? 0;
          const b = png.data[i + 2] ?? 0;
          grid[destRow + px] = r * 256 + g + b / 256 - TERRARIUM_OFFSET_M;
        }
      }
    }
  }
  return grid;
}

function sampleMercatorBilinear(grid: Float32Array, mx: number, my: number): number {
  const clampedY = Math.max(0, Math.min(MERCATOR_PX - 1, my));
  const x0 = ((Math.floor(mx) % MERCATOR_PX) + MERCATOR_PX) % MERCATOR_PX;
  const x1 = (x0 + 1) % MERCATOR_PX;
  const y0 = Math.floor(clampedY);
  const y1 = Math.min(MERCATOR_PX - 1, y0 + 1);
  const fx = mx - Math.floor(mx);
  const fy = clampedY - y0;
  const a = grid[y0 * MERCATOR_PX + x0] ?? 0;
  const b = grid[y0 * MERCATOR_PX + x1] ?? 0;
  const c = grid[y1 * MERCATOR_PX + x0] ?? 0;
  const d = grid[y1 * MERCATOR_PX + x1] ?? 0;
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}

function reprojectEquirectangular(mercator: Float32Array): Float32Array {
  const result = new Float32Array(WIDTH * HEIGHT);
  for (let iy = 0; iy < HEIGHT; iy++) {
    const latDeg = 90 - ((iy + 0.5) / HEIGHT) * 180;
    const clampedLat = Math.max(-85.0511, Math.min(85.0511, latDeg));
    const latRad = (clampedLat * Math.PI) / 180;
    const mercatorY = ((1 - Math.log(Math.tan(Math.PI / 4 + latRad / 2)) / Math.PI) * 0.5) * MERCATOR_PX - 0.5;
    for (let ix = 0; ix < WIDTH; ix++) {
      const mercatorX = ((ix + 0.5) / WIDTH) * MERCATOR_PX - 0.5;
      result[iy * WIDTH + ix] = sampleMercatorBilinear(mercator, mercatorX, mercatorY);
    }
  }
  return result;
}

function lonLatToPixel(point: LonLat): readonly [number, number] {
  const x = ((point.lon + 180) / 360) * WIDTH;
  const y = ((90 - point.lat) / 180) * HEIGHT;
  return [x, y];
}

function fillPolygonRing(mask: Uint8Array, ring: readonly LonLat[], value: number): void {
  if (ring.length < 3) return;
  const coords = ring.map(lonLatToPixel);
  let minY = HEIGHT;
  let maxY = 0;
  for (const [, y] of coords) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const yStart = Math.max(0, Math.floor(minY));
  const yEnd = Math.min(HEIGHT - 1, Math.ceil(maxY));
  for (let y = yStart; y <= yEnd; y++) {
    const scanY = y + 0.5;
    const crossings: number[] = [];
    for (let i = 0; i < coords.length; i++) {
      const [x1, y1] = coords[i]!;
      const [x2, y2] = coords[(i + 1) % coords.length]!;
      if ((y1 <= scanY && y2 > scanY) || (y2 <= scanY && y1 > scanY)) {
        crossings.push(x1 + ((scanY - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const xStart = Math.max(0, Math.floor(crossings[i]!));
      const xEnd = Math.min(WIDTH - 1, Math.ceil(crossings[i + 1]!));
      for (let x = xStart; x <= xEnd; x++) {
        const idx = y * WIDTH + x;
        if ((mask[idx] ?? 0) < value) mask[idx] = value;
      }
    }
  }
}

function strokePolyline(mask: Uint8Array, line: readonly LonLat[], value: number): void {
  for (let i = 0; i + 1 < line.length; i++) {
    const [x0, y0] = lonLatToPixel(line[i]!);
    const [x1, y1] = lonLatToPixel(line[i + 1]!);
    if (Math.abs(x1 - x0) > WIDTH * 0.5) continue;
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      if (py < 0 || py >= HEIGHT) continue;
      const wx = ((px % WIDTH) + WIDTH) % WIDTH;
      const idx = py * WIDTH + wx;
      if ((mask[idx] ?? 0) < value) mask[idx] = value;
    }
  }
}

interface ShapefileGeometry {
  readonly parts: readonly (readonly LonLat[])[];
}

function readShapefileGeometries(path: string): ShapefileGeometry[] {
  const buf = readFileSync(path);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const geometries: ShapefileGeometry[] = [];
  let offset = 100;
  while (offset + 8 <= buf.length) {
    const contentWords = view.getInt32(offset + 4, false);
    const recordStart = offset + 8;
    const shapeType = view.getInt32(recordStart, true);
    if (shapeType === 3 || shapeType === 5) {
      const numParts = view.getInt32(recordStart + 36, true);
      const numPoints = view.getInt32(recordStart + 40, true);
      const partStarts: number[] = [];
      for (let p = 0; p < numParts; p++) partStarts.push(view.getInt32(recordStart + 44 + p * 4, true));
      const pointsBase = recordStart + 44 + numParts * 4;
      const parts: LonLat[][] = [];
      for (let p = 0; p < numParts; p++) {
        const start = partStarts[p]!;
        const end = p + 1 < numParts ? partStarts[p + 1]! : numPoints;
        const ring: LonLat[] = [];
        for (let i = start; i < end; i++) {
          const ptOffset = pointsBase + i * 16;
          ring.push({ lon: view.getFloat64(ptOffset, true), lat: view.getFloat64(ptOffset + 8, true) });
        }
        parts.push(ring);
      }
      geometries.push({ parts });
    }
    offset = recordStart + contentWords * 2;
  }
  return geometries;
}

interface GeoJsonCollection {
  readonly features: readonly {
    readonly geometry: { readonly type: string; readonly coordinates: unknown } | null;
  }[];
}

function toLonLatRing(coords: unknown): LonLat[] {
  if (!Array.isArray(coords)) return [];
  return coords.map((pair) => {
    const arr = pair as readonly [number, number];
    return { lon: arr[0] ?? 0, lat: arr[1] ?? 0 };
  });
}

function rasterizeWaterMask(vectorDir: string): Uint8Array {
  const mask = new Uint8Array(WIDTH * HEIGHT);
  const lakesGeo = join(vectorDir, "ne_50m_lakes.geojson");
  const lakesShp = join(vectorDir, "ne_50m_lakes.shp");
  if (existsSync(lakesGeo)) {
    const data = JSON.parse(readFileSync(lakesGeo, "utf8")) as GeoJsonCollection;
    for (const feature of data.features) {
      const geom = feature.geometry;
      if (!geom) continue;
      if (geom.type === "Polygon") {
        const rings = geom.coordinates as readonly unknown[];
        fillPolygonRing(mask, toLonLatRing(rings[0]), 255);
      } else if (geom.type === "MultiPolygon") {
        for (const poly of geom.coordinates as readonly (readonly unknown[])[]) {
          fillPolygonRing(mask, toLonLatRing(poly[0]), 255);
        }
      }
    }
  } else if (existsSync(lakesShp)) {
    for (const geom of readShapefileGeometries(lakesShp)) {
      if (geom.parts[0]) fillPolygonRing(mask, geom.parts[0], 255);
    }
  }

  const riversGeo = join(vectorDir, "ne_50m_rivers_lake_centerlines.geojson");
  const riversShp = join(vectorDir, "ne_50m_rivers_lake_centerlines.shp");
  if (existsSync(riversGeo)) {
    const data = JSON.parse(readFileSync(riversGeo, "utf8")) as GeoJsonCollection;
    for (const feature of data.features) {
      const geom = feature.geometry;
      if (!geom) continue;
      if (geom.type === "LineString") {
        strokePolyline(mask, toLonLatRing(geom.coordinates), 170);
      } else if (geom.type === "MultiLineString") {
        for (const line of geom.coordinates as readonly unknown[]) {
          strokePolyline(mask, toLonLatRing(line), 170);
        }
      }
    }
  } else if (existsSync(riversShp)) {
    for (const geom of readShapefileGeometries(riversShp)) {
      for (const line of geom.parts) strokePolyline(mask, line, 170);
    }
  }
  return mask;
}

/**
 * Packs 2048x1024 elevation (delta-encoded uint16, -11000..9000 m) and water mask (uint8)
 * into a compact gzip-compressed binary file for offline browser + test loading.
 */
function encodeBinary(elevations: Float32Array, waterMask: Uint8Array): Uint8Array {
  const count = WIDTH * HEIGHT;
  const raw = new Uint8Array(HEADER_BYTES + count * 3);
  for (let i = 0; i < MAGIC_HEADER.length; i++) raw[i] = MAGIC_HEADER.charCodeAt(i);
  const view = new DataView(raw.buffer);
  view.setUint16(8, WIDTH, true);
  view.setUint16(10, HEIGHT, true);
  view.setInt16(12, ELEVATION_MIN_M, true);
  view.setInt16(14, ELEVATION_MAX_M, true);

  const elevHiOffset = HEADER_BYTES;
  const elevLoOffset = HEADER_BYTES + count;
  const waterOffset = HEADER_BYTES + count * 2;
  let prev = 0;
  for (let i = 0; i < count; i++) {
    const meters = elevations[i] ?? 0;
    const normalized = Math.max(0, Math.min(1, (meters - ELEVATION_MIN_M) / ELEVATION_RANGE_M));
    const code = Math.round(normalized * MAX_UINT16);
    const delta = (code - prev) & 0xffff;
    prev = code;
    raw[elevHiOffset + i] = (delta >> 8) & 0xff;
    raw[elevLoOffset + i] = delta & 0xff;
    raw[waterOffset + i] = waterMask[i] ?? 0;
  }
  return new Uint8Array(gzipSync(raw, { level: 9 }));
}

function sampleSpot(elevations: Float32Array, water: Uint8Array, lat: number, lon: number): { elevM: number; water: number } {
  const ix = Math.max(0, Math.min(WIDTH - 1, Math.floor(((lon + 180) / 360) * WIDTH)));
  const iy = Math.max(0, Math.min(HEIGHT - 1, Math.floor(((90 - lat) / 180) * HEIGHT)));
  const idx = iy * WIDTH + ix;
  return { elevM: Math.round(elevations[idx] ?? 0), water: water[idx] ?? 0 };
}

function main(): void {
  const srcRoot = process.argv[2] ?? "/Users/vytenis.kuciauskas/.gemini/antigravity/brain/e0fc6474-3d21-4590-beb0-9ed596c0a8f6/scratch/earth-src";
  const outPath = process.argv[3] ?? "src/assets/earth-dem.bin.gz";
  console.log("Loading Terrarium z4 tiles...");
  const mercator = loadTerrariumGrid(join(srcRoot, `terrarium_z${TILE_ZOOM}`));
  console.log("Reprojecting to 2048x1024 equirectangular...");
  const elevations = reprojectEquirectangular(mercator);
  console.log("Rasterizing Natural Earth 50m lakes & rivers...");
  const waterMask = rasterizeWaterMask(join(srcRoot, "vectors"));

  let minM = Infinity;
  let maxM = -Infinity;
  let landPixels = 0;
  let waterPixels = 0;
  for (let i = 0; i < elevations.length; i++) {
    const e = elevations[i]!;
    if (e < minM) minM = e;
    if (e > maxM) maxM = e;
    if (e > 0) landPixels++;
    if ((waterMask[i] ?? 0) > 0) waterPixels++;
  }

  const compressed = encodeBinary(elevations, waterMask);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, compressed);
  console.log(
    `Wrote ${outPath} (${(compressed.length / 1024 / 1024).toFixed(2)} MB). ` +
      `Elev: ${Math.round(minM)}m..${Math.round(maxM)}m, land: ${((landPixels / elevations.length) * 100).toFixed(1)}%, inland water px: ${waterPixels}`,
  );

  const spots: readonly [string, number, number][] = [
    ["Mt Everest", 27.9881, 86.925],
    ["Mont Blanc", 45.8326, 6.8652],
    ["Kilimanjaro", -3.0674, 37.3556],
    ["Grand Canyon", 36.1069, -112.1129],
    ["Lake Baikal", 53.5587, 108.165],
    ["Mariana Trench", 11.35, 142.2],
    ["Norway Fjord", 62.1, 7.05],
    ["Vilnius", 54.6872, 25.2797],
  ];
  for (const [name, lat, lon] of spots) {
    const s = sampleSpot(elevations, waterMask, lat, lon);
    console.log(`  ${name} (${lat}, ${lon}): ${s.elevM} m, inlandWater=${s.water}`);
  }
}

main();
