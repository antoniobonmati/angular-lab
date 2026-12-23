import { expect, Page } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const count = (selector: string, items: number) => (page: Page) =>
  expect(page.locator(selector)).toHaveCount(items);

const texts = (selector: string, lines: string[]) => (page: Page) =>
  expect(page.locator(selector)).toHaveText(lines);

checkLesson({
  url: '/learn/best-practices/where-does-this-file-go',
  title: 'Where does this file go?',
  switch: 'Group the files by feature',
  problem: { answer: 3, shows: texts('.folders li', ['components/', 'models/', 'services/']) },
  fix: { answer: 1, shows: texts('.folders li', ['orders/']) },
  text: 'A small shop has a catalogue, a cart and orders',
});

checkLesson({
  url: '/learn/best-practices/names-that-explain',
  title: 'Names that explain themselves',
  switch: 'Name each file for its job',
  problem: { answer: 0, shows: count('.files li.found', 0) },
  fix: { answer: 3, shows: count('.files li.found', 3) },
  text: 'The person who wrote them knew what each one was',
});

checkLesson({
  url: '/learn/best-practices/what-may-import-what',
  title: 'What may import what?',
  switch: 'Move what others use into shared/',
  problem: { answer: 4, shows: count('.files > li.broken', 4) },
  fix: { answer: 1, shows: count('.files > li.broken', 1) },
  text: 'The cart was written first',
});

checkLesson({
  url: '/learn/best-practices/old-angular-new-angular',
  title: 'Old Angular, new Angular',
  switch: 'Keep the books in a signal',
  problem: { answer: 0, shows: count('.demo .book', 0) },
  fix: { answer: 3, shows: count('.demo .book', 3) },
  text: 'This component was written some years ago',
});

checkLesson({
  url: '/learn/best-practices/let-the-tools-catch-it',
  title: 'Let the tools catch it',
  switch: 'Turn the strict checks on',
  problem: { answer: 1, shows: count('.checks li.through', 2) },
  fix: { answer: 3, shows: count('.checks li.through', 0) },
  text: 'Somebody adds a component to it',
});

// The built site is a production build, where Angular keeps only the code of an error.
checkLesson({
  url: '/learn/best-practices/read-the-error-find-the-cause',
  title: 'Read the error, find the cause',
  switch: 'Provide API_URL',
  problem: { answer: 0, shows: texts('.caught', ['NG0201']) },
  fix: { answer: 2, shows: count('.caught', 0) },
  text: 'The orders page stays empty',
});

checkLesson({
  url: '/learn/best-practices/from-your-computer-to-the-web',
  title: 'From your computer to the web',
  switch: 'Answer unknown addresses with index.html',
  problem: { answer: 1, shows: count('.addresses li.failed', 3) },
  fix: { answer: 3, shows: count('.addresses li.failed', 0) },
  text: 'On your computer every link works',
});
