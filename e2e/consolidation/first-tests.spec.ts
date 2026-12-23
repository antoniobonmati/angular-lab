import { expect, Page } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const checks = (lines: (string | RegExp)[]) => (page: Page) =>
  expect(page.locator('.checks li')).toHaveText(lines);

checkLesson({
  url: '/learn/first-tests/test-what-the-visitor-sees',
  title: 'Test what the visitor sees',
  switch: 'Check what the visitor sees',
  problem: { answer: 0, shows: checks(['Basket A: passes', 'Basket B: passes']) },
  fix: { answer: 1, shows: checks(['Basket A: passes', 'Basket B: fails']) },
  text: 'A basket has a button and a sentence',
});

checkLesson({
  url: '/learn/first-tests/test-a-service',
  title: 'Test a service',
  switch: 'A new injector for each test',
  problem: { answer: 2, shows: checks([/counts 1: passes/, /counts 2: fails/]) },
  fix: { answer: 1, shows: checks([/counts 1: passes/, /counts 1: passes/]) },
  text: 'The cart service is correct',
});

const books = (count: number) => (page: Page) =>
  expect(page.locator('.demo .books li')).toHaveCount(count);

checkLesson({
  url: '/learn/first-tests/fake-the-server',
  title: 'Fake the server',
  switch: 'The test answers with flush()',
  problem: { answer: 0, shows: books(0) },
  fix: { answer: 2, shows: books(2) },
  text: 'A test that calls a real server is slow',
});

checkLesson({
  url: '/learn/first-tests/test-one-whole-journey',
  title: 'Test one whole journey',
  switch: 'Fix the link',
  problem: {
    answer: 1,
    shows: (page) => expect(page.locator('.demo')).toContainText('There is no page here.'),
  },
  fix: {
    answer: 3,
    shows: (page) => expect(page.locator('.demo')).toContainText('In your cart: 1'),
  },
  text: 'A shop has a list of books',
});
