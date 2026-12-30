// What the lesson says about EventSource ids, checked against the installed demo event source.
// e2e/deep-knowledge/demo-event-source.spec.ts holds it against the browser's own EventSource.
import { DemoEventServer } from '../../demo-api/demo-event-source';

describe('The same event twice: in depth', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('the stream keeps the id, and every event carries the last one it saw', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    const seen: string[] = [];
    const source = server.connect('/orders/stream');
    source.addEventListener('order-paid', (event) => {
      const { lastEventId } = event as MessageEvent<string>;
      seen.push(lastEventId);
    });
    await vi.advanceTimersByTimeAsync(0); // the connection opens

    server.send('id: 4\nevent: order-paid\ndata: {"order":1}\n\n');
    server.send('event: order-paid\ndata: {"order":2}\n\n');
    server.send('id: 6\nevent: order-paid\ndata: {"order":3}\n\n');

    expect(seen).toEqual(['4', '4', '6']);
  });

  it('an event that sets can arrive twice; one that adds cannot', () => {
    let status = 'waiting';
    const setStatus = (value: string) => (status = value);
    let counted = 0;
    const addOne = () => (counted = counted + 1);

    setStatus('paid');
    setStatus('paid');
    expect(status).toBe('paid');

    addOne();
    addOne();
    expect(counted).toBe(2);
  });

  it('a repeated "paid" after "shipped" sets the order back', () => {
    let status = 'placed';
    for (const next of ['paid', 'shipped', 'paid']) status = next;

    expect(status).toBe('paid');
  });

  it('the highest id ignores old events, and loses a new one that arrives out of order', () => {
    let highest = 0;
    let counted = 0;
    const hear = (id: number) => {
      if (id <= highest) return;
      highest = id;
      counted++;
    };

    for (const id of [2, 5, 2, 5]) hear(id);
    expect(counted).toBe(2);
    hear(4); // never counted, but below the highest
    expect(counted).toBe(2);
  });

  it('a new EventSource sends no last id; the same one does when it connects again', async () => {
    vi.useFakeTimers();
    const sent: string[] = [];
    const server = new DemoEventServer(({ lastEventId, send }) => {
      sent.push(lastEventId);
      send('id: 4\ndata: a\n\n');
    });
    server.connect('/orders/stream');
    await vi.advanceTimersByTimeAsync(0);
    server.drop();
    await vi.advanceTimersByTimeAsync(1000);
    server.close();

    server.connect('/orders/stream'); // what a reload does
    await vi.advanceTimersByTimeAsync(0);
    server.close();

    expect(sent).toEqual(['', '4', '']);
  });
});
