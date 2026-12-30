/// <reference types="node" />
// What the lesson says about WebSocket, checked against the real WebSocket of this runtime
// (the same standard the browsers implement) and against rxjs.
import { createServer, type Server } from 'node:net';
import { retry, timer } from 'rxjs';
import { webSocket, type WebSocketSubject } from 'rxjs/webSocket';
import { DemoSocket, DemoWebSocketServer } from './demo-websocket';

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

  it('throws nothing when you send while it is closing or closed: the message is lost', async () => {
    const socket = new WebSocket(`ws://127.0.0.1:${await closedPort()}`);
    socket.close();
    expect(socket.readyState).toBe(WebSocket.CLOSING);
    expect(() => socket.send('lost')).not.toThrow();

    await until(socket, 'close');

    expect(socket.readyState).toBe(WebSocket.CLOSED);
    expect(() => socket.send('lost')).not.toThrow();
  });

  it('lets a page close with 1000 or 3000 to 4999 only', async () => {
    const socket = new WebSocket(`ws://127.0.0.1:${await closedPort()}`);

    for (const code of [1001, 1005, 1006]) expect(() => socket.close(code)).toThrowError();
    socket.close(1000);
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

describe('A conversation both ways: the demo socket does the same where a lesson looks', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const listen = (server: DemoWebSocketServer) => {
    const socket = server.connect();
    const heard: string[] = [];
    socket.onopen = () => heard.push('open');
    socket.onmessage = ({ data }) => heard.push(data);
    socket.onerror = () => heard.push('error');
    socket.onclose = ({ code, wasClean }) => heard.push(`close ${code} ${wasClean}`);
    return { socket, heard };
  };

  it('throws from send() while connecting only', async () => {
    const got: string[] = [];
    const server = new DemoWebSocketServer((_, data) => got.push(data));
    const { socket } = listen(server);
    expect(() => socket.send('early')).toThrowError(DOMException);

    await vi.advanceTimersByTimeAsync(0);
    socket.send('now');
    socket.close();
    expect(socket.readyState).toBe(DemoSocket.CLOSING);
    expect(() => socket.send('late')).not.toThrow();
    await vi.advanceTimersByTimeAsync(0);
    expect(() => socket.send('later')).not.toThrow();

    expect(got).toEqual(['now']);
  });

  it('never calls a handler from inside send() or close()', async () => {
    const server = new DemoWebSocketServer((connection) => connection.send('answer'));
    const { socket, heard } = listen(server);
    await vi.advanceTimersByTimeAsync(0);

    socket.send('ask');
    expect(heard).toEqual(['open']);
    await vi.advanceTimersByTimeAsync(0);
    socket.close();
    expect(heard).toEqual(['open', 'answer']);
    await vi.advanceTimersByTimeAsync(0);

    expect(heard).toEqual(['open', 'answer', 'close 1005 true']);
  });

  it('closes without an error when an open line drops, as Chromium does, and close() ends every socket', async () => {
    const server = new DemoWebSocketServer();
    const dropped = listen(server);
    await vi.advanceTimersByTimeAsync(0);
    server.dropAll();
    expect(dropped.heard).toEqual(['open', 'close 1006 false']);

    const left = listen(server);
    await vi.advanceTimersByTimeAsync(0);
    server.close();

    expect(left.socket.readyState).toBe(DemoSocket.CLOSED);
  });
});
