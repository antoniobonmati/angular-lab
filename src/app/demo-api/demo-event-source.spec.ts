import { DemoEventServer, EventStreamReader } from './demo-event-source';

describe('EventStreamReader', () => {
  const read = (...chunks: string[]) => {
    const reader = new EventStreamReader(1000);
    return { reader, events: chunks.flatMap((chunk) => reader.read(chunk)) };
  };

  it('sends an event at its blank line, not before', () => {
    expect(read('data: one\n').events).toEqual([]);
    expect(read('data: one\n\n').events).toEqual([
      { type: 'message', data: 'one', lastEventId: '' },
    ]);
  });

  it('joins several data lines, and takes off one space only', () => {
    expect(read('data:one\ndata:  two\n\n').events[0].data).toBe('one\n two');
  });

  it('reads the name and the id, and keeps the id for the next events', () => {
    const { reader, events } = read('event: paid\nid: 7\ndata: a\n\ndata: b\n\n');

    expect(events).toEqual([
      { type: 'paid', data: 'a', lastEventId: '7' },
      { type: 'message', data: 'b', lastEventId: '7' },
    ]);
    expect(reader.lastEventId).toBe('7');
  });

  it('ignores comments, unknown fields and events without data', () => {
    expect(read(': still here\n\nevent: paid\n\nwho: me\ndata: a\n\n').events).toEqual([
      { type: 'message', data: 'a', lastEventId: '' },
    ]);
  });

  it('takes retry only as digits', () => {
    expect(read('retry: 250\n').reader.retry).toBe(250);
    expect(read('retry: soon\n').reader.retry).toBe(1000);
  });

  it('puts together an event cut in two', () => {
    expect(read('da', 'ta: o', 'ne\n', '\n').events[0].data).toBe('one');
  });
});

describe('DemoEventServer', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const listen = (source: EventSource) => {
    const heard: string[] = [];
    source.onopen = () => heard.push(`open ${source.readyState}`);
    source.onmessage = ({ data }) => heard.push(data);
    source.onerror = () => heard.push(`error ${source.readyState}`);
    return heard;
  };

  it('opens after the listeners are there, then delivers', () => {
    const server = new DemoEventServer(({ send }) => send('data: hello\n\n'));
    const source = server.connect('/api/orders');
    const heard = listen(source);
    expect([source.url, source.readyState, heard]).toEqual(['/api/orders', 0, []]);

    vi.advanceTimersByTime(0);
    server.send('data: again\n\n');

    expect(heard).toEqual(['open 1', 'hello', 'again']);
    expect([server.requests(), server.open()]).toEqual([1, 1]);
  });

  it('gives a named event only to its own listeners', () => {
    const server = new DemoEventServer();
    const source = server.connect();
    const heard = listen(source);
    source.addEventListener('paid', (event) => heard.push(`paid ${event.data}`));
    vi.advanceTimersByTime(0);

    server.send('event: paid\ndata: 1\n\n');

    expect(heard).toEqual(['open 1', 'paid 1']);
  });

  it('connects again after a drop, with the last id and after the wait it was told', () => {
    const ids: string[] = [];
    const server = new DemoEventServer(({ lastEventId }) => void ids.push(lastEventId));
    const heard = listen(server.connect());
    vi.advanceTimersByTime(0);
    server.send('retry: 300\nid: 4\ndata: a\n\ndata: never finished\n');

    server.drop();
    server.send('data: lost\n\n');
    expect(server.open()).toBe(0);
    vi.advanceTimersByTime(299);
    expect(server.requests()).toBe(1);
    vi.advanceTimersByTime(1);
    server.send('\n');

    expect(ids).toEqual(['', '4']);
    expect(heard).toEqual(['open 1', 'a', 'error 0', 'open 1']);
    expect(server.open()).toBe(1);
  });

  it('gives up for good when the server refuses', () => {
    const server = new DemoEventServer(() => false);
    const heard = listen(server.connect());

    vi.advanceTimersByTime(60_000);

    expect(heard).toEqual(['error 2']);
    expect([server.requests(), server.open()]).toEqual([1, 0]);
  });

  it('has no open connection after dropping one while it accepts it', () => {
    const server = new DemoEventServer(({ drop }) => drop());
    const heard = listen(server.connect());

    vi.advanceTimersByTime(0);

    expect([server.requests(), server.open()]).toEqual([1, 0]);
    expect(heard).toEqual(['error 0']);
    server.close();
  });

  it('delivers nothing after close(), even in the middle of a chunk', () => {
    const server = new DemoEventServer();
    const source = server.connect();
    const heard: string[] = [];
    source.onmessage = ({ data }) => {
      heard.push(data);
      source.close();
    };
    vi.advanceTimersByTime(0);

    server.send('data: 1\n\ndata: 2\n\n');
    server.send('data: 3\n\n');
    vi.advanceTimersByTime(60_000);

    expect(heard).toEqual(['1']);
    expect([source.readyState, server.requests(), server.open()]).toEqual([2, 1, 0]);
  });

  it('close() on the server stops every page', () => {
    const server = new DemoEventServer();
    const pages = [server.connect(), server.connect()];
    vi.advanceTimersByTime(0);
    expect(server.open()).toBe(2);

    server.close();
    vi.advanceTimersByTime(60_000);

    expect(pages.map((page) => page.readyState)).toEqual([2, 2]);
    expect([server.requests(), server.open()]).toEqual([2, 0]);
  });
});
