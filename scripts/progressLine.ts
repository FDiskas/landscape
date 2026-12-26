/** Shows in the terminal that long work goes on. */
const CLEAR_LINE = "\r\x1b[2K";
const REDRAW_MS = 1_000;
/** A log file keeps every line, so it gets fewer of them. */
const LOG_MS = 10_000;

/** Shows the label, the time and the share (0 to 1) that the work reports, until the work ends. */
export async function withProgressLine<Result>(label: string, work: (report: (share: number) => void) => Promise<Result>): Promise<Result> {
  const { stdout } = process;
  const started = Date.now();
  let share = 0;
  const show = () => {
    const state = share > 0 ? `${Math.floor(share * 100)} %` : "preparing shaders and terrain";
    const line = `  ${label}: ${state}, ${Math.round((Date.now() - started) / 1000)} s`;
    stdout.write(stdout.isTTY ? `${CLEAR_LINE}${line}` : `${line}\n`);
  };
  show();
  const timer = setInterval(show, stdout.isTTY ? REDRAW_MS : LOG_MS);
  try {
    return await work((next) => {
      share = next;
    });
  } finally {
    clearInterval(timer);
    if (stdout.isTTY) stdout.write(CLEAR_LINE);
  }
}
