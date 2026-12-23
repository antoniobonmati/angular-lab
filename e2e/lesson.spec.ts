import { expect, Page, test } from '@playwright/test';
import { LEVELS, lessonsOf, topicsOf } from './registry';

const lesson = '/learn/providers/how-many-instances';

// The numbers the lesson page shows come from the registry, not from this file.
const deepKnowledge = LEVELS.find((level) => level.slug === 'deep-knowledge')!;
const providers = topicsOf(deepKnowledge).find((topic) => topic.slug === 'providers')!;
const written = providers.lessons.filter((lesson) => lesson.load).length;
const comingSoon = providers.lessons.length - written;

const counts = (page: Page) =>
  page.getByRole('region', { name: 'Injector tree' }).locator('output');
const verdict = (page: Page) => page.locator('.why[aria-live="polite"]');
const run = (page: Page) => page.getByRole('button', { name: 'Run it' });
const addFrom = (page: Page, name: string) =>
  page.getByRole('button', { name: `Add item from ${name}` });

test('the whole lesson works by keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '2', exact: true }).press('Enter');
  await page.getByRole('link', { name: 'See it run' }).press('Enter');

  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('One service, how many instances?');
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle('One service, how many instances? · Angular Lab');
  await expect(run(page)).toBeDisabled();
  await expect(page.getByText('Pick a number first.')).toBeVisible();

  // Both switches, then the prediction.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('switch', { name: 'on the /shop route' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '2' })).toBeChecked();
  await expect(run(page)).toBeEnabled();
  await page.keyboard.press('Tab');
  await expect(run(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(verdict(page)).toContainText('Right: 2.');
  await expect(counts(page)).toHaveText(['0', '0', '0']);

  // The header has its own store; the two panels share one.
  await page.keyboard.press('Tab');
  await expect(addFrom(page, 'Header')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(counts(page)).toHaveText(['1', '0', '0']);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(counts(page)).toHaveText(['1', '1', '1']);
  await page.keyboard.press('Enter');
  await expect(counts(page)).toHaveText(['1', '2', '2']);

  // Back to the route switch: a change asks for a new prediction.
  for (let i = 0; i < 5; i++) await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('switch', { name: 'on the /shop route' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(verdict(page)).toBeEmpty();
  await expect(counts(page)).toHaveCount(0);
  await expect(run(page)).toBeDisabled();

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(run(page)).toBeEnabled();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(verdict(page)).toContainText('Right: 1.');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(counts(page)).toHaveText(['1', '1', '1']);
});

test('the lesson has no horizontal overflow and no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

  await page.goto(lesson, { waitUntil: 'networkidle' });
  expect(await overflow()).toBeLessThanOrEqual(0);

  await page.getByRole('switch', { name: 'in the CartPanel component' }).check();
  await page.getByRole('radio', { name: '3' }).check();
  await run(page).click();
  await expect(verdict(page)).toContainText('Right: 3.');
  await addFrom(page, 'CartPanel A').click();
  await expect(counts(page)).toHaveText(['0', '1', '0']);
  await expect(page.getByText('never asked for')).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('the diagram stops before the code and the text below it', async ({ page }) => {
  await page.goto(lesson, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '2' }).check();
  await run(page).click();
  const diagram = page.getByRole('region', { name: 'Injector tree' });
  const code = page.getByRole('region', { name: 'The code behind it' });

  for (const title of ['The code behind it', 'In depth', 'When two instances are a bug']) {
    await page
      .getByRole('heading', { name: title })
      .evaluate((heading) => heading.scrollIntoView({ block: 'center' }));
    const box = (await diagram.boundingBox())!;
    expect(box.y + box.height, title).toBeLessThanOrEqual((await code.boundingBox())!.y);
  }
});

test('the text after the experiment uses the desktop width in readable lines', async ({ page }) => {
  await page.goto(lesson);
  const code = (await page.getByRole('region', { name: 'The code behind it' }).boundingBox())!;
  const topics = page.locator('app-in-depth section');
  await expect(topics).toHaveCount(7);
  const boxes = await topics.evaluateAll((all) =>
    all.map((topic) => {
      const { x, right } = topic.getBoundingClientRect();
      const text = topic.querySelector('p, li')!.getBoundingClientRect();
      return { x, right, text: text.width };
    }),
  );

  // Two columns on desktop, one on phones; both reach the edges of the code above.
  const desktop = page.viewportSize()!.width > 860;
  expect(new Set(boxes.map((box) => Math.round(box.x))).size).toBe(desktop ? 2 : 1);
  expect(Math.max(...boxes.map((box) => box.right))).toBeCloseTo(code.x + code.width, 0);
  for (const box of boxes) expect(box.text).toBeLessThanOrEqual(720);
});

test('the lookup lines follow the boxes, and appear at once with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(lesson, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '2' }).check();
  await run(page).click();

  // Header to root, and each panel to the route.
  const traces = page.locator('svg path.trace');
  await expect(traces).toHaveCount(3);
  await expect(traces.first()).toHaveCSS('animation-name', 'none');

  // How far the start of CartPanel B's line is from the middle of its box's top edge.
  const gap = () =>
    page.evaluate(() => {
      const box = document.querySelector('[data-node="b"]')!.getBoundingClientRect();
      const path = document.querySelectorAll<SVGPathElement>('svg path.trace')[2]!;
      const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM()!);
      return Math.hypot(start.x - (box.left + box.width / 2), start.y - box.top);
    });
  await expect.poll(gap).toBeLessThan(2);

  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: width < 800 ? 700 : 1000, height });
  await expect.poll(gap).toBeLessThan(2);
});

test('progress shows on the home page and the lesson after a reload', async ({ page }) => {
  await page.goto('/');
  const levels = page.getByRole('region', { name: 'Levels' });
  const topics = page.getByRole('region', { name: 'Topics' });
  // Other topics can have as many lessons, so their cards read the same.
  const providersCard = topics.locator('app-topic-leaf').filter({ hasText: 'Providers' });
  await expect(
    levels.getByText(`0 of ${lessonsOf(deepKnowledge).length} lessons done`),
  ).toBeVisible();
  await levels.getByRole('link', { name: 'Deep knowledge' }).click();
  await expect(
    providersCard.getByText(`0 of ${providers.lessons.length} lessons done`),
  ).toBeVisible();
  await topics.getByRole('link', { name: 'Providers' }).click();

  await page.getByRole('radio', { name: '1' }).check();
  await run(page).click();
  const lessons = page.getByRole('navigation', { name: 'Lessons in Providers' });
  await expect(lessons.getByText('Done', { exact: true })).toBeVisible();

  await page.reload();
  await expect(lessons.getByText('Done', { exact: true })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Deep knowledge' }).click();
  await expect(
    providersCard.getByText(`1 of ${providers.lessons.length} lessons done`),
  ).toBeVisible();
  await page.goto('/');
  await expect(
    levels.getByText(`1 of ${lessonsOf(deepKnowledge).length} lessons done`),
  ).toBeVisible();
});

test('home counts a done lesson and continues with the next one', async ({ page }) => {
  const all = LEVELS.flatMap(topicsOf).flatMap((topic) =>
    topic.lessons.map(({ slug, title, load }) => ({
      url: `/learn/${topic.slug}/${slug}`,
      title,
      load,
    })),
  );
  // The next written lesson after the one done, or else the first written one.
  const at = all.findIndex(({ url }) => url === lesson);
  const next = [...all.slice(at + 1), ...all.slice(0, at)].find(({ load }) => load)!;
  const count = `1 of ${all.length} lessons done`;
  const yours = page.getByRole('region', { name: 'Your progress' });
  const levels = page.getByRole('region', { name: 'Levels' });
  const goOn = yours.getByRole('link', { name: `Continue: ${next.title}` });

  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(yours).toHaveCount(0);
  await expect(levels.getByRole('progressbar')).toHaveCount(0);

  await page.goto(lesson, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '1' }).check();
  await run(page).click();
  await page.getByRole('link', { name: 'Angular Lab' }).click();

  for (const visit of ['first', 'after a reload']) {
    if (visit === 'after a reload') await page.reload();
    await expect(yours.getByText(count), visit).toBeVisible();
    await expect(
      levels.getByRole('progressbar', { name: 'Deep knowledge progress' }),
    ).toBeVisible();
    await expect(levels.getByRole('progressbar')).toHaveCount(1);
    await expect(goOn, visit).toHaveAttribute('href', next.url);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0);

  await goOn.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(next.title);
  await expect(page).toHaveURL(next.url);

  // The topic of the done lesson now opens at its first lesson not done.
  const notDone = providers.lessons.find(({ load, slug }) => load && !lesson.endsWith(`/${slug}`))!;
  await page.goto('/learn/deep-knowledge', { waitUntil: 'networkidle' });
  await page
    .getByRole('region', { name: 'Topics' })
    .getByRole('link', { name: 'Providers' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(notDone.title);
});

test('the lesson list links only the written lessons', async ({ page }) => {
  await page.goto(lesson);
  const lessons = page.getByRole('navigation', { name: 'Lessons in Providers' });

  await expect(lessons.getByRole('link')).toHaveCount(written);
  await expect(lessons.locator('[aria-current="page"]')).toHaveText(
    'One service, how many instances?',
  );
  await expect(lessons.getByText('Coming soon')).toHaveCount(comingSoon);
  await expect(lessons.locator('button, [tabindex]')).toHaveCount(0);
});

// A lesson that is not written yet, for as long as there is one.
const unwritten = LEVELS.flatMap(topicsOf)
  .flatMap(({ slug, lessons }) =>
    lessons.filter((lesson) => !lesson.load).map((lesson) => `/learn/${slug}/${lesson.slug}`),
  )
  .slice(0, 1);

for (const url of [...unwritten, '/learn/routing/how-many-instances', '/learn/no-such-level']) {
  test(`${url} shows the not-found page`, async ({ page }) => {
    const response = await page.goto(url, { waitUntil: 'networkidle' });

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page).toHaveTitle('Page not found · Angular Lab');
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the lesson text is readable', async ({ page }) => {
    await page.goto(lesson);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'One service, how many instances?',
    );
    await expect(page.getByText('Providers, lesson 1')).toBeVisible();
    await expect(page.getByText('A header and two cart panels each call')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'In depth' })).toBeVisible();
    await expect(page.getByText('A service class is a recipe')).toBeVisible();
    await expect(page.getByText('export class CartStore').first()).toBeVisible();
  });

  test('home shows no progress summary', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('region', { name: 'Levels' })).toBeVisible();
    await expect(page.getByText('Your progress', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('progressbar')).toHaveCount(0);
  });

  test('the solution opens and closes without JavaScript', async ({ page }) => {
    await page.goto(lesson);
    const solution = page.locator('app-build-it details');

    await expect(solution).not.toHaveAttribute('open');
    await page.locator('app-build-it summary').click();
    await expect(solution).toHaveAttribute('open');
    await expect(solution.getByText('export class NotesStore')).toBeVisible();
    await page.locator('app-build-it summary').click();
    await expect(solution).not.toHaveAttribute('open');
  });
});
