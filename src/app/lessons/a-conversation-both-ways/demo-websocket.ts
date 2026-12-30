// A WebSocket pair for the demos about conversations both ways. The browser side has the members
// of the real WebSocket that the lessons use: the readyState constants, readyState, send(), close()
// and the on... handlers. The server side sends, closes and drops like a server does.
export interface DemoMessage {
  readonly data: string;
}

export interface DemoClose {
  readonly code: number;
  readonly wasClean: boolean;
}

/** The server's end of one connection. */
export interface DemoServerConnection {
  send(text: string): void;
  /** Ends the line without a close handshake: the page reports code 1006. */
  drop(): void;
  /** Ends the line the normal way, with a close handshake. */
  close(code?: number): void;
}

type MessageHandler = ((event: DemoMessage) => void) | null;
type CloseHandler = ((event: DemoClose) => void) | null;
type OpenHandler = (() => void) | null;

/** The browser's side of one connection, with the members of the real WebSocket it needs. */
export class DemoSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;

  readyState = DemoSocket.CONNECTING;
  onopen: OpenHandler = null;
  onmessage: MessageHandler = null;
  onclose: CloseHandler = null;
  onerror: OpenHandler = null;

  private fromPage?: (text: string) => void;
  private pageClosed?: () => void;

  /** Sends to the server. Like the real WebSocket, it refuses before the socket is open. */
  send(text: string): void {
    if (this.readyState !== DemoSocket.OPEN) {
      throw new DOMException('The socket is not open.', 'InvalidStateError');
    }
    this.fromPage?.(text);
  }

  /** Closes the line from the page, the normal way. */
  close(): void {
    if (this.readyState >= DemoSocket.CLOSING) return;
    this.readyState = DemoSocket.CLOSING;
    this.pageClosed?.();
    this.shut({ code: 1000, wasClean: true });
  }

  // The server calls the members below.

  /** The server accepted the connection. It opens on its own turn, like a round trip. */
  accept(fromPage: (text: string) => void, pageClosed: () => void): void {
    this.fromPage = fromPage;
    this.pageClosed = pageClosed;
    setTimeout(() => {
      if (this.readyState >= DemoSocket.CLOSING) return;
      this.readyState = DemoSocket.OPEN;
      this.onopen?.();
    });
  }

  /** A message from the server. */
  receive(text: string): void {
    if (this.readyState !== DemoSocket.OPEN) return;
    this.onmessage?.({ data: text });
  }

  /** The line failed without a close handshake, as a dropped connection does. */
  fail(): void {
    this.shut({ code: 1006, wasClean: false });
  }

  /** The server closed the line with a handshake. */
  closedByServer(code = 1000): void {
    this.shut({ code, wasClean: true });
  }

  private shut(close: DemoClose): void {
    if (this.readyState === DemoSocket.CLOSED) return;
    this.readyState = DemoSocket.CLOSED;
    this.fromPage = undefined;
    this.pageClosed = undefined;
    this.onerror?.();
    this.onclose?.(close);
  }
}

/** One small server, for a demo: it takes connections, sends, and drops. */
const nothing = () => undefined;

export class DemoWebSocketServer {
  private readonly connections = new Set<{
    socket: DemoSocket;
    connection: DemoServerConnection | null;
  }>();

  constructor(
    /** What the server does with a message from a page. */
    private readonly onMessage: (connection: DemoServerConnection, data: string) => void = nothing,
  ) {}

  /** What `new WebSocket(url)` does on the page. */
  connect(): DemoSocket {
    const socket = new DemoSocket();
    const entry = { socket, connection: null as DemoServerConnection | null };
    const connection: DemoServerConnection = {
      send: (text) => {
        if (socket.readyState === DemoSocket.OPEN) socket.receive(text);
      },
      drop: () => {
        if (this.connections.has(entry)) socket.fail();
      },
      close: (code = 1000) => {
        if (this.connections.has(entry)) socket.closedByServer(code);
      },
    };
    entry.connection = connection;
    this.connections.add(entry);
    socket.accept(
      (text) => this.onMessage(connection, text),
      () => this.connections.delete(entry),
    );
    return socket;
  }

  /** Sends to every open connection. */
  broadcast(text: string): void {
    for (const { connection } of [...this.connections]) connection?.send(text);
  }

  /** Ends every connection the hard way. */
  dropAll(): void {
    for (const { connection } of [...this.connections]) connection?.drop();
  }

  /** Forgets every connection, so nothing answers any more. */
  close(): void {
    this.connections.clear();
  }
}
