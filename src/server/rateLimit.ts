const HOUR_MS = 60 * 60 * 1000;
const MOST_CLIENTS = 5_000;

const clientKey = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

/** Counts what each client sends within an hour. */
export class HourlyLimit {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly max: number) {}

  /** Records the request and tells whether it is one too many. */
  isExceededBy(request: Request): boolean {
    const key = clientKey(request);
    const now = Date.now();
    const isRecent = (time: number) => now - time < HOUR_MS;
    const recent = [...(this.hits.get(key) ?? []).filter(isRecent), now];
    this.hits.set(key, recent);
    if (this.hits.size > MOST_CLIENTS) {
      for (const [other, times] of this.hits) if (!times.some(isRecent)) this.hits.delete(other);
    }
    return recent.length > this.max;
  }
}
