import { CUBE_FACES } from "./cubeFaces";

/** Says what the file is and how it is laid out. Change it with the layout, so that old files are not misread. */
const SIGNATURE = 0x4c565232;
/** Of files without effects: their rainbow is painted into the faces. Shared links still have them. */
const SIGNATURE_WITHOUT_EFFECTS = 0x4c565231;
const PARTS = new Map([
  [SIGNATURE, CUBE_FACES.length + 2],
  [SIGNATURE_WITHOUT_EFFECTS, CUBE_FACES.length + 1],
]);
const WORD_BYTES = Uint32Array.BYTES_PER_ELEMENT;

/** A finished picture for VR: its faces as compressed images in their final colours, and how far away everything is. */
export interface BakedFile {
  readonly faces: readonly Blob[];
  /** Half floats (km), face after face, compressed with gzip. */
  readonly distances: Blob;
  /** Shares of water, rain and sunlit drops as RGBA bytes, face after face, compressed with gzip; null in old files. */
  readonly effects: Blob | null;
}

/** Writes the parts one after another, with their lengths in front. */
export function packBaked({ faces, distances, effects }: BakedFile): Blob {
  const parts = effects ? [...faces, distances, effects] : [...faces, distances];
  const words = [effects ? SIGNATURE : SIGNATURE_WITHOUT_EFFECTS, ...parts.map(({ size }) => size)];
  const header = new DataView(new ArrayBuffer(words.length * WORD_BYTES));
  words.forEach((word, index) => header.setUint32(index * WORD_BYTES, word));
  return new Blob([header, ...parts]);
}

export function unpackBaked(file: ArrayBuffer): BakedFile {
  if (file.byteLength < WORD_BYTES) throw new Error("The stored VR picture is cut off.");
  const header = new DataView(file);
  const partCount = PARTS.get(header.getUint32(0));
  if (partCount === undefined) throw new Error("This is not a stored VR picture.");
  const headerBytes = (1 + partCount) * WORD_BYTES;
  if (file.byteLength < headerBytes) throw new Error("The stored VR picture is cut off.");
  const sizes = Array.from({ length: partCount }, (_, part) => header.getUint32((1 + part) * WORD_BYTES));
  if (sizes.reduce((sum, size) => sum + size, headerBytes) !== file.byteLength) throw new Error("The stored VR picture is cut off.");
  let offset = headerBytes;
  const parts = sizes.map((size) => {
    const part = new Blob([new Uint8Array(file, offset, size)]);
    offset += size;
    return part;
  });
  const [distances, effects = null] = parts.slice(CUBE_FACES.length);
  return { faces: parts.slice(0, CUBE_FACES.length), distances: distances!, effects };
}

const through = (data: Blob, stream: GenericTransformStream) => new Response(data.stream().pipeThrough(stream as ReadableWritablePair<Uint8Array, Uint8Array>));

export const compress = (data: Blob): Promise<Blob> => through(data, new CompressionStream("gzip")).blob();

export const decompress = (data: Blob): Promise<ArrayBuffer> => through(data, new DecompressionStream("gzip")).arrayBuffer();
