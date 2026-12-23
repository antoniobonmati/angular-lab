import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './checks';

const demo = (page: Page) => page.locator('.demo');
const lines = (page: Page) => page.locator('.demo li .text');

checkLessons('async-data', [
  {
    slug: 'which-response-wins',
    title: 'Which response wins the race?',
    answer: '1',
    async after(page: Page) {
      await expect(demo(page).locator('.shown')).toHaveText('Frankenstein');
      await page.getByRole('button', { name: /Dracula/ }).press('Enter');
      await expect(demo(page).locator('.shown')).toHaveText('Dracula');
    },
  },
  {
    slug: 'event-loop-what-runs-first',
    title: 'The event loop: what runs first?',
    answer: '4',
    async after(page: Page) {
      await expect(lines(page)).toHaveText(['script', 'promise', 'timer A', 'after A', 'timer B']);
    },
  },
  {
    slug: 'what-await-really-does',
    title: 'What does await really do?',
    answer: '4',
    async after(page: Page) {
      await expect(lines(page)).toHaveText([
        'before',
        'save starts',
        'after',
        'after await',
        'then',
      ]);
    },
  },
  {
    slug: 'one-long-task-freezes',
    title: 'Why does one slow task freeze the page?',
    answer: '0',
    async after(page: Page) {
      await expect(demo(page).locator('li')).toHaveCount(3);
      await expect(demo(page).locator('.seen')).toContainText('during the work: no');
    },
  },
  {
    slug: 'what-every-request-carries',
    title: 'What every request carries',
    answer: '2',
    async after(page: Page) {
      await expect(demo(page).locator('li')).toHaveCount(3);
    },
  },
  {
    slug: 'failures-in-one-place',
    title: 'Handle every failure in one place',
    answer: '5',
    async after(page: Page) {
      await expect(demo(page).locator('li')).toHaveCount(3);
    },
  },
  {
    slug: 'streams-into-signals',
    title: 'Streams into signals',
    answer: '1',
    async after(page: Page) {
      await expect(demo(page).locator('dd')).toHaveText(['1, 2, 3', '3', '3']);
    },
  },
]);

/** Predicts, runs, and waits for the verdict. */
async function answer(page: Page, slug: string, guess: string, right: string, change = false) {
  await page.goto(`/learn/async-data/${slug}`, { waitUntil: 'networkidle' });
  if (change) await page.locator('.switch input').check();
  await page.getByRole('radio', { name: guess }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why[aria-live="polite"]')).toContainText(`Right: ${right}.`);
}

// What only a real browser can show: the order, the frames and the cancelled requests.
test('each switch changes the answer in a real browser', async ({ page }) => {
  await answer(page, 'which-response-wins', '3', '3', true);
  await expect(demo(page).locator('.shown')).toHaveText('Emma');
  await answer(page, 'event-loop-what-runs-first', '5', '5', true);
  await answer(page, 'what-await-really-does', '5', '5', true);
  await answer(page, 'one-long-task-freezes', '3', '3', true);
  await expect(demo(page).locator('.seen')).toContainText('during the work: yes');
  await answer(page, 'what-every-request-carries', '0', '0', true);
  await answer(page, 'failures-in-one-place', '9', '9', true);
  await answer(page, 'streams-into-signals', '3', '3', true);
});
