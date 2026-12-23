// Work that keeps the browser busy, and three things that wait for their turn meanwhile.

/** How long the whole work takes. It is always bounded by this. */
export const WORK = 600;
const PIECES = 12;

export interface Seen {
  readonly what: string;
  /** Milliseconds from the start until it happened. */
  readonly after: number;
}

export interface Report {
  readonly seen: readonly Seen[];
  /** How many of the three happened before the work ended. */
  readonly during: number;
  /** Whether the words written before the work were in the page when it ended. */
  readonly drawn: boolean;
}

/** Computes, and nothing else, for this long. */
function busy(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end);
}

/**
 * Writes on the page, asks for a timer, a promise callback and a frame, then works: in one task,
 * or in pieces with a pause between them.
 */
export async function measure(split: boolean, write: () => void, drawn: () => boolean) {
  const start = performance.now();
  const seen: Seen[] = [];
  const note = (what: string) => seen.push({ what, after: Math.round(performance.now() - start) });

  write();
  const all = Promise.all([
    new Promise<void>((done) => setTimeout(() => done(void note('The 0 ms timer')))),
    Promise.resolve().then(() => void note('The promise callback')),
    new Promise<void>((done) => requestAnimationFrame(() => done(void note('The next frame')))),
  ]);

  if (!split) {
    busy(WORK);
  } else {
    for (let piece = 1; piece < PIECES; piece++) {
      busy(WORK / PIECES);
      // Ends this task, so whatever is waiting gets its turn.
      await new Promise((resolve) => setTimeout(resolve));
    }
    busy(WORK / PIECES);
  }

  const report = { during: seen.length, drawn: drawn() };
  await all;
  return { ...report, seen } satisfies Report;
}
