// The code the lesson runs: plain browser JavaScript. It records each line as it really runs.
export type Log = (line: string) => void;

export function withThen(log: Log): void {
  setTimeout(() => {
    log('timer A');
    Promise.resolve().then(() => log('after A'));
  });
  setTimeout(() => log('timer B'));
  Promise.resolve().then(() => log('promise'));
  log('script');
}

export function withTimeout(log: Log): void {
  setTimeout(() => {
    log('timer A');
    setTimeout(() => log('after A'));
  });
  setTimeout(() => log('timer B'));
  Promise.resolve().then(() => log('promise'));
  log('script');
}

/** Runs one of them, and answers with its lines once all five are in. */
export function record(program: (log: Log) => void): Promise<string[]> {
  return new Promise((done) => {
    const lines: string[] = [];
    program((line) => {
      if (lines.push(line) === 5) done(lines);
    });
  });
}
