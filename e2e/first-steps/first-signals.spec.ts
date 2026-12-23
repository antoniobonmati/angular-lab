import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('first-signals', 'First signals', [
  { slug: 'a-value-angular-can-watch', title: 'A value Angular can watch', answer: 0 },
  { slug: 'a-value-made-from-other-values', title: 'A value made from other values', answer: 10 },
  {
    slug: 'why-changing-the-array-did-nothing',
    title: 'Why changing the array did nothing',
    answer: 2,
  },
]);

async function run(page: Page, slug: string, answer: number) {
  await page.goto(`/learn/first-signals/${slug}`, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: String(answer), exact: true }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toBeVisible();
}

test('a press makes the screen catch up with the plain field', async ({ page }) => {
  await run(page, 'a-value-angular-can-watch', 0);
  await expect(page.locator('app-plain-count p')).toHaveText('Plain field: 0');
  await expect(page.locator('app-signal-count p')).toHaveText('Signal: 3');

  await page.getByRole('button', { name: 'Add one to the field' }).press('Enter');

  await expect(page.locator('app-plain-count p')).toHaveText('Plain field: 4');
});

test('a new array brings the pushed pear to the screen', async ({ page }) => {
  await run(page, 'why-changing-the-array-did-nothing', 2);
  const fruits = page.locator('app-basket li');
  await expect(fruits).toHaveText(['Apple', 'Banana']);

  await page.getByRole('button', { name: 'Add a plum' }).press('Enter');

  await expect(fruits).toHaveText(['Apple', 'Banana', 'Pear', 'Plum']);
});
