// What the lesson says about closing, checked against the demo server. The e2e test in
// e2e/deep-knowledge/demo-event-source.spec.ts holds that server against the browser's own
// EventSource, so these checks hold for the real one too. The six-connection limit is checked in
// the installed Chromium, not here.
import { Component, DestroyRef, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DemoEventServer } from '../../demo-api/demo-event-source';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const withDemoServer = async (work: (server: DemoEventServer) => Promise<void>) => {
  const server = new DemoEventServer();
  vi.stubGlobal(
    'EventSource',
    class {
      constructor(url: string) {
        return server.connect(url) as unknown as EventSource;
      }
    },
  );
  try {
    await work(server);
  } finally {
    server.close();
    vi.unstubAllGlobals();
  }
};

describe('Close what you open: in depth', () => {
  it('destroying the component does not close the connection', async () => {
    await withDemoServer(async (server) => {
      @Component({
        selector: 'app-leaky',
        template: '',
      })
      class Leaky {
        constructor() {
          new EventSource('/orders/stream'); // nobody keeps it, nobody closes it
        }
      }
      const fixture = TestBed.createComponent(Leaky);
      await tick();
      expect(server.open()).toBe(1);

      fixture.destroy();
      await tick();

      // The leak: the component is gone, the connection is not.
      expect(server.open()).toBe(1);
    });
  });

  it('DestroyRef does close it', async () => {
    await withDemoServer(async (server) => {
      @Component({
        selector: 'app-tidy',
        template: '',
      })
      class Tidy {
        constructor() {
          const source = new EventSource('/orders/stream');
          inject(DestroyRef).onDestroy(() => source.close());
        }
      }
      const fixture = TestBed.createComponent(Tidy);
      await tick();
      expect(server.open()).toBe(1);

      fixture.destroy();
      await tick();

      expect(server.open()).toBe(0);
    });
  });

  it('close() fires no event, and no event arrives after it', async () => {
    const server = new DemoEventServer();
    const source = server.connect('/orders/stream');
    const heard: string[] = [];
    source.onopen = () => heard.push('open');
    source.onmessage = () => heard.push('message');
    source.onerror = () => heard.push('error');
    await tick();
    expect(heard).toEqual(['open']);

    source.close();
    server.send('data: too late\n\n');
    server.drop();
    await tick();

    expect(heard).toEqual(['open']);
    expect(source.readyState).toBe(source.CLOSED);
  });

  it('a closed source never connects again', async () => {
    const server = new DemoEventServer();
    const source = server.connect('/orders/stream');
    await tick();

    source.close();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect([source.readyState, server.requests(), server.open()]).toEqual([2, 1, 0]);
  });
});
