import { expect, Page } from '@playwright/test';
import { checkLessons } from './checks';

checkLessons('dependency-injection', [
  {
    slug: 'two-injector-trees',
    title: 'Two injector trees, one lookup',
    answer: '1',
    async after(page: Page) {
      await expect(page.locator('[data-setting="size"]')).toContainText('small, from the card');
      await expect(page.locator('[data-setting="motion"]')).toContainText('from the injector');
    },
  },
  {
    slug: 'where-the-search-stops',
    title: 'Where the search starts and stops',
    answer: '2',
    async after(page: Page) {
      await expect(page.locator('[data-lookup="host: true"]')).toContainText('null');
      await page.getByRole('textbox', { name: 'Your name' }).fill('Ada');
    },
  },
  {
    slug: 'inject-a-non-class',
    title: 'Inject something that is not a class',
    answer: '0',
    async after(page: Page) {
      await expect(page.locator('[data-price]')).toHaveText(['5 EUR', '12 EUR', '20 EUR']);
    },
  },
]);
