/** Keeps the committed pictures of one folder together with the record of the views that they show. */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { PICTURE_RECORD_FILE, type PictureRecord } from "../src/server/storedPictures";

export interface Picture {
  /** Relative to the folder of the store. */
  readonly file: string;
  readonly hash: string;
}

/** An interrupted run must not leave half a file that looks finished. */
async function writeWhole(path: string, content: Uint8Array | string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(`${path}.part`, content);
  await rename(`${path}.part`, path);
}

export class PictureStore {
  private record: PictureRecord;

  constructor(private readonly dir: string) {
    const path = join(dir, PICTURE_RECORD_FILE);
    this.record = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as PictureRecord) : {};
  }

  /** True when the stored file shows this very view, drawn by this renderer version. */
  isCurrent({ file, hash }: Picture): boolean {
    return this.record[file] === hash && existsSync(join(this.dir, file));
  }

  async save({ file, hash }: Picture, content: Uint8Array): Promise<void> {
    await writeWhole(join(this.dir, file), content);
    await this.writeRecord({ ...this.record, [file]: hash });
  }

  /** Deletes the recorded pictures of scenes that no longer exist and returns their files. */
  async removeAllExcept(wanted: readonly Picture[]): Promise<readonly string[]> {
    const kept = new Set(wanted.map(({ file }) => file));
    const removed = Object.keys(this.record).filter((file) => !kept.has(file));
    if (removed.length === 0) return removed;
    await this.writeRecord(Object.fromEntries(Object.entries(this.record).filter(([file]) => kept.has(file))));
    await Promise.all(removed.map((file) => rm(join(this.dir, file), { force: true })));
    return removed;
  }

  private async writeRecord(record: PictureRecord): Promise<void> {
    const sorted = Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : 1)));
    await writeWhole(join(this.dir, PICTURE_RECORD_FILE), `${JSON.stringify(sorted, null, 2)}\n`);
    this.record = sorted;
  }
}
