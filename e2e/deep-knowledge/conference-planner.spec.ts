import { expect, Page, test } from '@playwright/test';
import { overflow } from './checks';

const url = '/learn/final-project/conference-planner';

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function open(page: Page) {
  const errors = watchConsole(page);
  await page.goto(url, { waitUntil: 'networkidle' });
  const app = page.getByRole('region', { name: 'The finished app' });
  const screen = app.locator('.screen');
  const titles = screen.getByRole('heading', { level: 5 });
  await expect(titles).toHaveCount(3);
  return {
    errors,
    app,
    screen,
    titles,
    address: app.locator('.address code'),
    link: (name: string) => screen.getByRole('link', { name, exact: true }),
    button: (name: string) => screen.getByRole('button', { name, exact: true }),
    box: (name: string) => screen.getByRole('checkbox', { name, exact: true }),
  };
}

const unchanged = async (page: Page, title: string) => {
  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(url);
  expect(await page.title()).toBe(title);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
};

test('a visitor tries a failing day again, and plans talks by keyboard', async ({ page }) => {
  const planner = await open(page);
  const { screen, titles, link, button, box, address } = planner;
  const title = await page.title();
  const count = screen.locator('.count');
  await expect(address).toHaveText('/days/1');
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  await box('In my plan: Forms people can finish').press('Space');
  await expect(count).toHaveText('In your plan: 1');

  // Day 2 fails the first time, and the button is still there to try again.
  await link('Day 2').press('Enter');
  await expect(screen.getByText('Could not load the talks.')).toBeVisible();
  await expect(titles).toHaveCount(0);
  await button('Load again').press('Enter');
  await expect(titles).toHaveCount(3);
  await expect(button('Load again')).toBeFocused();
  await box('In my plan: Pages that wake up').press('Space');
  await expect(count).toHaveText('In your plan: 2');

  // The plan's page is downloaded when it is first opened, and lists both.
  const downloaded = page.waitForRequest((request) => request.url().endsWith('.js'));
  await link('My plan').press('Enter');
  await downloaded;
  await expect(address).toHaveText('/plan');
  await expect(titles).toHaveText(['Forms people can finish', 'Pages that wake up']);
  await expect(screen.getByText('Day 2 at 10:00')).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  // The dialog takes the focus; Escape closes it, keeps the plan and gives the focus back.
  const clear = button('Clear my plan');
  const dialog = page.getByRole('dialog', { name: 'Remove every talk from your plan?' });
  await clear.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Keep them' })).toBeFocused();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(titles).toHaveCount(2);
  await expect(clear).toBeFocused();

  await page.keyboard.press('Enter');
  await dialog.getByRole('button', { name: 'Remove all' }).press('Enter');
  await expect(screen.getByText('Your plan is empty.')).toBeVisible();
  await expect(titles).toHaveCount(0);
  await expect(clear).toBeFocused();

  await unchanged(page, title);
  expect(planner.errors).toEqual([]);
});

test('the organiser area is guarded, and a talk is edited by keyboard', async ({ page }) => {
  const planner = await open(page);
  const { screen, titles, link, button, box, address } = planner;
  const title = await page.title();

  await link('Organiser area').press('Enter');
  await expect(screen.getByRole('heading', { name: 'Organisers only' })).toBeVisible();
  await expect(address).toHaveText('/organisers-only');
  await expect(titles).toHaveCount(0);

  await box('I am an organiser').press('Space');
  await link('Organiser area').press('Enter');
  await expect(address).toHaveText('/organiser');
  await expect(titles).toHaveCount(6);
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  await link('Edit: Signals in a large app').press('Enter');
  await expect(address).toHaveText('/organiser/talks/1');
  const talkTitle = screen.getByLabel('Title');
  await expect(talkTitle).toHaveValue('Signals in a large app');
  const saved = screen.getByText('Saved.');

  // A second speaker.
  await button('Add a speaker').press('Enter');
  await screen.getByLabel('Speaker 2', { exact: true }).press('N');
  await page.keyboard.type('oor Haddad');

  // A title another talk has is refused.
  await talkTitle.fill('Forms people can finish');
  await talkTitle.press('Tab');
  await expect(talkTitle).toHaveAccessibleDescription('Another talk has that title.');
  await expect(talkTitle).toHaveAttribute('aria-invalid', 'true');
  await button('Save').press('Enter');
  await expect(talkTitle).toBeFocused();
  await expect(saved).toHaveCount(0);
  await talkTitle.fill('Signals, one year on');
  await talkTitle.press('Tab');
  await expect(talkTitle).toHaveAccessibleDescription('');

  // The length, with its own control: from 45 to 60 minutes.
  await button('15 minutes more').press('Enter');
  await expect(screen.getByRole('status').filter({ hasText: 'minutes' })).toHaveText('60 minutes');
  await expect(button('15 minutes more')).toBeFocused();
  expect(await overflow(page)).toBeLessThanOrEqual(0);

  await button('Save').press('Enter');
  await expect(saved).toBeVisible();
  await link('All talks').press('Enter');
  await expect(titles.first()).toHaveText('Signals, one year on');
  await expect(screen.getByText('Mira Okafor, Noor Haddad')).toBeVisible();
  await link('Day 1').press('Enter');
  await expect(screen.getByText('09:00 to 10:00')).toBeVisible();

  await unchanged(page, title);
  expect(planner.errors).toEqual([]);
});

test('every solution of the planner opens by keyboard without overflow', async ({ page }) => {
  await page.goto(url, { waitUntil: 'networkidle' });
  const summaries = page.getByText('Show a solution');
  await expect(summaries).toHaveCount(9);

  for (const summary of await summaries.all()) await summary.press('Enter');

  await expect(page.locator('app-project-step details[open]')).toHaveCount(9);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test.describe(() => {
  test.use({ javaScriptEnabled: false });

  test('the conference planner is readable without JavaScript', async ({ page }) => {
    await page.goto(url);

    await expect(page.getByRole('heading', { level: 1, name: 'Conference planner' })).toBeVisible();
    await expect(page.getByText('The app starts here. It needs JavaScript.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What it must do' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ideas to go further' })).toBeVisible();
    for (const summary of await page.getByText('Show a solution').all()) await summary.click();
    const samples = page.locator('app-project-step app-code-sample');
    await expect(samples.first()).toBeVisible();
    await expect(samples.last()).toContainText('lists what the store of its route holds');
    await expect(samples.last()).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
