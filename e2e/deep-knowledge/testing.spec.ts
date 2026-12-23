import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './checks';

const clocks = (page: Page) => page.locator('.demo [data-clock]');
const checks = (page: Page) => page.locator('.demo ul[aria-label="The two checks"] li');

checkLessons('testing', [
  {
    slug: 'replace-one-provider',
    title: 'Replace one provider at the right level',
    answer: '1',
    async after(page: Page) {
      await expect(clocks(page)).toHaveText([
        'Header: the fake clock',
        'Page: the real clock',
        'Card: the real clock',
      ]);
    },
  },
  {
    slug: 'test-a-route',
    title: 'Test a route with its guards',
    answer: '1',
    async after(page: Page) {
      await expect(checks(page)).toHaveText([
        'The guard alone answers /sign-in: passes',
        'A visit to /admin ends on /sign-in: fails, it ends on /admin',
      ]);
    },
  },
]);

test('each switch changes what the demo of a testing lesson does', async ({ page }) => {
  const run = async (slug: string, guess: string) => {
    await page.goto(`/learn/testing/${slug}`, { waitUntil: 'networkidle' });
    await page.locator('.switch input').check();
    await page.getByRole('radio', { name: guess }).check();
    await page.getByRole('button', { name: 'Run it' }).click();
    await expect(page.locator('.why[aria-live="polite"]')).toContainText(`Right: ${guess}.`);
  };

  await run('replace-one-provider', '3');
  await expect(clocks(page)).toHaveText([
    'Header: the fake clock',
    'Page: the fake clock',
    'Card: the fake clock',
  ]);
  await run('test-a-route', '2');
});
