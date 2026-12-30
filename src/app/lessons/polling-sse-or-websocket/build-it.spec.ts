/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { DemoSocket, DemoWebSocketServer } from '../a-conversation-both-ways/demo-websocket';
import { Board } from './board';
import { POLL_LIVE, SSE_LIVE, WS_LIVE } from './live';
import { appConfig } from './live.config';
import { PollingSseOrWebsocket } from './polling-sse-or-websocket';

/** A file from its first declaration: all of it but the imports. */
const declarations = (file: string) =>
  readFileSync(`src/app/lessons/polling-sse-or-websocket/${file}`, 'utf8')
    .split(/^import[\s\S]*?from '[^']+';\n/m)
    .at(-1)!
    .trim();

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

function board(...providers: (Provider | EnvironmentProviders)[]) {
  TestBed.configureTestingModule({ providers });
  const fixture = TestBed.createComponent(Board);
  const text = () => (fixture.nativeElement as HTMLElement).textContent?.trim();
  return { fixture, text };
}

describe('Polling, SSE or WebSocket: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows each whole solution file, as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PollingSseOrWebsocket);
    fixture.componentRef.setInput('slug', 'polling-sse-or-websocket');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );

    expect(shown).toEqual(['live.ts', 'board.ts', 'live.config.ts'].map(declarations));
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('new InjectionToken');
  });

  it('asking: waits for a slow answer, goes on after a failed one, and stops', async () => {
    vi.useFakeTimers();
    const page = board(provideHttpClient(), provideHttpClientTesting(), POLL_LIVE);
    const http = TestBed.inject(HttpTestingController);
    const asks = () => http.match('http://localhost:4300');
    await wait(10);
    const [slow] = asks();

    await wait(5000);
    expect([slow.cancelled, asks().length]).toEqual([false, 0]);
    slow.flush({ events: 4, open: 0 });
    await wait(10);
    expect(page.text()).toBe('4 events so far.');

    await wait(1000);
    const [failed] = asks();
    failed.flush('', { status: 500, statusText: 'Down' });
    await wait(10);
    expect(page.text()).toBe('4 events so far.');
    await wait(1000);
    asks()[0].flush({ events: 6, open: 0 });
    await wait(10);
    expect(page.text()).toBe('6 events so far.');

    page.fixture.destroy();
    await wait(5000);
    expect(asks()).toEqual([]);
  });

  it('works with the providers of app.config.ts alone, as in a new project', async () => {
    const fetch = vi.fn((...request: unknown[]) => {
      void request;
      return Promise.resolve(new Response('{"events":3,"open":0}'));
    });
    vi.stubGlobal('fetch', fetch);
    const page = board(...appConfig.providers);

    await vi.waitFor(() => expect(page.text()).toBe('3 events so far.'));

    expect(String(fetch.mock.calls[0][0])).toBe('http://localhost:4300');
    page.fixture.destroy();
  });

  it('listening: shows the server count from the event id, and leaves nothing open', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    const addresses: string[] = [];
    vi.stubGlobal('EventSource', function fake(url: string) {
      addresses.push(url);
      return server.connect(url);
    });
    const page = board(SSE_LIVE);
    await wait(10);
    expect(addresses).toEqual(['http://localhost:4300/orders/stream']);

    server.send('id: 7\nevent: order-paid\ndata: {"order":3}\n\n');
    await wait(10);
    expect(page.text()).toBe('7 events so far.');
    server.send('id: 9\nevent: order-shipped\ndata: {"order":3}\n\n');
    await wait(10);
    expect(page.text()).toBe('9 events so far.');

    page.fixture.destroy();
    expect(server.open()).toBe(0);
    server.close();
  });

  it('talking: shows the number it is told, ignores other text, and closes the socket', async () => {
    vi.useFakeTimers();
    const server = new DemoWebSocketServer();
    let socket: DemoSocket | undefined;
    let address = '';
    vi.stubGlobal('WebSocket', function fake(url: string) {
      address = url;
      return (socket = server.connect());
    });
    const page = board(WS_LIVE);
    await wait(10);
    expect(address).toBe('ws://localhost:4301');

    server.broadcast('{"events": 7}');
    await wait(10);
    expect(page.text()).toBe('7 events so far.');

    for (const other of ['hello', 'null', '{"events": "many"}', '{"total": 2}']) {
      server.broadcast(other);
      await wait(10);
      expect(page.text()).toBe('7 events so far.');
    }

    page.fixture.destroy();
    await wait(10);
    expect(socket!.readyState).toBe(DemoSocket.CLOSED);
  });
});
