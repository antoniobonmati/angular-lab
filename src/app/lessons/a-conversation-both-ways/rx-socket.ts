// The rxjs sample of "A conversation both ways", shown in "In depth".
import { concat, Observable, retry, throwError, timer } from 'rxjs';
import { webSocket } from 'rxjs/webSocket';

export function prices(): Observable<unknown> {
  const socket = webSocket('ws://localhost:4301'); // sends and reads JSON
  // A normal close completes the stream: make that an error too, so one rule handles both.
  const closed = throwError(() => new Error('closed'));
  return concat(socket, closed).pipe(
    retry({
      // 1, 2, 4 ... seconds, at most 30, plus up to one more.
      delay: (_error, tries) =>
        timer(Math.min(1000 * 2 ** (tries - 1), 30_000) + Math.random() * 1000),
      resetOnSuccess: true, // a message that arrives starts the count again
    }),
  );
}
