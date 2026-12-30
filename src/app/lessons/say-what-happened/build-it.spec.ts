/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { SayWhatHappened } from './say-what-happened';
import { CheckoutPage } from './paid-orders';

describe('Say what happened: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SayWhatHappened);
    fixture.componentRef.setInput('slug', 'say-what-happened');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/say-what-happened/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('paid-orders.ts', '@Service({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('Subject<number>');
  });

  it('publishes the paid event once, and two parts react without being named', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    vi.stubGlobal('EventSource', function (url: string) {
      return server.connect(url);
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CheckoutPage);
    await vi.advanceTimersByTimeAsync(0); // the connection opens
    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(0); // the parts draw

    const read = () =>
      [...fixture.nativeElement.querySelectorAll('p')].map((p) => p.textContent?.trim());
    expect(read()).toEqual(['Status: Paid', 'Paid orders: 1']);
    // The sender, the connection's listener, opened the one connection of the page.
    expect(server.requests()).toBe(1);
  });
});
