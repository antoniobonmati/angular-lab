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

// "send() throws while connecting only", and the close codes a page may pass.
test('the browser loses a message sent on a closing socket, without a word', async ({ page }) => {
  await page.goto('/');

  const seen = await page.evaluate(
    () =>
      new Promise<string[]>((resolve) => {
        const seen: string[] = [];
        const threw = (work: () => void) => {
          try {
            work();
            return 'nothing';
          } catch (error) {
            return (error as DOMException).name;
          }
        };
        // Nothing has to listen: the socket is closed before it could open.
        const socket = new WebSocket('ws://127.0.0.1:9');
        seen.push(`close(1001): ${threw(() => socket.close(1001))}`);
        socket.close();
        seen.push(`closing ${socket.readyState}: ${threw(() => socket.send('lost'))}`);
        socket.onclose = () => {
          seen.push(`closed ${socket.readyState}: ${threw(() => socket.send('lost'))}`);
          resolve(seen);
        };
      }),
  );

  expect(seen).toEqual([
    'close(1001): InvalidAccessError',
    'closing 2: nothing',
    'closed 3: nothing',
  ]);
});

// "The browser sends Origin, and cookies when their rules allow it": real handshakes.
test("the browser's WebSocket sends its Origin, and a cookie of the same site only", async ({
  page,
  context,
}) => {
  const headers: Record<string, unknown>[] = [];
  const server = createHttpServer();
  server.on('upgrade', (request, socket) => {
    headers.push(request.headers);
    socket.destroy();
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as { port: number };
  try {
    // The page is on localhost: 127.0.0.1 is another site, and its cookie is not sent along.
    for (const host of ['localhost', '127.0.0.1']) {
      await context.addCookies([{ name: 'session', value: host, url: `http://${host}:${port}` }]);
    }
    await page.goto('/');
    for (const [index, host] of ['localhost', '127.0.0.1'].entries()) {
      await page.evaluate((url) => void new WebSocket(url), `ws://${host}:${port}`);
      await expect.poll(() => headers.length).toBe(index + 1);
    }

    const origin = new URL(page.url()).origin;
    expect(headers.map((sent) => [sent['origin'], sent['cookie']])).toEqual([
      [origin, 'session=localhost'],
      [origin, undefined],
    ]);
  } finally {
    server.close();
  }
});

// "The browser tries again, unless the server refuses."
test("the browser's EventSource gives up when the server refuses", async ({ page }) => {
  let requests = 0;
  await page.route('**/refused', (route) => {
    requests++;
    void route.fulfill({ status: 500 });
  });
  await page.goto('/');

  const state = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const source = new EventSource('/refused');
        // Longer than the few seconds the browser waits before it would try again.
        setTimeout(() => resolve(source.readyState), 4500);
      }),
  );

  expect([state, requests]).toEqual([2, 1]);
});

// "A cookie goes to your own origin by itself, and to another origin only with withCredentials."
test("the browser's EventSource sends a cookie to another origin only when asked", async ({
  page,
  context,
}) => {
  const cookies = new Map<string, string | undefined>();
  const server = createHttpServer((request, response) => {
    cookies.set(request.url!, request.headers.cookie);
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Access-Control-Allow-Origin': request.headers.origin ?? '',
      'Access-Control-Allow-Credentials': 'true',
    });
    response.write('data: hello\n\n');
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  // Another port is another origin.
  const address = `http://localhost:${(server.address() as { port: number }).port}`;
  try {
    await context.addCookies([{ name: 'session', value: 'abc', url: address }]);
    await page.goto('/');
    await page.evaluate((address) => {
      new EventSource(`${address}/plain`);
      new EventSource(`${address}/asked`, { withCredentials: true });
    }, address);
    await expect.poll(() => cookies.size).toBe(2);

    expect([cookies.get('/plain'), cookies.get('/asked')]).toEqual([undefined, 'session=abc']);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
