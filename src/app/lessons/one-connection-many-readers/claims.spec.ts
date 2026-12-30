// What the lesson says about sharing a stream, checked against the installed RxJS.
import { Observable, Subject, share, shareReplay } from 'rxjs';
import { DemoEventServer } from '../../demo-api/demo-event-source';

describe('One connection, many readers: in depth', () => {
  it('two subscriptions to one cold stream open it twice', () => {
    let opened = 0;
    const source = new Observable<void>(() => {
      // The connection stays open until the reader leaves.
      opened++;
    });

    source.subscribe();
    source.subscribe();

    expect(opened).toBe(2);
  });

  it('share() reaches every reader through one connection, and a late reader only hears what comes after', () => {
    const events = new Subject<string>();
    const shared = events.pipe(share());
    const early: string[] = [];
    shared.subscribe((event) => early.push(event));

    events.next('order 1 paid');

    const late: string[] = [];
    shared.subscribe((event) => late.push(event));
    events.next('order 2 paid');

    expect([early, late]).toEqual([['order 1 paid', 'order 2 paid'], ['order 2 paid']]);
  });

  it('share() closes the connection when the last reader leaves, and opens it again for the next', () => {
    const events = new Subject<string>();
    const shared = events.pipe(share());
    const subscription = shared.subscribe();

    expect(events.observers.length).toBe(1);
    subscription.unsubscribe();
    expect(events.observers.length).toBe(0);

    shared.subscribe();
    expect(events.observers.length).toBe(1);
  });

  it('shareReplay({ bufferSize: 1, refCount: true }) gives a late reader the last value', () => {
    const events = new Subject<string>();
    const shared = events.pipe(shareReplay({ bufferSize: 1, refCount: true }));
    const first: string[] = [];
    const subscription = shared.subscribe((event) => first.push(event));

    events.next('order 1 paid');
    const late: string[] = [];
    shared.subscribe((event) => late.push(event));
    events.next('order 2 paid');

    expect([first, late]).toEqual([
      ['order 1 paid', 'order 2 paid'],
      ['order 1 paid', 'order 2 paid'],
    ]);
    subscription.unsubscribe();
  });

  it('shareReplay with refCount closes the connection with the last reader, and drops the buffer', () => {
    const events = new Subject<string>();
    const shared = events.pipe(shareReplay({ bufferSize: 1, refCount: true }));
    const subscription = shared.subscribe();
    events.next('order 1 paid');

    subscription.unsubscribe();
    expect(events.observers.length).toBe(0);

    // The next reader opens the connection again, and the old buffer is gone.
    const next: string[] = [];
    shared.subscribe((event) => next.push(event));
    expect(next).toEqual([]);
  });

  it('share() on an Observable that opens an EventSource: one connection, closed with the last reader', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    const connection = new Observable<MessageEvent<string>>((subscriber) => {
      const source = server.connect('/orders/stream');
      source.addEventListener('order-paid', (event) => subscriber.next(event));
      return () => source.close();
    });
    const events = connection.pipe(share());

    const readers = [events.subscribe(), events.subscribe()];
    await vi.advanceTimersByTimeAsync(0);
    expect([server.requests(), server.open()]).toEqual([1, 1]);
    readers[0].unsubscribe();
    expect(server.open()).toBe(1);
    readers[1].unsubscribe();
    expect(server.open()).toBe(0);

    events.subscribe();
    await vi.advanceTimersByTimeAsync(0);
    expect([server.requests(), server.open()]).toEqual([2, 1]);
    server.close();
    vi.useRealTimers();
  });

  it('shareReplay without refCount keeps the connection after the last reader leaves', () => {
    const events = new Subject<string>();
    const shared = events.pipe(shareReplay({ bufferSize: 1, refCount: false }));

    shared.subscribe().unsubscribe();

    expect(events.observers.length).toBe(1);
  });
});
