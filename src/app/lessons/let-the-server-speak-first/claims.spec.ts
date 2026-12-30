/// <reference types="node" />
// What the lesson says about EventSource and resource({stream}), checked against the installed
// version and a browser-shaped connection.
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { InDepth } from './in-depth';
import { LastPaid } from './last-paid';

const settled = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Let the server speak first: in depth', () => {
  afterEach(() => void vi.unstubAllGlobals());

  it('shows the resource sample exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(InDepth);
    await fixture.whenStable();
    const shown = [...(fixture.nativeElement as HTMLElement).querySelectorAll('code')].map((code) =>
      code.textContent?.trim(),
    );
    const file = readFileSync('src/app/lessons/let-the-server-speak-first/last-paid.ts', 'utf8');

    expect(shown).toContain(
      file
        .split(/^import[\s\S]*?from '[^']+';\n/m)
        .at(-1)!
        .trim(),
    );
  });

  it('the resource sample follows the events, and closes the line with its component', async () => {
    const server = new DemoEventServer();
    const addresses: string[] = [];
    vi.stubGlobal('EventSource', function fake(url: string) {
      addresses.push(url);
      return server.connect(url);
    });
    const fixture = TestBed.createComponent(LastPaid);
    const text = () => (fixture.nativeElement as HTMLElement).textContent?.trim();
    await settled(10);
    await fixture.whenStable();
    expect(addresses).toEqual(['http://localhost:4300/orders/stream']);
    expect(text()).toBe('Last paid order: none yet');

    for (const order of [1, 2]) {
      server.send(`event: order-paid\ndata: {"order":${order}}\n\n`);
      await settled(10);
      await fixture.whenStable();
      expect(text()).toBe(`Last paid order: ${order}`);
    }
    expect(server.open()).toBe(1);

    fixture.destroy();

    expect(server.open()).toBe(0);
    server.close();
  });

  it('a named event reaches only the listeners of its name', async () => {
    const server = new DemoEventServer();
    const source = server.connect();
    const heard: string[] = [];
    source.onmessage = (event) => heard.push(`message ${event.data}`);
    source.addEventListener('order-paid', (event) => heard.push(`paid ${event.data}`));
    await settled();
    server.send('event: order-paid\ndata: 1\n\n');
    server.send('data: plain\n\n');
    await settled();

    expect(heard).toEqual(['paid 1', 'message plain']);
    server.close();
  });

  it('the connection reconnects by itself after a drop, and sends the last id', async () => {
    const ids: string[] = [];
    const server = new DemoEventServer(({ lastEventId }) => {
      ids.push(lastEventId);
    });
    const source = server.connect();
    await settled();
    server.send('id: 9\ndata: x\n\n');
    await settled();

    server.drop();
    await settled(1200);

    expect(source.readyState).toBe(1); // OPEN again
    expect(ids).toEqual(['', '9']);
    server.close();
  });

  it('the demo connection is one way, like the real EventSource', () => {
    // The browser's EventSource has no send() either: the HTML standard defines none.
    const server = new DemoEventServer();
    const source = server.connect() as unknown as Record<string, unknown>;

    expect(source['send']).toBeUndefined();
    server.close();
  });
});
