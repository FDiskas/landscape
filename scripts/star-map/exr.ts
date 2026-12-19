import { inflateSync } from "node:zlib";

/**
 * Reader for the OpenEXR files of NASA's Deep Star Maps: scanline images with half-float channels and ZIP
 * compression (16 rows per block). Other layouts are refused, not guessed.
 */

const EXR_MAGIC = 20000630;
const ZIP_COMPRESSION = 3;
const ZIP_ROWS_PER_BLOCK = 16;
const HALF_PIXEL_TYPE = 1;
const BYTES_PER_HALF = 2;

export interface ExrImage {
  readonly width: number;
  readonly height: number;
  /** Channel names in file order (alphabetical, e.g. B, G, R). */
  readonly channels: readonly string[];
  /** Half-float bits, one plane per channel, row 0 at the top. */
  readonly planes: readonly Uint16Array[];
}

interface ExrHeader {
  readonly width: number;
  readonly height: number;
  readonly channels: readonly string[];
  /** Byte offset of the first line-offset entry. */
  readonly offsetTable: number;
}

function readCString(bytes: Uint8Array, start: number): { text: string; next: number } {
  const end = bytes.indexOf(0, start);
  return { text: new TextDecoder().decode(bytes.subarray(start, end)), next: end + 1 };
}

function readChannelList(bytes: Uint8Array, view: DataView, start: number): string[] {
  const names: string[] = [];
  let at = start;
  while (bytes[at] !== 0) {
    const name = readCString(bytes, at);
    if (view.getInt32(name.next, true) !== HALF_PIXEL_TYPE) throw new Error(`EXR channel ${name.text} is not half float.`);
    names.push(name.text);
    at = name.next + 16;
  }
  return names;
}

function readHeader(bytes: Uint8Array): ExrHeader {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getInt32(0, true) !== EXR_MAGIC) throw new Error("Not an OpenEXR file.");
  let at = 8;
  let channels: string[] = [];
  let compression = -1;
  let width = 0;
  let height = 0;
  while (bytes[at] !== 0) {
    const name = readCString(bytes, at);
    const type = readCString(bytes, name.next);
    const size = view.getInt32(type.next, true);
    const value = type.next + 4;
    if (name.text === "channels") channels = readChannelList(bytes, view, value);
    if (name.text === "compression") compression = bytes[value] ?? -1;
    if (name.text === "dataWindow") {
      width = view.getInt32(value + 8, true) - view.getInt32(value, true) + 1;
      height = view.getInt32(value + 12, true) - view.getInt32(value + 4, true) + 1;
    }
    at = value + size;
  }
  if (compression !== ZIP_COMPRESSION) throw new Error(`EXR compression ${compression} is not ZIP.`);
  return { width, height, channels, offsetTable: at + 1 };
}

/** Undoes the ZIP codec's byte split and delta predictor. */
function unpredict(raw: Uint8Array): Uint8Array {
  const delta = raw.slice();
  for (let i = 1; i < delta.length; i++) delta[i] = (delta[i - 1]! + delta[i]! - 128) & 0xff;
  const out = new Uint8Array(delta.length);
  const half = (delta.length + 1) >> 1;
  for (let i = 0; i < delta.length; i++) out[i] = (i & 1) === 0 ? delta[i >> 1]! : delta[half + (i >> 1)]!;
  return out;
}

export function decodeExr(bytes: Uint8Array): ExrImage {
  const header = readHeader(bytes);
  const { width, height, channels } = header;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const planes = channels.map(() => new Uint16Array(width * height));
  const blocks = Math.ceil(height / ZIP_ROWS_PER_BLOCK);
  for (let block = 0; block < blocks; block++) {
    const offset = Number(view.getBigUint64(header.offsetTable + block * 8, true));
    const firstRow = view.getInt32(offset, true);
    const size = view.getInt32(offset + 4, true);
    const data = unpredict(new Uint8Array(inflateSync(bytes.subarray(offset + 8, offset + 8 + size))));
    const halves = new Uint16Array(data.buffer, data.byteOffset, data.byteLength / BYTES_PER_HALF);
    const rows = Math.min(ZIP_ROWS_PER_BLOCK, height - firstRow);
    for (let row = 0; row < rows; row++) {
      for (let channel = 0; channel < channels.length; channel++) {
        const source = (row * channels.length + channel) * width;
        planes[channel]!.set(halves.subarray(source, source + width), (firstRow + row) * width);
      }
    }
  }
  return { width, height, channels, planes };
}

/** Float value of every half-float bit pattern. */
export const HALF_TO_FLOAT: Float32Array = (() => {
  const table = new Float32Array(65536);
  for (let bits = 0; bits < 65536; bits++) {
    const sign = bits & 0x8000 ? -1 : 1;
    const exponent = (bits >> 10) & 0x1f;
    const mantissa = bits & 0x3ff;
    if (exponent === 0) table[bits] = sign * mantissa * 2 ** -24;
    else if (exponent === 31) table[bits] = mantissa ? NaN : sign * Infinity;
    else table[bits] = sign * (1 + mantissa / 1024) * 2 ** (exponent - 15);
  }
  return table;
})();

/** The plane of a channel by name. */
export function channelPlane(image: ExrImage, name: string): Uint16Array {
  const index = image.channels.indexOf(name);
  if (index < 0) throw new Error(`EXR has no ${name} channel.`);
  return image.planes[index]!;
}
