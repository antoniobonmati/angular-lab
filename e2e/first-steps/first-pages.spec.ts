import { expect, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('first-pages', 'Your first pages', [
  { slug: 'two-pages-no-reload', title: 'Two pages, no reload', answer: 1 },
  { slug: 'link-or-button', title: 'Link or button?', answer: 1 },
  { slug: 'read-an-id-from-the-url', title: 'Read an id from the URL', answer: 21 },
  { slug: 'a-page-for-wrong-addresses', title: 'A page for wrong addresses', answer: 1 },
]);

test('the demo pages change by keyboard, and the visitor’s address does not', async ({ page }) => {
  const url = '/learn/first-pages/two-pages-no-reload';
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 1.');

  const box = page.getByLabel('Box in App');
  await box.fill('eggs');
  const demo = page.getByRole('navigation', { name: 'Demo pages' });
  await demo.getByRole('link', { name: 'About' }).press('Enter');

  await expect(page.locator('app-about')).toBeVisible();
  await expect(page.locator('code.address')).toHaveText('/about');
  await expect(box).toHaveValue('eggs');
  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(url);
});

test('the link opens the books in a new tab, the button cannot', async ({ page, context }) => {
  await page.goto('/learn/first-pages/link-or-button', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 1.');

  const tab = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Books link' }).click({ modifiers: ['ControlOrMeta'] });
  expect(new URL((await tab).url()).pathname).toBe('/learn/first-pages/link-or-button');
  // The demo itself stayed on its start page.
  await expect(page.locator('app-home')).toBeVisible();

  await page.getByRole('button', { name: 'Books button' }).press('Enter');
  await expect(page.locator('app-books')).toBeVisible();
});

test('the demo has its own Back button', async ({ page }) => {
  await page.goto('/learn/first-pages/read-an-id-from-the-url', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '21' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 21.');

  await page.getByRole('button', { name: 'Back, in the demo' }).press('Enter');

  await expect(page.getByRole('link', { name: 'Book 2' })).toBeVisible();
});
