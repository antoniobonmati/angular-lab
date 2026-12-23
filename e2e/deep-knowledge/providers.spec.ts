import { expect, Page } from '@playwright/test';
import { checkLessons } from './checks';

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

checkLessons('providers', lessons);
