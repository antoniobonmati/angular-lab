import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './checks';

/** A link of the demo's own menu. */
const link = (page: Page, name: string) =>
  page.locator('[data-demo] nav').getByRole('link', { name });
const demoPage = (page: Page) => page.locator('[data-demo] [data-page]');
const verdict = (page: Page) => page.locator('.why[aria-live="polite"]');

async function run(page: Page, answer: string) {
  await page.getByRole('radio', { name: answer }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
}

checkLessons('routing', [
  {
    slug: 'share-a-store',
    title: 'Share a store across child routes',
    answer: '1',
    async after(page: Page) {
      await link(page, 'Books').press('Enter');
      await page.getByRole('button', { name: 'Add a book' }).press('Enter');
      await link(page, 'Cart').press('Enter');
      await expect(demoPage(page)).toContainText('2 in this cart');
    },
  },
  {
    slug: 'same-component-new-parameter',
    title: 'Same component, new parameter',
    answer: '1',
    async after(page: Page) {
      const note = page.getByRole('textbox', { name: 'Note on this book' });
      await note.fill('loved it');
      await link(page, 'Book 1').press('Enter');
      await expect(page.locator('[data-read="input"]')).toHaveText('1');
      await expect(note).toHaveValue('loved it');
    },
  },
  {
    slug: 'lazy-routes',
    title: 'Load a route only when needed',
    answer: '1',
    async after(page: Page) {
      await link(page, 'Settings').press('Enter');
      await expect(page.locator('[data-loads] li')).toHaveText(['Reports', 'Settings']);
    },
  },
  {
    slug: 'guard-a-visit',
    title: 'Stop or redirect a visit',
    answer: '1',
    async after(page: Page) {
      await page.getByRole('button', { name: 'Sign in and open Admin' }).press('Enter');
      await expect(demoPage(page)).toContainText('only for the signed in');
    },
  },
  {
    slug: 'animate-between-pages',
    title: 'Animate between pages',
    answer: '3',
    async after(page: Page) {
      await expect(verdict(page)).toContainText('You prefer reduced motion');
      await link(page, 'Photo 1').press('Enter');
      await expect(demoPage(page)).toContainText('Photo 1');
    },
  },
]);

test('the code of a lazy page is downloaded only when its page is first opened', async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/learn/routing/lazy-routes', { waitUntil: 'networkidle' });
  const onArrival = scripts.length;

  await run(page, '1');
  await expect(verdict(page)).toContainText('Right: 1.');
  expect(scripts.length).toBeGreaterThan(onArrival);

  // Settings has not been asked for yet: opening it downloads one more file, once.
  const beforeSettings = scripts.length;
  await link(page, 'Settings').click();
  await expect(demoPage(page)).toContainText('another file');
  expect(scripts.length).toBe(beforeSettings + 1);
  await link(page, 'Home').click();
  await link(page, 'Settings').click();
  await expect(demoPage(page)).toContainText('another file');
  expect(scripts.length).toBe(beforeSettings + 1);
});

test('view transitions play in a browser that has them, with motion allowed', async ({ page }) => {
  await page.goto('/learn/routing/animate-between-pages', { waitUntil: 'networkidle' });

  await run(page, '3');

  await expect(verdict(page)).toContainText('Right: 3.');
  await expect(verdict(page)).not.toContainText('reduced motion');
});

test('the gallery works, and says so, in a browser without view transitions', async ({ page }) => {
  await page.addInitScript(() => {
    delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition;
  });
  await page.goto('/learn/routing/animate-between-pages', { waitUntil: 'networkidle' });

  await run(page, '3');

  await expect(verdict(page)).toContainText('Your browser has no View Transitions');
  await expect(demoPage(page)).toContainText('About');
});
