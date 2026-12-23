import { expect, Page } from '@playwright/test';
import { checkLessons } from './checks';

checkLessons('components', [
  {
    slug: 'inputs-outputs-two-way',
    title: 'Inputs, outputs and two-way values',
    answer: '1',
    async after(page: Page) {
      const heard = page.locator('.demo .heard');
      await expect(heard).toHaveText('1');
      await page.getByRole('button', { name: 'Next' }).press('Enter');
      await expect(heard).toHaveText('2');
    },
  },
  {
    slug: 'content-projection',
    title: 'Let the parent fill the gaps',
    answer: '3',
    async after(page: Page) {
      const sales = page.locator('.demo').getByRole('button', { name: 'Sales' });
      await expect(page.locator('.demo app-report')).toHaveCount(0);
      await sales.press('Enter');
      await expect(page.locator('.demo app-report')).toHaveText(['Report number 1']);
    },
  },
  {
    slug: 'reach-into-your-template',
    title: 'Reach into your own template',
    answer: '2',
    async after(page: Page) {
      const count = page.locator('.count');
      await expect(count).toHaveText('2');
      await page.getByRole('button', { name: 'Show the Code button' }).press('Enter');
      await expect(count).toHaveText('3');
      await page.getByRole('button', { name: 'Focus the last one found' }).press('Enter');
      await expect(
        page.locator('.demo').getByRole('button', { name: 'Code' }).first(),
      ).toBeFocused();
    },
  },
  {
    slug: 'transform-values-for-display',
    title: 'Transform values for display',
    answer: '0',
    async after(page: Page) {
      const selling = page.locator('.demo .selling');
      await expect(selling).toHaveText('Selling in £');
      await page.getByRole('button', { name: 'Change currency' }).press('Enter');
      await expect(selling).toHaveText('Selling in €');
      await expect(page.locator('.demo output')).toHaveText(['€4', '€6', '€9']);
    },
  },
  {
    slug: 'behavior-without-inheritance',
    title: 'Add behavior without inheritance',
    answer: '1',
    async after(page: Page) {
      const button = page.locator('.demo app-save-button');
      await expect(button).not.toHaveClass(/lit/);
      await page.getByRole('button', { name: 'Save' }).press('Enter');
      await expect(button).toHaveClass(/lit/);
      await expect(button.locator('output')).toHaveText('1');
    },
  },
  {
    slug: 'guide-focus-announce-changes',
    title: 'Guide focus, announce changes',
    answer: '0',
    async after(page: Page) {
      const remove = (task: string) => page.getByRole('button', { name: `Delete ${task}` });
      const status = page.locator('.demo [role="status"]');
      // The run gives the focus back.
      await expect(page.getByRole('button', { name: 'Run it' })).toBeFocused();
      // Too early: the browser puts the focus back on the page.
      await remove('Water plants').press('Enter');
      await expect(status).toHaveText('Deleted Water plants. 1 left.');
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);

      await page.getByRole('checkbox', { name: /afterNextRender/ }).press('Space');
      await page.getByRole('radio', { name: '2' }).press('Space');
      const run = page.getByRole('button', { name: 'Run it' });
      await expect(run).toBeEnabled();
      await run.press('Enter');
      await expect(page.locator('.why[aria-live="polite"]')).toContainText('Right: 2.');
      await remove('Water plants').press('Enter');
      await expect(remove('Buy bread')).toBeFocused();
    },
  },
  {
    slug: 'stop-xss-at-the-template',
    title: 'Stop XSS at the template',
    answer: '2',
    async after(page: Page) {
      // Now the browser has tried the images: the handler ran in two boxes, and only there.
      const box = (way: string) => page.locator(`.demo [data-way="${way}"] .box`);
      await expect(box('trusted')).toContainText('Your page ran my code');
      await expect(box('direct')).toContainText('Your page ran my code');
      await expect(box('html')).toHaveText('Great tea!');
      await expect(box('html').locator('img')).not.toHaveAttribute('onerror');
      // As text, the handler is only letters.
      await expect(box('text')).toContainText('<b>Great tea!</b>');
      await expect(box('text').locator('*')).toHaveCount(0);
    },
  },
  {
    slug: 'open-a-dialog-from-code',
    title: 'Open a dialog from code',
    answer: '1',
    async after(page: Page) {
      const dialog = page.getByRole('dialog', { name: 'Parcel note' });
      const close = dialog.getByRole('button', { name: 'Close' });
      const component = page.locator('app-note-dialog');
      await expect(close).toBeFocused();
      await expect(dialog.locator('[data-line]').nth(1)).toBeEmpty();
      await page.keyboard.press('Escape');
      await expect(component).toHaveCount(0);
      await expect(page.locator('.alive')).toHaveText('0');
      await expect(page.getByRole('button', { name: 'Run it' })).toBeFocused();

      const again = page.getByRole('button', { name: 'Open it again' });
      await again.press('Enter');
      await expect(close).toBeFocused();
      await close.press('Enter');
      await expect(component).toHaveCount(0);
      await expect(again).toBeFocused();
    },
  },
]);
