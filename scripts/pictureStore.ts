/** Keeps the committed pictures of one folder together with the record of the views that they show. */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { PICTURE_RECORD_FILE, type PictureRecord } from "../src/server/storedPictures";

/** Windows refuses to replace or delete a file while another program, such as an editor or a virus scanner, reads it. */
const LOCKED_FILE_RETRIES = 10;
const LOCKED_FILE_RETRY_MS = 100;

export interface Picture {
  /** Relative to the folder of the store. */
  readonly file: string;
  readonly hash: string;
}

async function replaceFile(from: string, to: string): Promise<void> {
  for (let retriesLeft = LOCKED_FILE_RETRIES; ; retriesLeft--) {
    try {
      return await rename(from, to);
    } catch (problem) {
      const isLocked = ["EPERM", "EACCES", "EBUSY"].includes((problem as NodeJS.ErrnoException).code ?? "");
      if (!isLocked || retriesLeft === 0) throw problem;
      await Bun.sleep(LOCKED_FILE_RETRY_MS);
    }
  }
}

/** An interrupted run must not leave half a file that looks finished. */
async function writeWhole(path: string, content: Uint8Array | string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(`${path}.part`, content);
  await replaceFile(`${path}.part`, path);
}

export class PictureStore {
  private record: PictureRecord;

  constructor(private readonly dir: string) {
    const path = join(dir, PICTURE_RECORD_FILE);
    this.record = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as PictureRecord) : {};
  }

  async save({ file, hash }: Picture, content: Uint8Array): Promise<void> {
    await writeWhole(join(this.dir, file), content);
    await this.writeRecord({ ...this.record, [file]: hash });
  }

  /** Deletes every file of the folder. An empty record stays, because the server imports it and does not start without it. */
  async clear(): Promise<void> {
    await this.writeRecord({});
    const recordPath = join(this.dir, PICTURE_RECORD_FILE);
    const entries = await readdir(this.dir, { recursive: true, withFileTypes: true });
    const paths = entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
    await Promise.all(
      paths.filter((path) => path !== recordPath).map((path) => rm(path, { force: true, maxRetries: LOCKED_FILE_RETRIES, retryDelay: LOCKED_FILE_RETRY_MS })),
    );
  }

  private async writeRecord(record: PictureRecord): Promise<void> {
    const sorted = Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : 1)));
    await writeWhole(join(this.dir, PICTURE_RECORD_FILE), `${JSON.stringify(sorted, null, 2)}\n`);
    this.record = sorted;
  }
}
