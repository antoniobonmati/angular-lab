/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Orders } from './orders';
import { WhatAnEventLooksLike } from './what-an-event-looks-like';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('What an event looks like: the build-it solution', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(WhatAnEventLooksLike);
    fixture.componentRef.setInput('slug', 'what-an-event-looks-like');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const text = readFileSync('src/app/lessons/what-an-event-looks-like/orders.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component(')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('addEventListener');
  });

  it('shows a line for every event, with its order and what happened', async () => {
    const server = new DemoEventServer();
    vi.stubGlobal(
      'EventSource',
      class {
        constructor(url: string) {
          return server.connect(url) as unknown as EventSource;
        }
      },
    );
    const fixture = TestBed.createComponent(Orders);
    await tick();
    const text = () => fixture.nativeElement.textContent?.replace(/\s+/g, ' ').trim();

    server.send('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    await tick();
    expect(text()).toContain('Order 1 placed');

    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await tick();
    expect(text()).toContain('Order 1 paid');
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
    const fixture = TestBed.createComponent(Orders);
    await tick();

    server.send('data: nonsense\n\n');
    await tick();

    expect(fixture.nativeElement.textContent?.trim()).toBe('');
    server.close();
  });
});
