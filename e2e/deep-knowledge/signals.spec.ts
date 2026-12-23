import { expect, Page } from '@playwright/test';
import { checkLessons } from './checks';

checkLessons('signals', [
  {
    slug: 'when-computed-runs-again',
    title: 'When does a computed run again?',
    answer: '0',
    async after(page: Page) {
      const runs = page.locator('.demo .runs');
      await expect(runs).toContainText('free 4, message 1');
      await page.getByRole('button', { name: 'Take 20 off' }).press('Enter');
      await expect(runs).toContainText('free 5, message 2');
    },
  },
  {
    slug: 'choice-that-resets',
    title: 'A choice that resets when its list changes',
    answer: '1',
    async after(page: Page) {
      await expect(page.getByRole('radio', { name: 'Post' })).toBeChecked();
      await page.getByRole('radio', { name: 'Post' }).press('ArrowDown');
      await expect(page.getByRole('radio', { name: 'Courier' })).toBeChecked();
    },
  },
  {
    slug: 'when-an-effect-is-wrong',
    title: 'When an effect is the wrong tool',
    answer: '1',
    async after(page: Page) {
      const lines = page.locator('.demo li');
      await expect(lines).toHaveText(['Count is 0', 'Count is 3']);
      await page.getByRole('button', { name: 'Add 3, one at a time' }).press('Enter');
      await expect(lines).toHaveText(['Count is 0', 'Count is 3', 'Count is 6']);
    },
  },
  {
    slug: 'what-re-renders',
    title: 'What makes a component re-render?',
    answer: '3',
    async after(page: Page) {
      await expect(page.locator('[data-template="Shop"]')).toContainText('ran');
      await expect(page.locator('[data-template="Till"]')).toContainText('did not run');
    },
  },
  {
    slug: 'where-does-this-state-live',
    title: 'Where does this state live?',
    answer: '2',
    async after(page: Page) {
      await expect(page.getByRole('textbox', { name: 'In a root service' })).toHaveValue('tea');
      await expect(page.getByRole('textbox', { name: 'In the panel component' })).toHaveValue('');
      await page.getByRole('button', { name: 'Leave the page' }).press('Enter');
      await expect(page.getByRole('textbox', { name: 'In a root service' })).toHaveCount(0);
    },
  },
]);
