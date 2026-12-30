// What the lesson says about reconnecting, checked against the demo server. The server's likeness
// to the browser is checked separately: reconnecting, its timing and the Last-Event-ID header were
// checked in the installed Chromium against server.mjs.
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { ComeBackWithoutLosingEvents } from './come-back-without-losing-events';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Come back without losing events: in depth', () => {
  it('a dropped connection fires error with readyState CONNECTING, and connects again by itself', async () => {
    const server = new DemoEventServer(undefined, 300);
    const source = server.connect('/orders/stream');
    const heard: string[] = [];
    source.onopen = () => heard.push(`open ${source.readyState}`);
    source.onerror = () => heard.push(`error ${source.readyState}`);
    source.onmessage = ({ data }) => heard.push(data);
    await tick();
    expect(heard).toEqual(['open 1']);

    server.drop();
    expect(heard).toEqual(['open 1', 'error 0']);
    await new Promise((resolve) => setTimeout(resolve, 350));

    expect(heard).toEqual(['open 1', 'error 0', 'open 1']);
    expect(server.requests()).toBe(2);
    server.close();
  });

  it('the new connection carries the last id it saw', async () => {
    const ids: string[] = [];
    const server = new DemoEventServer(({ lastEventId }) => void ids.push(lastEventId), 300);
    server.connect('/orders/stream');
    await tick();
    server.send('id: 7\ndata: one\n\n');

    server.drop();
    await new Promise((resolve) => setTimeout(resolve, 350));

    expect(ids).toEqual(['', '7']);
    server.close();
  });

  it('the retry field says how long to wait before connecting again', async () => {
    const server = new DemoEventServer(undefined, 1000);
    server.connect('/orders/stream');
    await tick();
    server.send('retry: 250\ndata: one\n\n');

    server.drop();
    await new Promise((resolve) => setTimeout(resolve, 260));

    // Connected again before the second it would have waited without the field.
    expect(server.requests()).toBe(2);
    server.close();
  });

  it('an error status fires error with readyState CLOSED, and it never tries again', async () => {
    const server = new DemoEventServer(() => false);
    const source = server.connect('/orders/stream');
    const heard: string[] = [];
    source.onopen = () => heard.push(`open ${source.readyState}`);
    source.onerror = () => heard.push(`error ${source.readyState}`);
    await tick();
    expect(heard).toEqual(['error 2']);

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect([heard, source.readyState, server.requests()]).toEqual([['error 2'], 2, 1]);
  });

  it('the label code on the page says Disconnected once the source gives up', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ComeBackWithoutLosingEvents);
    fixture.componentRef.setInput('slug', 'come-back-without-losing-events');
    await fixture.whenStable();
    const samples = [...fixture.nativeElement.querySelectorAll('app-code-sample code')]
      .map((code: Element) => code.textContent ?? '')
      .filter((code) => code.includes('source.onopen'));
    expect(samples).toHaveLength(2); // the code behind it, and in depth

    for (const sample of samples) {
      let requests = 0;
      // Accepts once, then answers with an error status.
      const server = new DemoEventServer(() => ++requests === 1, 20);
      const source = server.connect('/orders/stream');
      const status = signal('');
      new Function('source', 'status', sample)(source, status);
      await tick();

      server.drop();
      expect([source.readyState, status()]).toEqual([0, 'Reconnecting']);
      await new Promise((resolve) => setTimeout(resolve, 60));

      expect([source.readyState, status()]).toEqual([2, 'Disconnected']);
      server.close();
    }
  });
});
