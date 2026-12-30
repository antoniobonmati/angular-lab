// What the lesson says about the wire format, checked against the same parser the demo server
// uses. e2e/deep-knowledge/demo-event-source.spec.ts holds that parser against the browser's own
// EventSource, so these checks hold for the real one too.
import { DemoEventServer, EventStreamReader } from '../../demo-api/demo-event-source';

describe('What an event looks like: in depth', () => {
  const read = (...chunks: string[]) => {
    const reader = new EventStreamReader(1000);
    return { reader, events: chunks.flatMap((chunk) => reader.read(chunk)) };
  };

  it('ends an event at its blank line, and only there', () => {
    expect(read('data: 1\n').events).toEqual([]);
    expect(read('data: 1\n\n').events.map(({ data }) => data)).toEqual(['1']);
  });

  it('throws away an event the connection ended before its blank line', () => {
    const reader = new EventStreamReader(1000);
    expect(reader.read('data: lost\n')).toEqual([]);

    reader.reset();
    expect(reader.read('data: kept\n\n').map(({ data }) => data)).toEqual(['kept']);
  });

  it('ignores a comment, and an event without data', () => {
    expect(read(': still here\n\n', 'event: paid\n\n').events).toEqual([]);
  });

  it('joins several data lines with a newline, and takes one space off after the colon', () => {
    expect(read('data:one\ndata:  two\n\n').events[0].data).toBe('one\n two');
  });

  it('keeps the id for the events that follow, until an empty id forgets it', () => {
    const { events } = read('id: 4\ndata: a\n\n', 'data: b\n\n', 'id\ndata: c\n\n');
    expect(events.map(({ lastEventId }) => lastEventId)).toEqual(['4', '4', '']);
  });

  it('takes retry only as digits', () => {
    expect(read('retry: 250\n').reader.retry).toBe(250);
    expect(read('retry: soon\n').reader.retry).toBe(1000);
  });

  it('the page hears events, never the wire text', async () => {
    const server = new DemoEventServer();
    const source = server.connect('/orders/stream');
    const heard: MessageEvent<string>[] = [];
    source.addEventListener('order-paid', (event) => heard.push(event as MessageEvent<string>));
    await new Promise((resolve) => setTimeout(resolve, 0));
    server.send('id: 1\nevent: order-paid\ndata: {"order":1}\n\n');

    expect(heard.map(({ type, data }) => ({ type, data }))).toEqual([
      { type: 'order-paid', data: '{"order":1}' },
    ]);
    expect(heard[0].lastEventId).toBe('1');
    server.close();
  });
});
