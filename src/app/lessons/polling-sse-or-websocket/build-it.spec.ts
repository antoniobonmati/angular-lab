/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PollingSseOrWebsocket } from './polling-sse-or-websocket';
import { Board, POLL_LIVE, SSE_LIVE, WS_LIVE } from './live';

describe('Polling, SSE or WebSocket: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PollingSseOrWebsocket);
    fixture.componentRef.setInput('slug', 'polling-sse-or-websocket');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the solution without its import lines.
    const source = readFileSync('src/app/lessons/polling-sse-or-websocket/live.ts', 'utf8');
    const from = source.indexOf('export interface');
    expect(shown).toEqual([source.slice(from).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('new InjectionToken');
  });

  it('one component, three ways: the polling way', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([])),
        provideHttpClientTesting(),
        POLL_LIVE,
        Board,
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Board);
    fixture.detectChanges();
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve)); // the first ask goes out

    http.expectOne('http://localhost:4300').flush({ events: 4, open: 1 });
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('4 events so far.');
    http.verify();
  });

  it('one component, three ways: the SSE way', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    vi.stubGlobal('EventSource', function fake(url: string) {
      return server.connect(url) as unknown as EventSource;
    });
    TestBed.configureTestingModule({ providers: [SSE_LIVE, Board] });
    const fixture = TestBed.createComponent(Board);
    fixture.detectChanges();
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(0);

    server.send('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('2 events so far.');
    fixture.destroy();
    server.close();
  });

  it('one component, three ways: the WebSocket way', async () => {
    TestBed.configureTestingModule({ providers: [WS_LIVE, Board] });
    const fixture = TestBed.createComponent(Board);
    fixture.detectChanges();
    TestBed.tick();
    // The socket opens against a closed port and hears nothing; the board still stands.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('0 events so far.');
  }, 5000);
});
