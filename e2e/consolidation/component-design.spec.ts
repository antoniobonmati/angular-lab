import { expect, Page } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const openOrders = (count: number) => (page: Page) =>
  expect(page.locator('.demo .details')).toHaveCount(count);

checkLesson({
  url: '/learn/component-design/when-should-one-component-become-two',
  title: 'When should one component become two?',
  switch: 'Give each order its own component',
  problem: { answer: 3, shows: openOrders(3) },
  fix: { answer: 1, shows: openOrders(1) },
  text: 'An orders page began with one order',
});

const edges = (width: string) => async (page: Page) => {
  const labels = page.locator('.demo .label');
  await expect(labels).toHaveCount(3);
  for (const label of await labels.all()) {
    await expect(label).toHaveCSS('border-top-width', width);
  }
};

checkLesson({
  url: '/learn/component-design/style-it-from-the-outside',
  title: 'Style it from the outside',
  switch: 'Use a CSS variable that the tag offers',
  problem: { answer: 0, shows: edges('1px') },
  fix: { answer: 3, shows: edges('4px') },
  text: 'Every page of an app uses',
});
