import { expect, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('first-service', 'Your first service', [
  { slug: 'move-the-data-into-a-service', title: 'Move the data into a service', answer: 2 },
  { slug: 'two-components-one-service', title: 'Two components, one service', answer: 2 },
]);

test('with the list in a service the guest is still there', async ({ page }) => {
  await page.goto('/learn/first-service/move-the-data-into-a-service', {
    waitUntil: 'networkidle',
  });
  await page.getByRole('checkbox', { name: 'Keep the list in a service' }).press('Space');
  await page.getByRole('radio', { name: '3' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();

  await expect(page.locator('.why h2')).toHaveText('Right: 3.');
  const guests = page.locator('app-guests-from-service li');
  await expect(guests).toHaveText(['Ana', 'Ben', 'Guest 3']);

  await page.getByRole('button', { name: 'Close the list' }).press('Enter');
  await expect(guests).toHaveCount(0);
  await page.getByRole('button', { name: 'Open the list' }).press('Enter');
  await expect(guests).toHaveText(['Ana', 'Ben', 'Guest 3']);
});
