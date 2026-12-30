// What the lesson says about reconnecting, checked against the demo server. The e2e test in
// e2e/deep-knowledge/demo-event-source.spec.ts holds that server against the browser's own
// EventSource, so these checks hold for the real one too. The timing and the Last-Event-ID header
// are checked in the installed Chromium, not here.
import { DemoEventServer } from '../../demo-api/demo-event-source';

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

  it('a refused connection fires error with readyState CLOSED, and never tries again', async () => {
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
});
