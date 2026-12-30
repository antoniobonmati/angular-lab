import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'node:net';
import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './checks';

const demo = (page: Page) => page.locator('.demo');

checkLessons('live-data', [
  {
    slug: 'ask-every-few-seconds',
    title: 'Ask again every few seconds',
    answer: '3',
    async after(page: Page) {
      await expect(demo(page).locator('.total')).toHaveText('7 asks, 3 brought a change.');
    },
  },
  {
    slug: 'let-the-server-speak-first',
    title: 'Let the server speak first',
    answer: '5',
    async after(page: Page) {
      await expect(demo(page).locator('.total')).toHaveText('6 asks, 5 brought an update.');
    },
  },
  {
    slug: 'a-conversation-both-ways',
    title: 'A conversation both ways',
    answer: '0',
    async after(page: Page) {
      await expect(demo(page).locator('.total')).toHaveText('0 connections after the first one.');
    },
  },
  {
    slug: 'polling-sse-or-websocket',
    title: 'Polling, SSE or WebSocket?',
    answer: '6',
    async after(page: Page) {
      await expect(demo(page).locator('.total')).toHaveText([
        '6 requests, 3 brought a change',
        '1 request, 3 changes on it',
        '1 connection, 4 messages: 1 sent, 3 got',
      ]);
    },
  },
]);

/** Predicts, runs, and waits for the verdict. */
async function answer(page: Page, slug: string, guess: string, right: string, change = false) {
  await page.goto(`/learn/live-data/${slug}`, { waitUntil: 'networkidle' });
  if (change) await page.locator('.switch input').check();
  await page.getByRole('radio', { name: guess }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why[aria-live="polite"]')).toContainText(`Right: ${right}.`);
}

// What only a real browser can show: the switched answers, measured again.
test('each switch changes the answer in a real browser', async ({ page }) => {
  await answer(page, 'ask-every-few-seconds', '2', '2', true);
  await expect(demo(page).locator('li')).toHaveCount(3);
  await answer(page, 'let-the-server-speak-first', '1', '1', true);
  await expect(demo(page).locator('.requests')).toHaveText('1 request, 5 updates');
  await answer(page, 'a-conversation-both-ways', '2', '2', true);
  await expect(demo(page).locator('.total')).toHaveText('2 connections after the first one.');
  await answer(page, 'polling-sse-or-websocket', '1', '1', true);
  await expect(demo(page).locator('.total')).toHaveText([
    '6 requests, 3 brought a change',
    '1 request, 3 changes on it',
    '1 connection, 4 messages: 1 sent, 3 got',
  ]);
});

// A real EventSource reconnects by itself, and says what it saw last.
test("the browser's own EventSource reconnects with Last-Event-ID", async ({ page }) => {
  const headers: Record<string, string>[] = [];
  const server = createHttpServer((request, response) => {
    headers.push(request.headers);
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    });
    response.write('retry: 100\nid: 7\ndata: hello\n\n');
    setTimeout(() => response.end(), 50);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;
  try {
    await page.goto('/');
    await page.evaluate((port: number) => {
      const source = new EventSource(`http://127.0.0.1:${port}/orders`);
      source.onmessage = () => undefined;
    }, port);
    await expect.poll(() => headers.length, { timeout: 5000 }).toBeGreaterThanOrEqual(2);

    // Two connections: the second one carries the id of the event the page saw last.
    expect(headers[1]['last-event-id']).toBe('7');
  } finally {
    server.close();
  }
});

// A real WebSocket does not connect again by itself, and reports 1006 on a failed line.
test("the browser's own WebSocket never reconnects by itself", async ({ page }) => {
  const port = await new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });
  await page.goto('/');

  const events = await page.evaluate(
    (port: number) =>
      new Promise<string[]>((resolve) => {
        const seen: string[] = [];
        const socket = new WebSocket(`ws://127.0.0.1:${port}`);
        socket.onopen = () => seen.push('open');
        socket.onerror = () => seen.push('error');
        socket.onclose = ({ code, wasClean }) => {
          seen.push(`close ${code} ${wasClean}`);
          setTimeout(() => resolve(seen), 1500);
        };
        try {
          socket.send('early');
        } catch (error) {
          seen.push(`send threw ${(error as DOMException).name}`);
        }
        setTimeout(() => resolve(seen), 3000);
      }),
    port,
  );

  // One send that threw, one failure, and no second connection.
  expect(events.slice(0, 3)).toEqual(['send threw InvalidStateError', 'error', 'close 1006 false']);
  expect(events.length).toBe(3);
});
