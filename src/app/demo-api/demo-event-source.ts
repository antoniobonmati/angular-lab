// An event server inside the visitor's browser, for the lessons about live data. The connection it
// gives behaves like the browser's EventSource: same members, same events, same wire format.
// demo-event-source.spec.ts tests it, and e2e/deep-knowledge compares it with the real one.
import { signal } from '@angular/core';

export interface WireEvent {
  readonly type: string;
  readonly data: string;
  readonly lastEventId: string;
}

/** Reads the text of an event stream, in chunks of any size, as the browser does. Lines end with \n. */
export class EventStreamReader {
  /** The last id that was received; it survives a new connection. */
  lastEventId = '';
  /** Milliseconds to wait before connecting again. */
  retry: number;

  private rest = '';
  private type = '';
  private data: string[] = [];
  private id = '';

  constructor(retry: number) {
    this.retry = retry;
  }

  read(chunk: string): WireEvent[] {
    const lines = (this.rest + chunk).split('\n');
    this.rest = lines.pop() ?? '';
    return lines.map((line) => this.line(line)).filter((event) => event !== null);
  }

  /** The connection ended: an event without its blank line is thrown away. */
  reset(): void {
    this.rest = this.type = '';
    this.data = [];
    this.id = this.lastEventId;
  }

  private line(line: string): WireEvent | null {
    if (line === '') return this.dispatch();
    const [, field, value] = /^([^:]*):? ?(.*)$/.exec(line) ?? [];
    if (field === 'data') this.data.push(value);
    if (field === 'event') this.type = value;
    if (field === 'id' && !value.includes('\0')) this.id = value;
    if (field === 'retry' && /^\d+$/.test(value)) this.retry = Number(value);
    return null;
  }

  private dispatch(): WireEvent | null {
    const { data, type } = this;
    this.lastEventId = this.id;
    this.data = [];
    this.type = '';
    if (data.length === 0) return null;
    return { type: type || 'message', data: data.join('\n'), lastEventId: this.lastEventId };
  }
}

/** The server's end of one connection. */
export interface DemoConnection {
  /** The Last-Event-ID header of this request; empty the first time. */
  readonly lastEventId: string;
  /** Sends text exactly as given, so a lesson can show what travels. */
  send(text: string): void;
  /** Ends the connection. The browser's side connects again by itself. */
  drop(): void;
}

/** Decides what happens when a page connects. Returning false refuses it, as a 500 would. */
export type Accept = (connection: DemoConnection) => boolean | void;

/** One server for one demo. Create it on Run, and close() it when the lesson goes away. */
export class DemoEventServer {
  private readonly connections = new Set<DemoConnection>();
  private readonly pages = new Set<DemoEventSource>();
  private readonly requestCount = signal(0);
  private readonly openCount = signal(0);

  /** How many requests arrived, and how many connections are open now. */
  readonly requests = this.requestCount.asReadonly();
  readonly open = this.openCount.asReadonly();

  constructor(
    private readonly accept: Accept = () => true,
    /** The wait before connecting again, until the server sends its own `retry:`. */
    private readonly retry = 1000,
  ) {}

  /** What `new EventSource(url)` does in the browser. */
  connect(url = '/api/events'): EventSource {
    const page = new DemoEventSource(url, this.retry, {
      request: (connection) => {
        this.requestCount.update((count) => count + 1);
        // Counted before it is accepted: accept() may drop it at once.
        this.connections.add(connection);
        const accepted = this.accept(connection) !== false;
        if (!accepted) this.connections.delete(connection);
        this.openCount.set(this.connections.size);
        return accepted;
      },
      ended: (connection) => {
        this.connections.delete(connection);
        this.openCount.set(this.connections.size);
      },
    });
    this.pages.add(page);
    return page as unknown as EventSource;
  }

  /** Sends the text to every open connection. */
  send(text: string): void {
    for (const connection of [...this.connections]) connection.send(text);
  }

  /** Ends every open connection. */
  drop(): void {
    for (const connection of [...this.connections]) connection.drop();
  }

  /** Closes the pages' side too, so nothing connects again. */
  close(): void {
    for (const page of this.pages) page.close();
    this.pages.clear();
  }
}

interface ServerSide {
  request(connection: DemoConnection): boolean;
  ended(connection: DemoConnection): void;
}

type Handler<T> = ((event: T) => void) | null;

class DemoEventSource extends EventTarget {
  readonly CONNECTING = 0;
  readonly OPEN = 1;
  readonly CLOSED = 2;
  readonly withCredentials = false;
  readyState = 0;

  onopen: Handler<Event> = null;
  onmessage: Handler<MessageEvent<string>> = null;
  onerror: Handler<Event> = null;

  private readonly reader: EventStreamReader;
  private connection: DemoConnection | null = null;
  private timer: ReturnType<typeof setTimeout>;

  constructor(
    readonly url: string,
    retry: number,
    private readonly server: ServerSide,
  ) {
    super();
    this.reader = new EventStreamReader(retry);
    // A connection never opens inside the constructor: the page can add its listeners first.
    this.timer = setTimeout(() => this.connect());
  }

  close(): void {
    clearTimeout(this.timer);
    this.readyState = this.CLOSED;
    this.end();
  }

  private connect(): void {
    // What the server sends while it accepts waits until the page heard "open".
    const early: string[] = [];
    const connection: DemoConnection = {
      lastEventId: this.reader.lastEventId,
      send: (text) => {
        if (this.connection !== connection) return;
        if (this.readyState === this.OPEN) this.receive(text);
        else early.push(text);
      },
      drop: () => {
        if (this.connection === connection) this.reconnect();
      },
    };
    this.connection = connection;
    if (!this.server.request(connection)) {
      this.connection = null;
      this.readyState = this.CLOSED;
      this.tell(new Event('error'), this.onerror);
      return;
    }
    if (this.connection !== connection) return; // dropped while it was accepted
    this.readyState = this.OPEN;
    this.tell(new Event('open'), this.onopen);
    for (const text of early) connection.send(text);
  }

  private receive(text: string): void {
    for (const { type, data, lastEventId } of this.reader.read(text)) {
      if (this.readyState !== this.OPEN) return;
      const event = new MessageEvent<string>(type, { data, lastEventId });
      this.tell(event, type === 'message' ? this.onmessage : null);
    }
  }

  private reconnect(): void {
    this.readyState = this.CONNECTING;
    this.end();
    this.timer = setTimeout(() => this.connect(), this.reader.retry);
    this.tell(new Event('error'), this.onerror);
  }

  private end(): void {
    const connection = this.connection;
    this.connection = null;
    this.reader.reset();
    if (connection) this.server.ended(connection);
  }

  private tell<T extends Event>(event: T, handler: Handler<T>): void {
    handler?.call(this, event);
    this.dispatchEvent(event);
  }
}
