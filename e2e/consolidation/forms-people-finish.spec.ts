import { expect, Page, test } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const errors = (count: number) => (page: Page) =>
  expect(page.locator('.demo .error')).toHaveCount(count);
const saved = (count: string) => (page: Page) =>
  expect(page.locator('.demo output')).toHaveText(count);
const name = (value: string) => (page: Page) =>
  expect(page.locator('#step-name')).toHaveValue(value);

const WHEN = '/learn/forms-people-finish/when-should-the-error-appear';
const STEPS = '/learn/forms-people-finish/a-form-in-several-steps';

checkLesson({
  url: WHEN,
  title: 'When should the error appear?',
  switch: 'Wait until the field is left',
  problem: { answer: 3, shows: errors(3) },
  fix: { answer: 0, shows: errors(0) },
  text: 'A sign-up form has a name',
});

checkLesson({
  url: '/learn/forms-people-finish/reuse-the-same-rules',
  title: 'Reuse the same rules',
  switch: 'Give both forms one set of rules',
  problem: { answer: 1, shows: errors(1) },
  fix: { answer: 2, shows: errors(2) },
  text: 'An app asks for a username',
});

checkLesson({
  url: '/learn/forms-people-finish/what-happens-after-submit',
  title: 'What happens after Submit?',
  switch: 'Submit with Signal Forms',
  problem: { answer: 3, shows: saved('3') },
  fix: { answer: 1, shows: saved('1') },
  text: 'A form adds a book to a server',
});

checkLesson({
  url: STEPS,
  title: 'A form in several steps',
  switch: 'Keep one form in the parent',
  problem: { answer: 0, shows: name('') },
  fix: { answer: 3, shows: name('Ada') },
  text: 'A sign-up form grew too long',
});

test('the form is filled in by keyboard, with its messages linked and focused', async ({
  page,
}) => {
  await page.goto(WHEN, { waitUntil: 'networkidle' });
  await page.getByRole('checkbox', { name: 'Wait until the field is left' }).check();
  await page.getByRole('radio', { name: '0', exact: true }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 0.');

  const field = (label: string) => page.locator('.demo').getByLabel(label);
  await field('Name').focus();
  await page.keyboard.press('Tab');
  await expect(field('Name')).toHaveAccessibleDescription('Use at least 2 letters.');
  await expect(field('Name')).toHaveAttribute('aria-invalid', 'true');
  await expect(field('Email')).toBeFocused();

  await field('Name').fill('Ada');
  await field('Name').press('Enter');

  await expect(field('Email')).toBeFocused();
  await expect(field('Email')).toHaveAccessibleDescription('Enter your email.');
  await expect(page).toHaveURL(WHEN);
});

test('the steps move the focus, and Enter means Next', async ({ page }) => {
  await page.goto(STEPS, { waitUntil: 'networkidle' });
  await page.getByRole('checkbox', { name: 'Keep one form in the parent' }).check();
  await page.getByRole('radio', { name: '3', exact: true }).check();
  await page.getByRole('button', { name: 'Run it' }).click();
  await expect(page.locator('.why h2')).toHaveText('Right: 3.');
  const demo = page.locator('.demo');

  await demo.getByLabel('Your name').press('Enter');

  await expect(demo.getByRole('heading')).toHaveText('Step 2 of 2: your city');
  await expect(demo.getByRole('heading')).toBeFocused();
  await demo.getByRole('button', { name: 'Back' }).press('Enter');
  await expect(demo.getByRole('heading')).toBeFocused();
  await expect(demo.getByLabel('Your name')).toHaveValue('Ada');
});
