import { expect, Page } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const output = (value: string) => (page: Page) =>
  expect(page.locator('.demo output')).toHaveText(value);

checkLesson({
  url: '/learn/state/a-store-nobody-can-break',
  title: 'A store nobody can break',
  switch: 'Keep the store’s signal private',
  problem: { answer: 7, shows: output('7') },
  fix: { answer: 4, shows: output('4') },
  text: 'Later, somebody else writes a form',
});

checkLesson({
  url: '/learn/state/derive-it-dont-copy-it',
  title: "Derive it, don't copy it",
  switch: 'Work the count out with computed()',
  problem: { answer: 3, shows: output('3') },
  fix: { answer: 2, shows: output('2') },
  text: 'A basket holds 3 items',
});

checkLesson({
  url: '/learn/state/change-one-item-in-a-list',
  title: 'Change one item in a list',
  switch: 'Make a new object for the changed task',
  problem: { answer: 3, shows: output('3') },
  fix: { answer: 2, shows: output('2') },
  text: 'A to-do list shows',
});
