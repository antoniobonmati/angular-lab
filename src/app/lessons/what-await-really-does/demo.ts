// The code the lesson runs: plain JavaScript. It records each line as it really runs.
export type Log = (line: string) => void;

export async function saveNothing(log: Log): Promise<void> {
  log('save starts');
  await null;
  log('after await');
}

export async function saveTimer(log: Log): Promise<void> {
  log('save starts');
  await new Promise((resolve) => setTimeout(resolve));
  log('after await');
}

/** Calls save() in the middle of other work, and answers with the lines once all five are in. */
export function record(save: (log: Log) => Promise<void>): Promise<string[]> {
  return new Promise((done) => {
    const lines: string[] = [];
    const log: Log = (line) => {
      if (lines.push(line) === 5) done(lines);
    };

    log('before');
    void save(log);
    Promise.resolve().then(() => log('then'));
    log('after');
  });
}
