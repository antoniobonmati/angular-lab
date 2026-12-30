// The lessons about live data use a demo connection. This holds it against the browser's own
// EventSource: the same text must give the same events.
import { expect, test } from '@playwright/test';
import { EventStreamReader } from '../../src/app/demo-api/demo-event-source';

const streams = {
  'plain, several data lines, one space taken off': 'data: a\n\ndata:b\ndata:  c\n\ndata\n\n',
  'names, ids, comments and unknown fields':
    ': hi\n\nid: 1\nevent: paid\ndata: a\n\ndata: b\n\nwho: me\nid: 2\n\nevent: paid\n\ndata: c\n\n',
  'an empty id forgets the last one': 'id: 1\ndata: a\n\nid\ndata: b\n\n',
  'an event without its blank line': 'data: a\n\ndata: lost\n',
};

for (const [name, text] of Object.entries(streams)) {
  test(`reads as the browser does: ${name}`, async ({ page }) => {
    await page.route('**/stream', (route) =>
      route.fulfill({ contentType: 'text/event-stream', body: text }),
    );
    await page.goto('/');

    const heard = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const events: unknown[] = [];
          const source = new EventSource('/stream');
          const note = ({ type, data, lastEventId }: MessageEvent) =>
            events.push({ type, data, lastEventId });
          source.addEventListener('message', note);
          source.addEventListener('paid', note);
          source.onerror = () => {
            source.close();
            resolve(events);
          };
        }),
    );

    expect(new EventStreamReader(1000).read(text)).toEqual(heard);
  });
}
