import { expect, Page, test } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const lines = (count: number) => (page: Page) =>
  expect(page.locator('.demo li')).toHaveCount(count);
const listeners = (count: string) => (page: Page) =>
  expect(page.locator('.demo .listeners')).toHaveText(count);

checkLesson({
  url: '/learn/rxjs/what-is-a-stream',
  title: 'What is a stream?',
  switch: 'Subscribe to the stream',
  problem: { answer: 1, shows: lines(1) },
  fix: { answer: 3, shows: lines(3) },
  text: 'An app follows a parcel',
});

checkLesson({
  url: '/learn/rxjs/map-filter-wait',
  title: 'Map, filter, wait',
  switch: 'Clean up and wait before searching',
  problem: { answer: 4, shows: lines(4) },
  fix: { answer: 1, shows: lines(1) },
  text: 'A search box asks the server',
});

// The log: presses, requests started and cancelled, and answers.
checkLesson({
  url: '/learn/rxjs/switch-merge-concat-or-exhaust',
  title: 'Switch, merge, concat or exhaust?',
  switch: 'switchMap',
  control: 'radio',
  problem: { answer: 3, shows: lines(9) },
  fix: { answer: 1, shows: lines(9) },
  text: 'Each press of a button must become a request',
});

checkLesson({
  url: '/learn/rxjs/when-does-a-subscription-end',
  title: 'When does a subscription end?',
  switch: 'End it with takeUntilDestroyed()',
  problem: { answer: 3, shows: listeners('3') },
  fix: { answer: 0, shows: listeners('0') },
  text: 'A panel shows how long it has been open',
});

for (const [operator, answers] of [
  ['concatMap', 3],
  ['exhaustMap', 2],
] as const) {
  test(`with ${operator}, ${answers} of the 3 presses get an answer`, async ({ page }) => {
    await page.goto('/learn/rxjs/switch-merge-concat-or-exhaust', { waitUntil: 'networkidle' });
    await page.getByRole('radio', { name: operator }).check();
    await page.getByRole('radio', { name: String(answers), exact: true }).check();

    await page.getByRole('button', { name: 'Run it' }).click();

    await expect(page.locator('.stage-status')).toHaveText('Requests are under way…');
    await expect(page.locator('.why h2')).toHaveText(`Right: ${answers}.`);
    await expect(page.locator('.demo li', { hasText: 'Answer' })).toHaveCount(answers);
  });
}
