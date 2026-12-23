import { expect, Page, test } from '@playwright/test';
import { checkLesson } from './lesson-checks';

const rows = (count: number) => (page: Page) => expect(page.locator('.demo li')).toHaveCount(count);

checkLesson({
  url: '/learn/interfaces-for-everyone/use-it-without-a-mouse',
  title: 'Use it without a mouse',
  switch: 'Make them real buttons',
  problem: {
    answer: 0,
    shows: (page) => expect(page.locator('.demo div.action')).toHaveCount(3),
  },
  fix: {
    answer: 3,
    shows: (page) => expect(page.locator('.demo button.action')).toHaveCount(3),
  },
  text: 'A book has three actions',
});

checkLesson({
  url: '/learn/interfaces-for-everyone/one-layout-every-screen',
  title: 'One layout, every screen',
  switch: 'Let the shelf decide its columns',
  problem: { answer: 3, shows: rows(3) },
  fix: { answer: 1, shows: rows(3) },
  text: 'A shelf shows three books side by side',
});

checkLesson({
  url: '/learn/interfaces-for-everyone/animate-what-enters-and-leaves',
  title: 'Animate what enters and leaves',
  switch: 'Give the row animate.leave',
  problem: { answer: 2, shows: rows(2) },
  // The third row is still there when the answer comes, and goes once it has faded.
  fix: { answer: 3, shows: rows(2) },
  text: 'New books fade into this list',
});

test('the keyboard walks past the divs, and presses the real buttons', async ({ page }) => {
  await page.goto('/learn/interfaces-for-everyone/use-it-without-a-mouse', {
    waitUntil: 'networkidle',
  });
  const run = page.getByRole('button', { name: 'Run it' });
  const said = page.locator('.demo [role="status"]');

  await page.getByRole('radio', { name: '0', exact: true }).check();
  await run.click();
  await expect(page.locator('.why h2')).toHaveText('Right: 0.');
  await run.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.demo .action:focus')).toHaveCount(0);

  await page.getByRole('checkbox', { name: 'Make them real buttons' }).check();
  await page.getByRole('radio', { name: '3', exact: true }).check();
  await expect(run).toBeEnabled();
  await run.press('Enter');
  await expect(page.locator('.why h2')).toHaveText('Right: 3.');
  await expect(run).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.locator('.demo').getByRole('button', { name: 'Read' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(said).toHaveText('You pressed Read.');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(said).toHaveText('You pressed Share.');
});

/** How many of the items are on the first line of a list. */
const columns = (page: Page, items: string) =>
  page.locator(items).evaluateAll((elements) => {
    const tops = elements.map((element) => element.getBoundingClientRect().top);
    return tops.filter((top) => top === tops[0]).length;
  });

test('the recipes solution goes from three columns to two, then one', async ({ page }) => {
  await page.goto('/learn/interfaces-for-everyone/one-layout-every-screen', {
    waitUntil: 'networkidle',
  });
  await page.locator('app-build-it summary').click();

  for (const [width, expected] of [
    [1440, 3],
    [560, 2],
    [390, 1],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => columns(page, 'app-recipes li')).toBe(expected);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  }
});

/** Presses a button and counts the rows a tenth of a second later. */
async function countAfter(page: Page, button: string, items: string): Promise<number> {
  await page.getByRole('button', { name: button }).click();
  await page.waitForTimeout(100);
  return page.locator(items).count();
}

test('a dismissed message of the solution fades before it goes', async ({ page }) => {
  await page.goto('/learn/interfaces-for-everyone/animate-what-enters-and-leaves', {
    waitUntil: 'networkidle',
  });
  await page.locator('app-build-it summary').click();
  const messages = page.locator('app-messages li');
  // A component's element is inline until its styles say otherwise, as lesson 2 says.
  await expect(page.locator('app-messages')).toHaveCSS('display', 'inline');

  await page.getByRole('button', { name: 'Add a message' }).click();
  await expect(messages).toHaveCount(2);
  expect(await countAfter(page, 'Dismiss message 1', 'app-messages li')).toBe(2);
  await expect(messages).toHaveCount(1);
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('rows leave at once, in the demo and in the solution', async ({ page }) => {
    await page.goto('/learn/interfaces-for-everyone/animate-what-enters-and-leaves', {
      waitUntil: 'networkidle',
    });

    await page.getByRole('checkbox', { name: 'Give the row animate.leave' }).check();
    await page.getByRole('radio', { name: '3', exact: true }).check();
    await page.getByRole('button', { name: 'Run it' }).click();
    await expect(page.locator('.why h2')).toHaveText('You said 3. It is 2.');
    await expect(page.locator('.why')).toContainText('nothing on it was animating');

    await page.locator('app-build-it summary').click();
    expect(await countAfter(page, 'Dismiss message 1', 'app-messages li')).toBe(0);
  });
});
