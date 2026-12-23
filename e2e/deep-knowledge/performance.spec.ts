import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './checks';

const demo = (page: Page) => page.locator('.demo');

checkLessons('performance', [
  {
    slug: 'find-what-is-slow-first',
    title: 'Find what is slow first',
    answer: '1',
    async after(page: Page) {
      await expect(page.locator('[data-function="sortBooks"]')).toContainText('did not run');
      await expect(page.locator('[data-function="priceLabel"]')).toContainText('for 200 books');
      await page.getByRole('button', { name: 'Select the next book' }).press('Enter');
      await expect(demo(page).locator('.selected')).toHaveText('Selected: Book 003');
    },
  },
  {
    slug: 'load-when-seen',
    title: 'Load it when it is seen',
    answer: '3',
    async after(page: Page) {
      await expect(demo(page).locator('.report')).toHaveCount(3);
    },
  },
  {
    slug: 'show-images-without-slowing-the-page',
    title: 'Show images without slowing the page',
    answer: '4',
    async after(page: Page) {
      await expect(demo(page).locator('img[loading="lazy"]')).toHaveCount(4);
      await expectLoaded(page);
    },
  },
  {
    slug: 'html-before-javascript',
    title: 'HTML before JavaScript',
    answer: '2',
    async after(page: Page) {
      await expect(page.locator('[data-found].in')).toHaveCount(2);
    },
  },
  {
    slug: 'the-page-is-html-then-it-wakes-up',
    title: 'The page is HTML, then it wakes up',
    answer: '3',
    async after(page: Page) {
      await expect(page.locator('[data-stage]').last()).toContainText('was pressed: yes');
      await demo(page).getByRole('button', { name: 'Press me' }).press('Enter');
      await expect(demo(page).locator('output')).toHaveText('4');
    },
  },
  {
    slug: 'wake-only-what-changed',
    title: 'Wake only what changed',
    answer: '0',
    async after(page: Page) {
      await expect(page.locator('.awake')).toHaveText('Cards awake: none');
      await demo(page).getByRole('button', { name: 'Choose Tea' }).press('Enter');
      await expect(page.locator('.awake')).toHaveText('Cards awake: Tea');
      await expect(demo(page).locator('.price')).toHaveText(['4', '3', '3']);
      await expect(demo(page).locator('.chosen')).toHaveText(['1', '0', '0']);
    },
  },
  {
    slug: 'renders-without-zones',
    title: 'Renders without zones',
    answer: '2',
    async after(page: Page) {
      await expect(demo(page).locator('output')).toHaveText([
        'On its way',
        'On its way',
        'Delivered',
        'Delivered',
      ]);
      await expect(page.locator('[data-card].stale')).toHaveCount(2);
    },
  },
]);

/** Every image of the demo has arrived and has a size: a broken one would have none. */
async function expectLoaded(page: Page) {
  for (const image of await demo(page).locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBeGreaterThan(0);
  }
}

/** The JavaScript files the page asks for from now on. */
function scripts(page: Page): string[] {
  const asked: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.js')) asked.push(request.url());
  });
  return asked;
}

// Only a real browser has a layout, a viewport and a network.
test('@defer downloads a report only when its placeholder is seen', async ({ page }) => {
  await page.goto('/learn/performance/load-when-seen', { waitUntil: 'networkidle' });
  const asked = scripts(page);
  await page.locator('.switch input').check();
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();

  const verdict = page.locator('.why[aria-live="polite"]');
  await expect(verdict).toContainText('Right: 1.');
  await expect(verdict).toContainText('New JavaScript files fetched by this run: 1,');
  await expect(demo(page).locator('.report')).toHaveCount(1);
  expect(asked).toHaveLength(1);

  const box = page.getByRole('region', { name: 'Demo: three reports' });
  await box.evaluate((element) => (element.scrollTop = 220));
  await expect(demo(page).locator('.report')).toHaveCount(2);
  await box.evaluate((element) => (element.scrollTop = element.scrollHeight));
  await expect(demo(page).locator('.report')).toHaveCount(3);
  expect(asked).toHaveLength(3);
});

// The attributes are what the browser acts on; only it can also say the files are there.
test('priority makes the banner eager and first, and every image arrives', async ({ page }) => {
  await page.goto('/learn/performance/show-images-without-slowing-the-page', {
    waitUntil: 'networkidle',
  });
  await page.locator('.switch input').check();
  await page.getByRole('radio', { name: '3' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why[aria-live="polite"]')).toContainText('Right: 3.');

  const banner = demo(page).locator('img').first();
  await expect(banner).toHaveAttribute('loading', 'eager');
  await expect(banner).toHaveAttribute('fetchpriority', 'high');
  await expectLoaded(page);
});

const linesOnScreen = (page: Page) => page.locator('[data-part]');

// The real prerendered file, as a browser without JavaScript shows it, and then with it.
test('the prerendered page has two of the four texts, and the browser adds the others', async ({
  browser,
  page,
}) => {
  const url = '/learn/performance/html-before-javascript';
  const still = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await still.goto(url);
  await expect(linesOnScreen(still)).toHaveText([
    'Tea is ready',
    'Nothing yet',
    '…',
    'Text of the hydrate block',
  ]);
  await still.context().close();

  await page.goto(url);
  await expect(linesOnScreen(page)).toHaveText([
    'Tea is ready',
    'Added by the browser',
    'Text of the plain block',
    'Text of the hydrate block',
  ]);
});

// A real browser runs the server's scripts, so this is the event replay a visitor would meet.
test('presses made before the app starts are replayed, or lost without event replay', async ({
  page,
}) => {
  await page.goto('/learn/performance/the-page-is-html-then-it-wakes-up', {
    waitUntil: 'networkidle',
  });
  const verdict = page.locator('.why[aria-live="polite"]');
  const run = async (guess: string) => {
    await page.getByRole('radio', { name: guess }).check();
    await page.getByRole('button', { name: 'Run it' }).click();
    await expect(verdict).toContainText(`Right: ${guess}.`);
  };
  await run('3');
  await run('3');

  await page.locator('.switch input').check();
  await run('0');
  await demo(page).getByRole('button', { name: 'Press me' }).click();
  await expect(demo(page).locator('output')).toHaveText('1');
});

// Incremental hydration in a real browser: the card's code travels only when it is pressed.
test('pressing one sleeping card fetches its code and wakes that card alone', async ({ page }) => {
  await page.goto('/learn/performance/wake-only-what-changed', { waitUntil: 'networkidle' });
  const asked = scripts(page);
  await page.locator('.switch input').check();
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();

  await expect(page.locator('.why[aria-live="polite"]')).toContainText('Right: 1.');
  await expect(page.locator('.awake')).toHaveText('Cards awake: Coffee');
  await expect(demo(page).locator('.chosen')).toHaveText(['0', '1', '0']);
  expect(asked).toHaveLength(1);
});
