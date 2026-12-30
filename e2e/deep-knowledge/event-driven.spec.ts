import { expect, Page } from '@playwright/test';
import { checkLessons } from './checks';

const demo = (page: Page) => page.locator('.demo');

checkLessons('event-driven', [
  {
    slug: 'say-what-happened',
    title: 'Say what happened, not what to do',
    answer: '0',
    async after(page: Page) {
      await expect(demo(page)).toContainText('Order 1 was paid');
      await expect(demo(page)).toContainText('Paid orders: 2');
    },
  },
  {
    slug: 'build-the-state-from-events',
    title: 'Build the state from events',
    answer: '3',
    async after(page: Page) {
      await expect(demo(page).locator('dd')).toHaveText(['3', '3', '3']);
    },
  },
  {
    slug: 'one-connection-many-readers',
    title: 'One connection, many readers',
    answer: '3',
    async after(page: Page) {
      await expect(demo(page)).toContainText('Order 2 was paid');
      await expect(page.locator('.stage .note')).toContainText(
        'Requests to the stream: 3 · Open now: 3',
      );
    },
  },
  {
    slug: 'the-same-event-twice',
    title: 'The same event twice',
    answer: '4',
    async after(page: Page) {
      await expect(demo(page)).toContainText('Order 2 was paid');
      await expect(demo(page)).toContainText('Paid orders counted: 4');
    },
  },
]);
