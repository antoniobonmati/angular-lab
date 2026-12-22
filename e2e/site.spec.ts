import { expect, Page, test } from '@playwright/test';

const bodyBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('home answers the opening question by keyboard', async ({ page }) => {
  await page.goto('/');
  // Skip link, home link, theme button, answer 1, answer 2.
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: '2', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.locator('.cast b')).toHaveText(['#1', '#2', '#2']);
  await expect(page.locator('[aria-live="polite"]')).toContainText('Right, two.');
});

test('home has no horizontal overflow', async ({ page }) => {
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);

  await page.getByRole('button', { name: '1', exact: true }).click();
  await expect(page.locator('[aria-live="polite"]')).toContainText('not one');
  expect(await overflow()).toBeLessThanOrEqual(0);
});

test('theme persists after reload with no wrong-theme first paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Dark theme' });
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  const light = await bodyBackground(page);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const dark = await bodyBackground(page);
  expect(dark).not.toBe(light);

  await page.reload();
  await expect(button).toHaveAttribute('aria-pressed', 'true');

  // First paint on its own: no app scripts, and stylesheets that arrive late.
  await page.route('**/*.js', (route) => route.abort());
  await page.route('**/*.css', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.addInitScript(() => {
    const look = () => {
      if (!document.body) return requestAnimationFrame(look);
      document.documentElement.dataset['firstPaint'] = getComputedStyle(
        document.body,
      ).backgroundColor;
      return 0;
    };
    requestAnimationFrame(look);
  });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-first-paint', dark);
});

test('an unknown URL inside the app shows the not-found page and focuses its heading', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    history.pushState(null, '', '/no-such-page');
    dispatchEvent(new PopStateEvent('popstate'));
  });

  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('Page not found');
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle('Page not found · Angular Lab');

  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(heading).toHaveText('One service, three users. How many objects?');
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle('Angular Lab');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the topic list is readable', async ({ page }) => {
    await page.goto('/');
    const topics = page.getByRole('region', { name: 'Topics' });
    for (const title of [
      'Signals',
      'Components',
      'Signal Forms',
      'Dependency injection',
      'Providers',
      'Routing',
      'Async data',
      'Performance',
      'Testing',
      'Final project',
    ]) {
      await expect(topics.getByText(title, { exact: true })).toBeVisible();
    }
    await expect(topics.getByText('Coming soon')).toHaveCount(9);
    await expect(topics.getByRole('link')).toHaveText(['Providers']);
    await expect(topics.locator('a, button, [tabindex]')).toHaveCount(1);
  });
});
