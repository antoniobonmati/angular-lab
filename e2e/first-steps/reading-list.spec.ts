import { expect, Page, test } from '@playwright/test';

const url = '/learn/first-steps-project/reading-list';

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('the reading list is used by keyboard, and the visitor’s address does not change', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  const title = await page.title();

  const app = page.getByRole('region', { name: 'The finished app' });
  const screen = app.locator('.screen');
  const address = app.locator('.chrome code');
  const books = screen.getByRole('listitem');
  const status = screen.getByRole('status');
  const count = screen.locator('app-read-count');
  const link = (name: string) => screen.getByRole('link', { name, exact: true });
  await expect(books).toHaveCount(4);
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  // Open a book: the focus stays on the app, and Tab goes on from there.
  await link('Emma').press('Enter');
  await expect(address).toHaveText('/books/3');
  await expect(screen).toBeFocused();
  await page.keyboard.press('Tab');
  const box = screen.getByRole('checkbox', { name: 'I have read Emma' });
  await expect(box).toBeFocused();

  // Mark it as read.
  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
  await link('All books').press('Enter');
  await expect(books.nth(2)).toHaveText('Emma by Jane Austen (read)');
  await expect(count).toHaveText('You have read 1 of 4.');

  // A wrong address.
  await app.getByRole('button', { name: 'Open a wrong address' }).press('Enter');
  await expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(address).toHaveText('/shelves');
  await link('All books').press('Enter');
  await expect(books).toHaveCount(4);

  // Add a book: an empty form says what is missing and takes the cursor there.
  const add = screen.getByRole('button', { name: 'Add the book' });
  await add.press('Enter');
  const titleBox = screen.getByLabel('Title');
  await expect(titleBox).toBeFocused();
  await expect(titleBox).toHaveAccessibleDescription('Enter a title.');
  await expect(screen.getByLabel('Author')).toHaveAccessibleDescription('Enter an author.');
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await page.keyboard.type('Dune');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Frank Herbert');
  await page.keyboard.press('Enter');
  await expect(books.nth(4)).toHaveText('Dune by Frank Herbert');
  await expect(titleBox).toHaveValue('');
  await expect(screen.getByText('Enter a title.')).toHaveCount(0);

  // A failing server, and loading again.
  await app.getByRole('button', { name: 'Start with a failing server' }).press('Enter');
  await expect(status).toHaveText('Loading…');
  await expect(status).toHaveText('Could not load the books.');
  await expect(books).toHaveCount(0);
  const again = screen.getByRole('button', { name: 'Load again' });
  await again.press('Enter');
  await expect(status).toHaveText('Loading…');
  await expect(again).toBeFocused();
  await expect(books).toHaveCount(4);

  await app.getByRole('button', { name: 'Start with no books' }).press('Enter');
  await expect(status).toHaveText('No books yet.');

  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(url);
  expect(await page.title()).toBe(title);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('every solution opens by keyboard without overflow', async ({ page }) => {
  await page.goto(url, { waitUntil: 'networkidle' });
  const summaries = page.getByText('Show a solution');
  await expect(summaries).toHaveCount(9);

  for (const summary of await summaries.all()) await summary.press('Enter');

  await expect(page.locator('app-project-step details[open]')).toHaveCount(9);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test.describe(() => {
  test.use({ javaScriptEnabled: false });

  test('the reading list is readable without JavaScript', async ({ page }) => {
    await page.goto(url);

    await expect(page.getByRole('heading', { level: 1, name: 'Reading list' })).toBeVisible();
    await expect(page.getByText('The app starts here. It needs JavaScript.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What it must do' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ideas to go further' })).toBeVisible();
    for (const summary of await page.getByText('Show a solution').all()) await summary.click();
    await expect(page.locator('app-project-step app-code-sample')).toHaveCount(23);
    await expect(page.locator('app-project-step app-code-sample').last()).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
