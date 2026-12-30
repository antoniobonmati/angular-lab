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
  private opened = false;

  /**
   * Sends to the server. Like the real WebSocket, it throws while connecting only: once the line
   * is closing or closed, the message is lost without a word.
   */
  send(text: string): void {
    if (this.readyState === DemoSocket.CONNECTING) {
      throw new DOMException('The socket is still connecting.', 'InvalidStateError');
    }
    if (this.readyState === DemoSocket.OPEN) this.fromPage?.(text);
  }

  /** Closes the line from the page. The close event comes on a later turn. */
  close(): void {
    if (this.readyState >= DemoSocket.CLOSING) return;
    const connecting = this.readyState === DemoSocket.CONNECTING;
    this.readyState = DemoSocket.CLOSING;
    this.pageClosed?.();
    setTimeout(() =>
      this.shut(connecting ? { code: 1006, wasClean: false } : { code: 1005, wasClean: true }),
    );
  }

  // The server calls the members below.

  /** The server accepted the connection. It opens on its own turn, like a round trip. */
  accept(fromPage: (text: string) => void, pageClosed: () => void): void {
    this.fromPage = fromPage;
    this.pageClosed = pageClosed;
    setTimeout(() => {
      if (this.readyState !== DemoSocket.CONNECTING) return;
      this.readyState = DemoSocket.OPEN;
      this.opened = true;
      this.onopen?.();
    });
  }

  /** A message from the server. It arrives on a later turn, as from a network. */
  receive(text: string): void {
    setTimeout(() => {
      if (this.readyState === DemoSocket.OPEN) this.onmessage?.({ data: text });
    });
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
    // As in Chromium, only a connection that never opened fires "error".
    if (!this.opened) this.onerror?.();
    this.onclose?.(close);
  }
}

const nothing = () => undefined;

/** One small server, for a demo: it takes connections, sends, and drops. */
export class DemoWebSocketServer {
  private readonly connections = new Set<DemoServerConnection>();
  private readonly sockets = new Set<DemoSocket>();

  constructor(
    /** What the server does with a message from a page. */
    private readonly onMessage: (connection: DemoServerConnection, data: string) => void = nothing,
  ) {}

  /** What `new WebSocket(url)` does on the page. */
  connect(): DemoSocket {
    const socket = new DemoSocket();
    const connection: DemoServerConnection = {
      send: (text) => {
        if (socket.readyState === DemoSocket.OPEN) socket.receive(text);
      },
      drop: () => {
        if (this.connections.delete(connection)) socket.fail();
      },
      close: (code = 1000) => {
        if (this.connections.delete(connection)) socket.closedByServer(code);
      },
    };
    this.connections.add(connection);
    this.sockets.add(socket);
    socket.accept(
      (text) => this.onMessage(connection, text),
      () => this.connections.delete(connection),
    );
    return socket;
  }

  /** Sends to every open connection. */
  broadcast(text: string): void {
    for (const connection of this.connections) connection.send(text);
  }

  /** Ends every connection the hard way. */
  dropAll(): void {
    for (const connection of [...this.connections]) connection.drop();
  }

  /** The server goes away: every socket it still has is closed. */
  close(): void {
    this.connections.clear();
    for (const socket of this.sockets) socket.closedByServer(1001);
    this.sockets.clear();
  }
}
