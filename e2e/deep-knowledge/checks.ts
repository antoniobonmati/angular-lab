// The checks every lesson of this level passes, shared by the specs of its topics.
import { expect, Page, test } from '@playwright/test';

export interface LessonCheck {
  readonly slug: string;
  readonly title: string;
  /** The right prediction for the way the lesson starts. */
  readonly answer: string;
  /** One thing to do after the run. */
  after(page: Page): Promise<void>;
}

export const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

export function checkLessons(topic: string, lessons: readonly LessonCheck[]): void {
  for (const { slug, title, answer, after } of lessons) {
    test.describe(title, () => {
      const url = `/learn/${topic}/${slug}`;

      test('opens and is answered by keyboard, with no overflow and no console errors', async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on('console', (message) => {
          if (message.type() === 'error' || message.type() === 'warning') {
            errors.push(message.text());
          }
        });
        page.on('pageerror', (error) => errors.push(error.message));
        await page.emulateMedia({ reducedMotion: 'reduce' });

        await page.goto(url, { waitUntil: 'networkidle' });
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
        expect(await overflow(page)).toBeLessThanOrEqual(0);

        const run = page.getByRole('button', { name: 'Run it' });
        await expect(run).toBeDisabled();
        await page.getByRole('radio', { name: answer }).press('Space');
        await expect(run).toBeEnabled();
        const address = page.url();
        await run.press('Enter');
        await expect(page.locator('.why[aria-live="polite"]')).toContainText(`Right: ${answer}.`);
        await after(page);
        // Nothing a lesson runs may leave the page or change its address.
        expect(page.url()).toBe(address);
        expect(await overflow(page)).toBeLessThanOrEqual(0);

        // The open solution is the widest code of the page.
        await page.locator('app-build-it summary').press('Enter');
        await expect(page.locator('app-build-it details')).toHaveAttribute('open');
        expect(await overflow(page)).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });

      test.describe('without JavaScript', () => {
        test.use({ javaScriptEnabled: false });

        test('is readable', async ({ page }) => {
          await page.goto(url);

          await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
          await expect(page.getByRole('group', { name: /How many|Which position/ })).toBeVisible();
          await expect(page.getByRole('heading', { name: 'The code behind it' })).toBeVisible();
          await expect(page.getByRole('heading', { name: 'In depth' })).toBeVisible();
          await expect(page.getByRole('heading', { name: 'Now build it' })).toBeVisible();
          expect(await overflow(page)).toBeLessThanOrEqual(0);
        });
      });
    });
  }
}
