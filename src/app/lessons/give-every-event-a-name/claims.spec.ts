// What the lesson says about named events, checked against the demo server. The e2e test in
// e2e/deep-knowledge/demo-event-source.spec.ts holds that server against the browser's own
// EventSource, so these checks hold for the real one too.
import { DemoEventServer } from '../../demo-api/demo-event-source';

describe('Give every event a name: in depth', () => {
  const listen = async (attach: (source: EventSource) => void) => {
    const server = new DemoEventServer();
    const source = server.connect('/orders/stream');
    const heard: { type: string; data: string }[] = [];
    attach(source);
    await new Promise((resolve) => setTimeout(resolve, 0));
    return {
      server,
      send: (text: string) => server.send(text),
      heard: () => heard,
      close: () => server.close(),
      note: (event: MessageEvent<string>) => heard.push({ type: event.type, data: event.data }),
    };
  };

  it('every event without a name is a message; onmessage hears exactly those', async () => {
    const demo = await listen((source) => {
      source.onmessage = (event) => demo.note(event as MessageEvent<string>);
    });
    demo.send('data: 1\n\n');
    demo.send('event: order-paid\ndata: 2\n\n');

    expect(demo.heard()).toEqual([{ type: 'message', data: '1' }]);
    demo.close();
  });

  it('a named event goes to addEventListener for that name, with the name as its type', async () => {
    const demo = await listen((source) => {
      source.addEventListener('order-paid', (event) => demo.note(event as MessageEvent<string>));
    });
    demo.send('event: order-paid\ndata: 2\n\n');

    expect(demo.heard()).toEqual([{ type: 'order-paid', data: '2' }]);
    demo.close();
  });

  it('a name nobody listens to is silent: no listener hears it, and nothing breaks', async () => {
    const demo = await listen((source) => {
      source.onmessage = (event) => demo.note(event as MessageEvent<string>);
    });
    demo.send('event: order-shipped\ndata: 3\n\n');
    demo.send('data: 4\n\n');

    expect(demo.heard()).toEqual([{ type: 'message', data: '4' }]);
    demo.close();
  });

  it('a new name does not break an old page: its own events still arrive', async () => {
    const demo = await listen((source) => {
      source.onmessage = (event) => demo.note(event as MessageEvent<string>);
    });
    demo.send('data: 1\n\n');
    demo.send('event: order-refunded\ndata: 2\n\n');
    demo.send('data: 3\n\n');

    expect(demo.heard().map(({ data }) => data)).toEqual(['1', '3']);
    demo.close();
  });

  it('onmessage also hears an event that is named message', async () => {
    const demo = await listen((source) => {
      source.onmessage = (event) => demo.note(event as MessageEvent<string>);
    });
    demo.send('event: message\ndata: 5\n\n');

    expect(demo.heard()).toEqual([{ type: 'message', data: '5' }]);
    demo.close();
  });
});
