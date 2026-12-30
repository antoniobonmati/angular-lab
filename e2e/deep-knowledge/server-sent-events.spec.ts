import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './checks';

const demo = (page: Page) => page.locator('.demo');

checkLessons('server-sent-events', [
  {
    slug: 'what-an-event-looks-like',
    title: 'What an event looks like',
    answer: '1',
    async after(page: Page) {
      await expect(demo(page).locator('li')).toHaveText(['{"order":1}']);
    },
  },
  {
    slug: 'give-every-event-a-name',
    title: 'Give every event a name',
    answer: '1',
    async after(page: Page) {
      await expect(demo(page).locator('li')).toHaveText(['message: {"order":1}']);
    },
  },
  {
    slug: 'close-what-you-open',
    title: 'Close what you open',
    answer: '3',
    async after(page: Page) {
      await expect(demo(page).locator('.open')).toHaveText('Connections open: 3');
      await expect(demo(page).locator('li')).toHaveCount(6);
    },
  },
  {
    slug: 'come-back-without-losing-events',
    title: 'Come back without losing events',
    answer: '2',
    async after(page: Page) {
      await expect(demo(page).locator('li')).toHaveText([
        'connected',
        'order 1 arrived',
        'order 2 arrived',
        'the line went down',
        'order 3 happened, while the line was down',
        'order 4 happened, while the line was down',
        'connected again',
      ]);
    },
  },
]);

// What only a real browser can show: the demos run in it, and the switches change their answers.
test('each switch changes the answer in a real browser', async ({ page }) => {
  const answer = async (slug: string, guess: string, right: string) => {
    await page.goto(`/learn/server-sent-events/${slug}`, { waitUntil: 'networkidle' });
    await page.locator('.switch input').check();
    await page.getByRole('radio', { name: guess }).check();
    await page.getByRole('button', { name: 'Run it' }).click();
    await expect(page.locator('.why[aria-live="polite"]')).toContainText(`Right: ${right}.`);
  };

  await answer('what-an-event-looks-like', '2', '2');
  await expect(demo(page).locator('li')).toHaveText(['{"order":1}', '{"order":2}']);
  await answer('give-every-event-a-name', '3', '3');
  await expect(demo(page).locator('li')).toHaveText([
    'message: {"order":1}',
    'order-paid: {"order":2}',
    'order-shipped: {"order":3}',
  ]);
  await answer('close-what-you-open', '0', '0');
  await expect(demo(page).locator('.open')).toHaveText('Connections open: 0');
  await answer('come-back-without-losing-events', '0', '0');
  await expect(demo(page).locator('li')).toContainText(['order 3 arrived', 'order 4 arrived']);
});
