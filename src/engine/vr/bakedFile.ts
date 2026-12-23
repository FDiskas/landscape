import { CUBE_FACES } from "./cubeFaces";

/** Says what the file is and how it is laid out. Change it with the layout, so that old files are not misread. */
const SIGNATURE = 0x4c565231;
const HEADER_WORDS = 2 + CUBE_FACES.length;

/** A finished picture for VR: its faces as compressed images in their final colours, and how far away everything is. */
export interface BakedFile {
  readonly faces: readonly Blob[];
  /** Half floats (km), face after face, compressed with gzip. */
  readonly distances: Blob;
}

/** Writes the parts one after another, with their lengths in front. */
export function packBaked({ faces, distances }: BakedFile): Blob {
  const parts = [...faces, distances];
  const header = new DataView(new ArrayBuffer(HEADER_WORDS * Uint32Array.BYTES_PER_ELEMENT));
  [SIGNATURE, ...parts.map(({ size }) => size)].forEach((word, index) => header.setUint32(index * Uint32Array.BYTES_PER_ELEMENT, word));
  return new Blob([header, ...parts]);
}

export function unpackBaked(file: ArrayBuffer): BakedFile {
  const headerBytes = HEADER_WORDS * Uint32Array.BYTES_PER_ELEMENT;
  if (file.byteLength < headerBytes) throw new Error("The stored VR picture is cut off.");
  const header = new DataView(file, 0, headerBytes);
  const words = Array.from({ length: HEADER_WORDS }, (_, index) => header.getUint32(index * Uint32Array.BYTES_PER_ELEMENT));
  const [signature, ...sizes] = words;
  if (signature !== SIGNATURE) throw new Error("This is not a stored VR picture.");
  if (sizes.reduce((sum, size) => sum + size, headerBytes) !== file.byteLength) throw new Error("The stored VR picture is cut off.");
  let offset = headerBytes;
  const parts = sizes.map((size) => {
    const part = new Blob([new Uint8Array(file, offset, size)]);
    offset += size;
    return part;
  });
  return { faces: parts.slice(0, CUBE_FACES.length), distances: parts.at(-1)! };
}

const through = (data: Blob, stream: GenericTransformStream) => new Response(data.stream().pipeThrough(stream as ReadableWritablePair<Uint8Array, Uint8Array>));

export const compress = (data: Blob): Promise<Blob> => through(data, new CompressionStream("gzip")).blob();

export const decompress = (data: Blob): Promise<ArrayBuffer> => through(data, new DecompressionStream("gzip")).arrayBuffer();
