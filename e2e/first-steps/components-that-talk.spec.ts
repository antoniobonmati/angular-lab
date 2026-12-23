import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('components-that-talk', 'Components that talk', [
  { slug: 'give-a-child-some-data', title: 'Give a child some data', answer: 1 },
  {
    slug: 'tell-the-parent-something-happened',
    title: 'Tell the parent something happened',
    answer: 1,
  },
  { slug: 'split-a-page-that-grew-too-big', title: 'Split a page that grew too big', answer: 2 },
]);

async function run(page: Page, slug: string, answer: number) {
  await page.goto(`/learn/components-that-talk/${slug}`, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: String(answer) }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toBeVisible();
}

test('only the bound card follows the parent’s new value', async ({ page }) => {
  await run(page, 'give-a-child-some-data', 1);

  await page.getByRole('button', { name: 'Rename the dog' }).press('Enter');

  await expect(page.locator('app-pet-card')).toHaveText([
    'This is Bella.',
    'This is dog.',
    'This is a secret.',
  ]);
});

test('the split page keeps its count and buttons together', async ({ page }) => {
  await run(page, 'split-a-page-that-grew-too-big', 2);

  await page.getByRole('button', { name: 'Bought Milk' }).press('Enter');

  await expect(page.locator('app-shopping-total p')).toHaveText('To buy: 1');
  await expect(page.locator('app-shopping-list button')).toHaveText(['Bought Eggs']);
});
