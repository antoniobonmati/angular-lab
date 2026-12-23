import { expect, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('first-data', 'Your first data', [
  { slug: 'load-a-list', title: 'Load a list', answer: 0 },
  { slug: 'loading-empty-and-failed', title: 'Loading, empty and failed', answer: 2 },
  {
    slug: 'load-again-when-something-changes',
    title: 'Load again when something changes',
    answer: 1,
  },
]);

test('each state of the list has its own words, by keyboard', async ({ page }) => {
  await page.goto('/learn/first-data/loading-empty-and-failed', { waitUntil: 'networkidle' });
  await page.getByRole('checkbox', { name: 'Handle loading and failure' }).press('Space');
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 1.');
  const status = page.locator('app-books-with-states [role="status"]');
  const books = page.locator('app-books-with-states li');

  await page.getByRole('button', { name: 'Ask for none' }).press('Enter');
  await expect(status).toHaveText('No books yet.');
  await page.getByRole('button', { name: 'Make it fail' }).press('Enter');
  await expect(status).toHaveText('Could not load the books.');
  await expect(books).toHaveCount(0);

  const again = page.getByRole('button', { name: 'Load again' });
  await again.press('Enter');
  await expect(status).toHaveText('Loading…');
  // The button stays, so the keyboard is not lost.
  await expect(again).toBeFocused();
  await expect(status).toHaveText('Could not load the books.');

  await page.getByRole('button', { name: 'Ask for books' }).press('Enter');
  await expect(books).toHaveCount(4);
});

test('the list loads again when the author changes', async ({ page }) => {
  await page.goto('/learn/first-data/load-again-when-something-changes', {
    waitUntil: 'networkidle',
  });
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 1.');

  await page.getByRole('button', { name: 'All books' }).press('Enter');

  await expect(page.locator('app-books-by-author li')).toHaveCount(4);
});
