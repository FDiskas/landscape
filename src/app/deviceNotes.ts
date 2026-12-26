type Notes = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** A function, because a browser that blocks storage throws as soon as a page touches it. */
export type NotesAccess = () => Notes;

/** What this device remembers under a key; null when there is nothing, or nothing that can be read. */
export function readNote<T>(notes: NotesAccess, key: string): T | null {
  try {
    return JSON.parse(notes().getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

export function writeNote(notes: NotesAccess, key: string, value: unknown): void {
  try {
    notes().setItem(key, JSON.stringify(value));
  } catch {
    // Without storage the device only does not remember.
  }
}
