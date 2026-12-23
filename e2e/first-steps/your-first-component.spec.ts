import { expect, test } from '@playwright/test';
import { checkLessons } from './lesson-checks';

/** The lessons of "Your first component", each with the right prediction. */
const lessons = [
  { slug: 'create-and-run-your-first-app', title: 'Create and run your first app', answer: 3 },
  { slug: 'a-class-and-a-template', title: 'A class and a template', answer: 2 },
  { slug: 'a-component-inside-a-component', title: 'A component inside a component', answer: 6 },
  { slug: 'styles-that-stay-home', title: 'Styles that stay home', answer: 1 },
];

checkLessons('first-component', 'Your first component', lessons);

test('only the card’s paragraph turns yellow in a real browser', async ({ page }) => {
  await page.goto('/learn/first-component/styles-that-stay-home', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '1' }).check();
  await page.getByRole('button', { name: 'Run it' }).click();

  const none = 'rgba(0, 0, 0, 0)';
  const paragraphs = page.locator('app-board p');
  await expect(paragraphs.nth(0)).toHaveCSS('background-color', none);
  await expect(paragraphs.nth(1)).toHaveCSS('background-color', none);
  await expect(paragraphs.nth(2)).toHaveCSS('background-color', 'rgb(246, 198, 91)');
  // A component's tag is in the line until its styles say otherwise, and a colour set around
  // it still reaches the text inside.
  await expect(page.locator('app-card')).toHaveCSS('display', 'inline');
  await page.locator('app-board').evaluate((board) => (board.style.color = 'rgb(1, 2, 3)'));
  await expect(paragraphs.nth(0)).toHaveCSS('color', 'rgb(1, 2, 3)');
});
