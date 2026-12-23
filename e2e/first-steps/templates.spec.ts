import { expect, Page, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

checkLessons('templates', 'Templates', [
  { slug: 'show-a-value', title: 'Show a value', answer: 2 },
  { slug: 'attribute-or-property', title: 'Attribute or property?', answer: 1 },
  { slug: 'react-to-a-click', title: 'React to a click', answer: 2 },
  { slug: 'show-it-or-hide-it', title: 'Show it or hide it', answer: 2 },
  { slug: 'repeat-it-for-every-item', title: 'Repeat it for every item', answer: 1 },
]);

async function run(page: Page, slug: string, answer: number) {
  await page.goto(`/learn/templates/${slug}`, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: String(answer) }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
}

test('a real browser lets only the button bound with [disabled] be pressed', async ({ page }) => {
  await run(page, 'attribute-or-property', 1);

  const button = (name: string) => page.locator('app-buttons').getByRole('button', { name });
  await expect(button('One')).toBeDisabled();
  await expect(button('Two')).toBeEnabled();
  await expect(button('Three')).toBeDisabled();
});

test('the counter is pressed with Enter and with Space', async ({ page }) => {
  await run(page, 'react-to-a-click', 2);
  const count = page.locator('app-counter p');
  await expect(count).toHaveText('Runs of add(): 2');

  const button = page.getByRole('button', { name: 'Add one' });
  await button.press('Enter');
  await button.press('Space');

  await expect(count).toHaveText('Runs of add(): 4');
});

test('the line behind [hidden] is not seen, and the member sees both', async ({ page }) => {
  await run(page, 'show-it-or-hide-it', 2);
  const delivery = page.getByText('Free delivery for you.', { exact: true });
  const paragraphs = page.locator('app-account p');
  await expect(paragraphs).toHaveCount(2);
  await expect(delivery).toBeHidden();

  await page.getByRole('button', { name: 'Join or leave' }).press('Enter');

  await expect(paragraphs).toHaveCount(3);
  await expect(delivery).toBeVisible();
});
