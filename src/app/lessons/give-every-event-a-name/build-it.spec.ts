/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { GiveEveryEventAName } from './give-every-event-a-name';
import { TypedOrders } from './typed-orders';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Give every event a name: the build-it solution', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(GiveEveryEventAName);
    fixture.componentRef.setInput('slug', 'give-every-event-a-name');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const text = readFileSync('src/app/lessons/give-every-event-a-name/typed-orders.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('type OrderEvent')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('switch (event.type)');
  });

  it('shows one line per event, from the branch of its name', async () => {
    const server = new DemoEventServer();
    vi.stubGlobal(
      'EventSource',
      class {
        constructor(url: string) {
          return server.connect(url) as unknown as EventSource;
        }
      },
    );
    const fixture = TestBed.createComponent(TypedOrders);
    await tick();
    const text = () => fixture.nativeElement.textContent?.replace(/\s+/g, ' ').trim();

    server.send('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    await tick();
    expect(text()).toContain('Order 1 placed');

    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await tick();
    expect(text()).toContain('Order 1 paid');

    server.send('id: 3\nevent: order-shipped\ndata: {"order":2}\n\n');
    await tick();
    expect(text()).toContain('Order 2 shipped');
    server.close();
  });

  it('leaves out data that is not about an order', async () => {
    const server = new DemoEventServer();
    vi.stubGlobal(
      'EventSource',
      class {
        constructor(url: string) {
          return server.connect(url) as unknown as EventSource;
        }
      },
    );
    const fixture = TestBed.createComponent(TypedOrders);
    await tick();

    server.send('event: order-paid\ndata: nonsense\n\n');
    await tick();

    expect(fixture.nativeElement.textContent?.trim()).toBe('');
    server.close();
  });
});
