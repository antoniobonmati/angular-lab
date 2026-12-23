import { expect, Page, test } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const books = (count: number) => (page: Page) =>
  expect(page.locator('.demo .books li')).toHaveCount(count);
const menu = (number: string) => (page: Page) =>
  expect(page.locator('.demo output')).toHaveText(number);
const note = (text: string) => (page: Page) =>
  expect(page.locator('.demo textarea')).toHaveValue(text);

const LESSONS = [
  {
    url: '/learn/navigation/keep-filters-in-the-url',
    title: 'Keep filters in the URL',
    switch: 'Keep the topic in the URL',
    problem: { answer: 5, shows: books(5) },
    fix: { answer: 2, shows: books(2) },
    text: 'A book shop lists',
    demoAddress: '/?topic=history',
  },
  {
    url: '/learn/navigation/a-layout-that-stays',
    title: 'A layout that stays',
    switch: 'Give the pages one layout route',
    problem: { answer: 3, shows: menu('3') },
    fix: { answer: 1, shows: menu('1') },
    text: 'An admin app has a menu',
    demoAddress: '/orders',
  },
  {
    url: '/learn/navigation/load-before-the-page-opens',
    title: 'Load before the page opens',
    switch: 'Load the books before the page opens',
    problem: { answer: 0, shows: books(4) },
    fix: { answer: 4, shows: books(4) },
    text: 'The Books page asks the server',
    demoAddress: '/books',
  },
  {
    url: '/learn/navigation/leave-without-losing-changes',
    title: 'Leave without losing changes',
    switch: 'Ask before leaving',
    problem: { answer: 1, shows: note('Milk') },
    fix: { answer: 3, shows: note('Milk\nEggs\nTea') },
    text: 'A saved shopping list has',
    demoAddress: '/shopping',
  },
];

for (const lesson of LESSONS) {
  checkLesson(lesson);

  test(`${lesson.title}: the demo has its own address and history`, async ({ page }) => {
    await page.goto(lesson.url, { waitUntil: 'networkidle' });
    const here = () => page.evaluate(() => [location.href, history.length]);
    const before = await here();

    await page.getByRole('checkbox', { name: lesson.switch }).check();
    await page.getByRole('radio', { name: String(lesson.fix.answer), exact: true }).check();
    await page.getByRole('button', { name: 'Run it' }).click();
    await expect(page.locator('.why h2')).toHaveText(`Right: ${lesson.fix.answer}.`);

    await expect(page.locator('.demo code')).toHaveText(lesson.demoAddress);
    expect(await here()).toEqual(before);
  });
}

test('the demo is used by keyboard, and keeps the focus as its pages change', async ({ page }) => {
  await page.goto('/learn/navigation/keep-filters-in-the-url', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '5', exact: true }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 5.');

  await page.locator('.demo').getByRole('button', { name: 'Old Rome' }).press('Enter');

  await expect(page.locator('.demo code')).toHaveText('/books/3');
  await expect(page.locator('.demo .screen')).toBeFocused();
  await page.getByRole('button', { name: 'Back, in the demo' }).press('Enter');
  await expect(page.locator('.demo code')).toHaveText('/');
});
