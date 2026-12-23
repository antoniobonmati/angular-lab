import { expect, Page } from '@playwright/test';
import { checkLessons } from './checks';

checkLessons('signal-forms', [
  {
    slug: 'a-form-is-a-signal',
    title: 'A form is a signal',
    answer: '3',
    async after(page: Page) {
      const box = page.getByRole('textbox', { name: 'Name' });
      await box.fill('Linus');
      await expect(page.locator('.demo dd')).toHaveText(['Linus', 'Linus', 'Linus']);
    },
  },
  {
    slug: 'rules-across-fields',
    title: 'Rules that depend on another field',
    answer: '1',
    async after(page: Page) {
      const repeat = page.getByRole('textbox', { name: 'Repeat the email' });
      await expect(repeat).toHaveAccessibleDescription('The two emails differ.');
      await repeat.fill('grace@example.com');
      await expect(page.locator('.demo .error')).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Send it by post', exact: true }).press('Space');
      await expect(page.getByRole('textbox', { name: 'Address' })).toBeEnabled();
    },
  },
  {
    slug: 'ask-the-server',
    title: 'Ask the server if a name is free',
    answer: '5',
    async after(page: Page) {
      const box = page.getByRole('textbox', { name: 'Title of the new book' });
      await expect(box).toHaveAccessibleDescription('“Dracula” is already on the shelf.');
      await box.fill('Dune');
      await expect(box).toHaveAccessibleDescription('“Dune” is free.');
    },
  },
  {
    slug: 'lists-of-fields',
    title: 'Lists of fields',
    answer: '1',
    async after(page: Page) {
      const first = page.getByRole('textbox', { name: 'Guest 1' });
      await expect(first).toHaveAccessibleDescription('Write a name.');
      await page.getByRole('button', { name: 'Remove guest 1' }).press('Enter');
      await expect(page.getByRole('textbox', { name: 'Guest 1' })).toBeFocused();
      await expect(page.getByRole('textbox', { name: 'Guest 1' })).toHaveValue('Linus');
    },
  },
  {
    slug: 'your-own-control',
    title: 'Build your own control',
    answer: '4',
    async after(page: Page) {
      const four = page.getByRole('radio', { name: 'Four stars' });
      await expect(four).toBeChecked();
      await four.press('ArrowLeft');
      await expect(page.locator('.demo .state')).toContainText('model().stars is 3.');
    },
  },
]);
