import { expect, Page, test } from '@playwright/test';

/** The lessons of "Your first component", each with the right prediction. */
const lessons = [
  { slug: 'create-and-run-your-first-app', title: 'Create and run your first app', answer: 3 },
  { slug: 'a-class-and-a-template', title: 'A class and a template', answer: 2 },
  { slug: 'a-component-inside-a-component', title: 'A component inside a component', answer: 6 },
  { slug: 'styles-that-stay-home', title: 'Styles that stay home', answer: 1 },
];

const url = (slug: string) => `/learn/first-component/${slug}`;

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const { slug, title, answer } of lessons) {
  test(`${title}: answered by keyboard, no overflow, no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(url(slug), { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    const run = page.getByRole('button', { name: 'Run it' });
    await expect(run).toBeDisabled();
    expect(await overflow(page)).toBeLessThanOrEqual(0);

    await page.getByRole('radio', { name: String(answer) }).press('Space');
    await expect(run).toBeEnabled();
    await page.keyboard.press('Tab');
    await expect(run).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.why[aria-live="polite"] h2')).toHaveText(`Right: ${answer}.`);
    await expect(
      page.getByRole('navigation', { name: 'Lessons in Your first component' }).getByText('Done'),
    ).toBeVisible();

    await page.getByText('Show a solution').press('Enter');
    await expect(page.locator('app-build-it .solution')).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test.describe(() => {
    test.use({ javaScriptEnabled: false });

    test(`${title}: readable without JavaScript`, async ({ page }) => {
      await page.goto(url(slug));

      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.locator('app-experiment legend')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'In depth' })).toBeVisible();
      await page.getByText('Show a solution').click();
      await expect(page.locator('app-build-it app-code-sample').first()).toBeVisible();
    });
  });
}

test('only the card’s paragraph turns yellow in a real browser', async ({ page }) => {
  await page.goto(url('styles-that-stay-home'), { waitUntil: 'networkidle' });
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
