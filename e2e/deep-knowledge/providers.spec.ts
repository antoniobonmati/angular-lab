import { expect, Page, test } from '@playwright/test';

// The lessons of Providers that follow the guide, each with the right prediction for the way it
// starts and one thing to do after the run.
const lessons = [
  {
    slug: 'when-an-instance-dies',
    title: 'When does an instance die?',
    answer: '2',
    async after(page: Page) {
      await expect(page.locator('[data-store="ClockStore"]')).toContainText(
        'ngOnDestroy never called',
      );
    },
  },
  {
    slug: 'private-to-the-view',
    title: 'Private to the view',
    answer: '2',
    async after(page: Page) {
      await page.getByRole('button', { name: 'Add filter from Projected badge' }).click();
      await expect(page.locator('[data-badge="projected"] output')).toHaveText('1');
      await expect(page.locator('[data-badge="template"] output')).toHaveText('0');
    },
  },
  {
    slug: 'swap-the-class',
    title: 'Swap the class, keep the name',
    answer: '2',
    async after(page: Page) {
      await page.getByRole('button', { name: 'Pay' }).click();
      await expect(page.locator('[data-part="checkout"] output')).toHaveText('1 line written');
      await expect(page.locator('[data-part="audit"] li')).toHaveText(['Nothing yet']);
    },
  },
  {
    slug: 'multi-providers',
    title: 'Many values, one token',
    answer: '1',
    async after(page: Page) {
      await expect(page.locator('[data-formats] li')).toHaveText(['PDF']);
    },
  },
];

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const { slug, title, answer, after } of lessons) {
  test.describe(title, () => {
    const url = `/learn/providers/${slug}`;

    test('opens and is answered by keyboard, with no overflow and no console errors', async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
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
      await run.press('Enter');
      await expect(page.locator('.why[aria-live="polite"]')).toContainText(`Right: ${answer}.`);
      await after(page);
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
        await expect(page.getByRole('group', { name: /How many/ })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'The code behind it' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'In depth' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Now build it' })).toBeVisible();
        expect(await overflow(page)).toBeLessThanOrEqual(0);
      });
    });
  });
}
