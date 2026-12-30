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

  it('the last seen id ignores the repeat; an older event arriving late still gets through', () => {
    let lastSeen = '';
    let counted = 0;
    const hear = (lastEventId: string) => {
      if (lastEventId === lastSeen) return;
      lastSeen = lastEventId;
      counted++;
    };

    hear('4');
    hear('4');
    expect(counted).toBe(1);

    hear('3');
    expect(counted).toBe(2);
  });
});
