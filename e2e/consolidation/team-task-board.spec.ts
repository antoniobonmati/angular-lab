import { expect, Page, test } from '@playwright/test';

const url = '/learn/consolidation-project/team-task-board';

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/**
 * Notes each column a card is drawn in. A move the server refuses is there for a moment only, so
 * it is recorded as it happens instead of being looked for in time.
 */
const followCard = (page: Page, title: string) =>
  page.evaluate((title) => {
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    const note = () => {
      const card = [...document.querySelectorAll('app-task-column li')].find(
        (item) => item.querySelector('b')?.textContent?.trim() === title,
      );
      const column = card?.closest('app-task-column')?.querySelector('h4')?.textContent ?? '';
      const name = column.replace(/\s*\(\d+\)\s*/, '').trim() || 'gone';
      if (seen.at(-1) !== name) seen.push(name);
    };
    note();
    new MutationObserver(note).observe(document.body, { subtree: true, childList: true });
  }, title);
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);

test('the task board is used by keyboard, and the visitor’s address does not change', async ({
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
  const heading = screen.locator('h3');
  const column = (name: string) =>
    screen
      .locator('app-task-column')
      .filter({ has: page.locator('h4', { hasText: name }) })
      .locator('li b');
  const titles = screen.locator('app-task-column li b');
  const button = (name: string) => screen.getByRole('button', { name, exact: true });
  const link = (name: string) => screen.getByRole('link', { name, exact: true });
  const saving = screen.getByText('Saving…');
  const alert = screen.getByRole('alert');
  await expect(titles).toHaveCount(5);
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  // Move: the keyboard stays with the card, and Tab goes on to its buttons.
  await button('Move to Doing: Paint the fence').press('Enter');
  await expect(column('Doing')).toContainText(['Paint the fence']);
  await expect(screen.locator('#task-1')).toBeFocused();
  await expect(screen.getByText('“Paint the fence” moved to Doing.')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(button('Move to To do: Paint the fence')).toBeFocused();
  await expect(saving).toHaveCount(0);

  // Add: an empty form says what is missing and takes the cursor there.
  await link('New task').press('Enter');
  await expect(heading).toHaveText('New task');
  await expect(heading).toBeFocused();
  await expect(address).toHaveText('/tasks/new');
  await button('Save').press('Enter');
  const titleBox = screen.getByLabel('Title');
  await expect(titleBox).toBeFocused();
  await expect(titleBox).toHaveAccessibleDescription('Enter a title.');
  await expect(screen.getByLabel('Person')).toHaveAccessibleDescription('Choose a person.');
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await page.keyboard.type('Buy stamps');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Cleo');
  await button('Save').press('Enter');
  await expect(address).toHaveText('/');
  await expect(heading).toBeFocused();
  await expect(column('To do')).toContainText(['Buy stamps']);
  await expect(saving).toHaveCount(0);

  // Edit, with the question about unsaved changes: first stay, then leave.
  const questions: string[] = [];
  let leave = false;
  page.on('dialog', (dialog) => {
    questions.push(dialog.message());
    void (leave ? dialog.accept() : dialog.dismiss());
  });
  await link('Edit: Buy stamps').press('Enter');
  await expect(heading).toHaveText('Edit task');
  await titleBox.fill('Buy glue');
  await link('Back to the board').press('Enter');
  await expect.poll(() => questions).toEqual(['Leave without saving?']);
  await expect(titleBox).toHaveValue('Buy glue');
  leave = true;
  await link('Back to the board').press('Enter');
  await expect(column('To do')).toContainText(['Buy stamps']);
  await link('Edit: Buy stamps').press('Enter');
  await titleBox.fill('Buy envelopes');
  await titleBox.press('Enter');
  await expect(column('To do')).toContainText(['Buy envelopes']);
  await expect(saving).toHaveCount(0);
  expect(questions).toHaveLength(2);

  // Delete: the keyboard goes to the column's heading.
  await button('Delete: Buy envelopes').press('Enter');
  await expect(titles).toHaveCount(5);
  await expect(screen.locator('#column-todo')).toBeFocused();

  // Filter by person, and Back restores the filter before.
  await link('Ben').press('Enter');
  await expect(address).toHaveText('/?person=Ben');
  await expect(titles).toHaveText(['Water the plants', 'Sort the post']);
  await link('Ada').press('Enter');
  await expect(titles).toHaveText(['Paint the fence', 'Order new chairs']);
  await app.getByRole('button', { name: 'Back, in the demo' }).press('Enter');
  await expect(address).toHaveText('/?person=Ben');
  await expect(titles).toHaveText(['Water the plants', 'Sort the post']);
  await link('Everyone').press('Enter');
  await expect(titles).toHaveCount(5);

  // Search while typing.
  const search = screen.getByLabel('Search the titles');
  await search.focus();
  await page.keyboard.type('door');
  await expect(address).toHaveText('/?q=door');
  await expect(titles).toHaveText(['Fix the door sign']);
  await expect(search).toBeFocused();
  await search.fill('zzz');
  await expect(screen.getByText('No task matches.')).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await search.fill('');
  await expect(titles).toHaveCount(5);

  // A server that refuses: the change is shown, then undone, and the page says so.
  await app.getByLabel('Make the server refuse changes').press('Space');
  await followCard(page, 'Water the plants');
  await button('Move to Done: Water the plants').press('Enter');
  await expect(alert).toHaveText('The change to “Water the plants” was not saved.');
  expect(await seen(page)).toEqual(['To do', 'Done', 'To do']);
  await expect(screen.locator('#task-2')).toBeFocused();

  await followCard(page, 'Sort the post');
  await button('Delete: Sort the post').press('Enter');
  await expect(alert).toHaveText('“Sort the post” was not deleted.');
  expect(await seen(page)).toEqual(['Done', 'gone', 'Done']);

  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(url);
  expect(await page.title()).toBe(title);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('every solution of the task board opens by keyboard without overflow', async ({ page }) => {
  await page.goto(url, { waitUntil: 'networkidle' });
  const summaries = page.getByText('Show a solution');
  await expect(summaries).toHaveCount(9);

  for (const summary of await summaries.all()) await summary.press('Enter');

  await expect(page.locator('app-project-step details[open]')).toHaveCount(9);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test.describe(() => {
  test.use({ javaScriptEnabled: false });

  test('the task board is readable without JavaScript', async ({ page }) => {
    await page.goto(url);

    await expect(page.getByRole('heading', { level: 1, name: 'Team task board' })).toBeVisible();
    await expect(page.getByText('The app starts here. It needs JavaScript.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What it must do' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ideas to go further' })).toBeVisible();
    for (const summary of await page.getByText('Show a solution').all()) await summary.click();
    await expect(page.locator('app-project-step app-code-sample')).toHaveCount(39);
    await expect(page.locator('app-project-step app-code-sample').last()).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
