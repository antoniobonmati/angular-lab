import { expect, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('first-form', 'Your first form', [
  { slug: 'connect-a-text-field', title: 'Connect a text field', answer: 0 },
  { slug: 'say-what-is-wrong', title: 'Say what is wrong', answer: 1 },
  { slug: 'send-the-form', title: 'Send the form', answer: 0 },
]);

test('the message appears on leaving the box by keyboard, linked to it', async ({ page }) => {
  await page.goto('/learn/first-form/say-what-is-wrong', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 1.');
  const box = page.getByRole('textbox', { name: 'Name' });
  await expect(box).toHaveAttribute('aria-invalid', 'false');

  await box.focus();
  await page.keyboard.press('Tab');

  await expect(box).toHaveAttribute('aria-invalid', 'true');
  await expect(box).toHaveAccessibleDescription('Enter your name.');
  await box.pressSequentially('A');
  await expect(page.getByText('Enter your name.', { exact: true })).toHaveCount(0);
});

test('sending by keyboard: the cursor goes to the box, then the name is sent', async ({ page }) => {
  const url = '/learn/first-form/send-the-form';
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '0' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 0.');
  // The demo's own press leaves the keyboard on Run it.
  await expect(page.getByRole('button', { name: 'Run it' })).toBeFocused();

  const box = page.getByRole('textbox', { name: 'Name' });
  await page.getByRole('button', { name: 'Send' }).press('Enter');
  await expect(box).toBeFocused();
  await expect(box).toHaveAccessibleDescription('Enter your name.');

  await box.pressSequentially('Ada');
  await box.press('Enter');

  await expect(page.locator('app-join [role="status"]')).toHaveText('Welcome, Ada.');
  await expect(page.locator('app-join .count')).toHaveText('Runs of send: 1');
  expect(new URL(page.url()).pathname).toBe(url);
});
