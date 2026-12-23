import { expect, Page, test } from '@playwright/test';

/** A lesson, with the right prediction. */
interface Answered {
  readonly slug: string;
  readonly title: string;
  readonly answer: number;
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** What every lesson of a topic of First steps has to do in a browser. */
export function checkLessons(topic: string, topicTitle: string, lessons: readonly Answered[]) {
  for (const { slug, title, answer } of lessons) {
    const url = `/learn/${topic}/${slug}`;

    test(`${title}: answered by keyboard, no overflow, no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));

      await page.goto(url, { waitUntil: 'networkidle' });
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
        page.getByRole('navigation', { name: `Lessons in ${topicTitle}` }).getByText('Done'),
      ).toBeVisible();

      await page.getByText('Show a solution').press('Enter');
      await expect(page.locator('app-build-it .solution')).toBeVisible();
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test.describe(() => {
      test.use({ javaScriptEnabled: false });

      test(`${title}: readable without JavaScript`, async ({ page }) => {
        await page.goto(url);

        await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
        await expect(page.locator('app-experiment legend')).toBeVisible();
        await expect(page.getByRole('heading', { name: 'In depth' })).toBeVisible();
        await page.getByText('Show a solution').click();
        await expect(page.locator('app-build-it app-code-sample').first()).toBeVisible();
      });
    });
  }
}
