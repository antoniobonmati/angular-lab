/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { ComeBackWithoutLosingEvents } from './come-back-without-losing-events';
import { ReconnectLog } from './reconnect-log';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/** The practice server, in the page: it keeps its events and replays what a page missed. */
const practiceServer = () => {
  const history: string[] = [];
  const server = new DemoEventServer((connection) => {
    const last = Number(connection.lastEventId || '0');
    for (const text of history.slice(last)) connection.send(text);
  }, 300);
  return {
    server,
    /** Sends an event, and keeps it, as server.mjs does. */
    happen: (text: string) => {
      history.push(text);
      server.send(text);
    },
  };
};

const withDemoServer = (server: DemoEventServer) =>
  vi.stubGlobal(
    'EventSource',
    class {
      constructor(url: string) {
        return server.connect(url) as unknown as EventSource;
      }
    },
  );

describe('Come back without losing events: the build-it solution', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ComeBackWithoutLosingEvents);
    fixture.componentRef.setInput('slug', 'come-back-without-losing-events');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const text = readFileSync(
      'src/app/lessons/come-back-without-losing-events/reconnect-log.ts',
      'utf8',
    );
    expect(shown).toEqual([text.slice(text.indexOf('@Component(')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('lastEventId');
  });

  it('shows every event with its id, and none goes missing after a drop', async () => {
    const server = practiceServer();
    withDemoServer(server.server);
    const fixture = TestBed.createComponent(ReconnectLog);
    await tick();
    const text = () => fixture.nativeElement.textContent?.replace(/\s+/g, ' ').trim();

    server.happen('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    server.happen('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await tick();
    expect(text()).toContain('Event 1: order 1 placed');
    expect(text()).toContain('Event 2: order 1 paid');

    // The line goes down, and two events happen while it is down.
    server.server.drop();
    await tick();
    server.happen('id: 3\nevent: order-shipped\ndata: {"order":1}\n\n');
    server.happen('id: 4\nevent: order-placed\ndata: {"order":2}\n\n');
    await new Promise((resolve) => setTimeout(resolve, 400));

    // The page has connected again, and the replayed events are in the list.
    expect(text()).toContain('Event 3: order 1 shipped');
    expect(text()).toContain('Event 4: order 2 placed');
    server.server.close();
  });
});
