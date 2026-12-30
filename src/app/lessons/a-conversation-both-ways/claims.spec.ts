// What the lesson says about WebSocket, checked against the real WebSocket of this runtime
// (the same standard the browsers implement) and against rxjs.
import { createServer, type Server } from 'node:net';
import { retry, timer } from 'rxjs';
import { webSocket, type WebSocketSubject } from 'rxjs/webSocket';

/** A port that is closed: nothing listens on it any more. */
function closedPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server: Server = createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
}

const until = (socket: WebSocket, event: string) =>
  new Promise<void>((resolve) => {
    socket.addEventListener(event, () => resolve(), { once: true });
  });

describe('A conversation both ways: the real WebSocket of this runtime', () => {
  it('names its states 0, 1, 2 and 3', () => {
    expect([WebSocket.CONNECTING, WebSocket.OPEN, WebSocket.CLOSING, WebSocket.CLOSED]).toEqual([
      0, 1, 2, 3,
    ]);
  });

  it('throws when you send before the socket is open', async () => {
    const port = await closedPort();
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);

    expect(() => socket.send('early')).toThrowError();
    let name = '';
    try {
      socket.send('early');
    } catch (error) {
      name = (error as DOMException).name;
    }
    expect(name).toBe('InvalidStateError');
    socket.close();
  });

  it('fails once against a closed port: code 1006, and never connects again', async () => {
    const port = await closedPort();
    const events: string[] = [];
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    socket.onopen = () => events.push('open');
    socket.onerror = () => events.push('error');
    socket.onclose = ({ code, wasClean }) => events.push(`close ${code} ${wasClean}`);

    await until(socket, 'close');
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // One failure, no second try: the browser does not reconnect by itself.
    expect(events).toEqual(['error', 'close 1006 false']);
  });
});

describe('A conversation both ways: rxjs webSocket()', () => {
  it('opens on the first subscriber and errors when the line fails, with no retry', async () => {
    const port = await closedPort();
    const socket: WebSocketSubject<unknown> = webSocket(`ws://127.0.0.1:${port}`);
    let failures = 0;
    socket.subscribe({ error: () => failures++ });

    await new Promise((resolve) => setTimeout(resolve, 500));

    expect(failures).toBe(1); // the subscription is over: nothing tries again
  }, 5000);

  it('connects again only when you wrap it in retry()', async () => {
    const port = await closedPort();
    const socket: WebSocketSubject<unknown> = webSocket(`ws://127.0.0.1:${port}`);
    let tries = 0;
    socket
      .pipe(
        retry({
          delay: () => {
            tries++;
            return timer(50);
          },
        }),
      )
      .subscribe({ error: () => undefined });

    await new Promise((resolve) => setTimeout(resolve, 600));

    expect(tries).toBeGreaterThan(0); // every failure was followed by a new connection
  }, 5000);
});
