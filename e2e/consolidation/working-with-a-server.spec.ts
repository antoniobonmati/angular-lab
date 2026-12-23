import { expect, Page, test } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const items = (count: number) => (page: Page) =>
  expect(page.locator('.demo li')).toHaveCount(count);
const marked = (count: number) => (page: Page) =>
  expect(page.locator('.demo [aria-pressed="true"]')).toHaveCount(count);

checkLesson({
  url: '/learn/working-with-a-server/create-edit-delete',
  title: 'Create, edit, delete',
  switch: 'Reload the list after a change',
  problem: { answer: 4, shows: items(4) },
  fix: { answer: 5, shows: items(5) },
  text: 'A page lists the books of a server',
});

checkLesson({
  url: '/learn/working-with-a-server/sign-in-and-stay-signed-in',
  title: 'Sign in and stay signed in',
  switch: 'Keep the token in localStorage',
  problem: {
    answer: 1,
    shows: (page) =>
      expect(page.locator('.stored')).toHaveText(
        'At the last reload, localStorage held no token.',
        { timeout: 1000 },
      ),
  },
  fix: {
    answer: 0,
    shows: (page) => expect(page.locator('.demo')).toContainText('The spare key is under the mat.'),
  },
  text: 'The server checks a name and a password',
});

checkLesson({
  url: '/learn/working-with-a-server/search-while-typing',
  title: 'Search while typing',
  switch: 'Keep the last results while searching',
  problem: { answer: 0, shows: items(2) },
  fix: { answer: 4, shows: items(2) },
  text: 'A search box asks the server while you type',
});

checkLesson({
  url: '/learn/working-with-a-server/show-it-before-the-server-answers',
  title: 'Show it before the server answers',
  switch: 'Show it before the server answers',
  problem: { answer: 2, shows: marked(3) },
  fix: { answer: 3, shows: marked(3) },
  text: 'Each book has a “Read” button',
});

test('a change the server refuses is taken back, and said', async ({ page }) => {
  await page.goto('/learn/working-with-a-server/show-it-before-the-server-answers', {
    waitUntil: 'networkidle',
  });
  await page.getByRole('checkbox', { name: 'Show it before the server answers' }).check();
  await page.getByRole('checkbox', { name: 'Make the server fail' }).check();
  await page.getByRole('radio', { name: '3', exact: true }).check();

  await page.getByRole('button', { name: 'Run it' }).click();

  await expect(page.locator('.why')).toContainText('Once the server had answered: 2.');
  await expect(page.locator('.demo [role="alert"]')).toHaveText('“Dracula” was not saved.');
  await marked(2)(page);
});

test('the demo token is gone from the browser after the page is left', async ({ page }) => {
  const token = () => page.evaluate(() => localStorage.getItem('angular-lab:demo-token'));
  const url = '/learn/working-with-a-server/sign-in-and-stay-signed-in';
  const signIn = async () => {
    await page.getByRole('checkbox', { name: 'Keep the token in localStorage' }).check();
    await page.getByRole('radio', { name: '0', exact: true }).check();
    await page.getByRole('button', { name: 'Run it' }).click();
    await expect(page.locator('.why h2')).toHaveText('Right: 0.');
    expect(await token()).toBe('made-up-token');
  };
  await page.goto(url, { waitUntil: 'networkidle' });
  await signIn();

  await page.reload({ waitUntil: 'networkidle' });
  expect(await token()).toBeNull();

  // Leaving for another lesson, without loading a new document.
  await signIn();
  await page.getByRole('link', { name: 'Search while typing' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Search while typing');
  expect(await token()).toBeNull();
});
