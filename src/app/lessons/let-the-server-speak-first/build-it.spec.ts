/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { LetTheServerSpeakFirst } from './let-the-server-speak-first';
import { OrdersLive } from './live-orders';

const read = (file: string) =>
  readFileSync(`src/app/lessons/let-the-server-speak-first/${file}`, 'utf8');

/** A file from its first declaration: all of it but the imports. */
const declarations = (file: string) =>
  read(file)
    .split(/^import[\s\S]*?from '[^']+';\n/m)
    .at(-1)!
    .trim();

describe('Let the server speak first: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  async function lesson() {
    const fixture = TestBed.createComponent(LetTheServerSpeakFirst);
    fixture.componentRef.setInput('slug', 'let-the-server-speak-first');
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows server.mjs whole in the task, and the whole solution file', async () => {
    const host = await lesson();
    const shown = (part: string) =>
      [...host.querySelectorAll(`app-build-it ${part} code`)].map((code) =>
        code.textContent?.trim(),
      );

    expect(shown('.task pre')).toEqual([read('server.mjs').trim()]);
    expect(shown('.solution pre')).toEqual([declarations('live-orders.ts')]);
    expect(host.querySelector('app-build-it .solution mark')?.textContent).toContain(
      'new EventSource',
    );
  });

  it('says that a page hears what comes next, not the first order', async () => {
    const host = await lesson();

    expect(host.querySelector('app-build-it .done')?.textContent?.replace(/\s+/g, ' ')).toContain(
      'your first line is whatever happens next',
    );
  });

  it('hears the practice server, reconnects after a drop, and leaves nothing open', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    const addresses: string[] = [];
    vi.stubGlobal('EventSource', function fake(url: string) {
      addresses.push(url);
      return server.connect(url);
    });
    const fixture = TestBed.createComponent(OrdersLive);
    const host: HTMLElement = fixture.nativeElement;
    const lines = () => [...host.querySelectorAll('li')].map((li) => li.textContent?.trim());
    await vi.advanceTimersByTimeAsync(10);
    expect(addresses).toEqual(['http://localhost:4300/orders/stream']);

    server.send('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(10);
    expect(lines()).toEqual(['order-placed: order 1', 'order-paid: order 1']);

    server.drop();
    await vi.advanceTimersByTimeAsync(1200);
    expect([server.requests(), server.open()]).toEqual([2, 1]);

    server.send('id: 3\nevent: order-shipped\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(10);
    expect(lines().at(-1)).toBe('order-shipped: order 1');

    fixture.destroy();
    expect(server.open()).toBe(0);
    await vi.advanceTimersByTimeAsync(5000);
    expect([server.requests(), server.open()]).toEqual([2, 0]);
    server.close();
  });
});
