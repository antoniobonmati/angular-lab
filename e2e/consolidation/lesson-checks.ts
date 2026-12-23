// What every Consolidation lesson must do in a real browser.
import { expect, Page, test } from '@playwright/test';

interface LessonCheck {
  readonly url: string;
  readonly title: string;
  /** The label of the lesson's switch. */
  readonly switch: string;
  /** A lesson that offers more than two choices uses radios instead of a checkbox. */
  readonly control?: 'radio';
  /** The right answer, and the demo's state after the run, without and with the switch. */
  readonly problem: { readonly answer: number; readonly shows: (page: Page) => Promise<void> };
  readonly fix: { readonly answer: number; readonly shows: (page: Page) => Promise<void> };
  /** A sentence of the lesson that must be readable without JavaScript. */
  readonly text: string;
}

export function checkLesson(lesson: LessonCheck): void {
  test.describe(lesson.title, () => {
    test('opens, is answered by keyboard, fits the screen and logs nothing', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      const overflow = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      const run = page.getByRole('button', { name: 'Run it' });
      const answer = async (guess: number) => {
        const radio = page.getByRole('radio', { name: String(guess), exact: true });
        await radio.focus();
        await page.keyboard.press('Space');
        await expect(radio).toBeChecked();
        await expect(run).toBeEnabled();
        await page.keyboard.press('Tab');
        await expect(run).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page.locator('.why[aria-live="polite"] h2')).toHaveText(`Right: ${guess}.`);
      };

      await page.goto(lesson.url, { waitUntil: 'networkidle' });
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
      await expect(run).toBeDisabled();
      expect(await overflow()).toBeLessThanOrEqual(0);

      await answer(lesson.problem.answer);
      await lesson.problem.shows(page);
      expect(await overflow()).toBeLessThanOrEqual(0);

      // The switch asks for a new prediction.
      await page.getByRole(lesson.control ?? 'checkbox', { name: lesson.switch }).focus();
      await page.keyboard.press('Space');
      await expect(run).toBeDisabled();
      await answer(lesson.fix.answer);
      await lesson.fix.shows(page);

      await page.locator('app-build-it summary').press('Enter');
      await expect(page.locator('app-build-it app-code-sample').first()).toBeVisible();
      expect(await overflow()).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });

      test('the text is readable', async ({ page }) => {
        await page.goto(lesson.url);

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);
        await expect(page.getByText(lesson.text)).toBeVisible();
        await expect(page.getByRole('heading', { name: 'The code behind it' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'In depth' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Now build it' })).toBeVisible();
      });
    });
  });
}
