import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { findLesson, LEVELS } from '../../curriculum';
import { Progress } from '../../progress';
import { closeDialog, DAY_ONE, DAY_TWO, fakeModalDialogs, planner, text } from './testing';

const url = '/learn/final-project/conference-planner';
const level = LEVELS[2];

// The practice server waits before it answers. With fake timers, waitFor moves the clock itself,
// so what these tests see does not depend on how fast the machine is.
const until = (check: () => void) => vi.waitFor(check, { timeout: 5000, interval: 20 });

async function open() {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const complete = vi.spyOn(TestBed.inject(Progress), 'complete');
  const harness = await RouterTestingHarness.create(url);
  const host = harness.routeNativeElement!;
  document.body.append(harness.fixture.nativeElement);

  const app = () => host.querySelector('section[aria-label="The finished app"]')!;
  const screen = () => app().querySelector('.screen')!;
  const view = planner(screen);
  const { find, control, titles } = view;
  const press = async (name: string) => {
    await until(() => expect(control(name), name).toBeDefined());
    control(name)!.click();
  };
  const shows = (titlesShown: string[]) => until(() => expect(titles()).toEqual(titlesShown));
  const address = () => text(app().querySelector('.address code'));

  return {
    ...view,
    host,
    app,
    screen,
    press,
    shows,
    address,
    complete,
    /** Opens the organiser area and the editor of one talk. */
    edit: async (title: string) => {
      await press('I am an organiser');
      await press('Organiser area');
      await press(`Edit: ${title}`);
      await until(() => expect(find<HTMLInputElement>('#title')?.value).toBe(title));
    },
  };
}

const [signals, forms, router] = DAY_ONE;
const [dayOne, dayTwo] = [DAY_ONE, DAY_TWO];

describe('Conference planner, the finished app', () => {
  let restore: () => void;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'count').mockImplementation(() => undefined);
    restore = fakeModalDialogs();
  });
  afterEach(() => {
    restore();
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
    document.body.replaceChildren();
  });

  it('shows the talks of a day, with their times and speakers', async () => {
    const page = await open();

    await until(() => expect(page.all('app-day-page [role="status"]')).toEqual(['Loading…']));
    expect(page.titles()).toEqual([]);
    await page.shows(dayOne);

    expect(page.all('app-day-page li p').slice(0, 4)).toEqual([
      'Mira Okafor',
      '09:00 to 09:45',
      'Jonas Berg, Lea Sato',
      '10:00 to 10:30',
    ]);
    expect(page.all('app-day-page [role="status"]')).toEqual(['']);
    expect(page.address()).toBe('/days/1');
  });

  it('says a day could not load, and loads it when asked again', async () => {
    const page = await open();
    await page.shows(dayOne);

    await page.press('Day 2');
    await until(() =>
      expect(page.all('app-day-page [role="status"]')).toEqual(['Could not load the talks.']),
    );
    expect(page.titles()).toEqual([]);

    await page.press('Load again');

    await page.shows(dayTwo);
    expect(page.all('app-day-page [role="status"]')).toEqual(['']);
  });

  it('keeps one plan for every page under the planner', async () => {
    const page = await open();
    await page.shows(dayOne);
    expect(page.count()).toBe('In your plan: 0');

    await page.press(`In my plan: ${forms}`);
    await page.press(`In my plan: ${router}`);
    await until(() => expect(page.count()).toBe('In your plan: 2'));
    await page.press('My plan');
    await page.shows([forms, router]);
    expect(page.all('app-plan-page li p')).toContain('Day 1 at 10:00');

    // The organiser area is outside the planner's routes, and the plan is still there after it.
    await page.press('I am an organiser');
    await page.press('Organiser area');
    await page.shows([...dayOne, ...dayTwo]);
    await page.press('Day 1');
    await page.shows(dayOne);

    expect(page.count()).toBe('In your plan: 2');
    expect((page.control(`In my plan: ${forms}`) as HTMLInputElement).checked).toBe(true);
    await page.press(`In my plan: ${forms}`);
    await until(() => expect(page.count()).toBe('In your plan: 1'));
  });

  it('sends a visitor away from the organiser area, and lets an organiser in', async () => {
    const page = await open();
    await page.shows(dayOne);

    await page.press('Organiser area');
    await until(() => expect(page.address()).toBe('/organisers-only'));
    expect(text(page.screen())).toContain('This area is for organisers.');
    expect(page.titles()).toEqual([]);

    await page.press('I am an organiser');
    await page.press('Organiser area');

    await page.shows([...dayOne, ...dayTwo]);
    expect(page.address()).toBe('/organiser');
  });

  it('saves a talk with two speakers', async () => {
    const page = await open();
    await page.edit(signals);
    expect(page.address()).toBe('/organiser/talks/1');

    page.type('#title', 'Signals, one year on');
    await page.press('Add a speaker');
    await until(() => expect(page.find('#speaker-1')).not.toBeNull());
    page.type('#speaker-1', 'Noor Haddad');
    await until(() => expect(page.all('app-talk-editor .note')).toEqual(['']));
    await page.press('Save');
    await until(() => expect(page.all('app-talk-editor [role="status"]')[0]).toBe('Saved.'));
    await page.press('All talks');

    await page.shows(['Signals, one year on', forms, router, ...dayTwo]);
    expect(page.all('app-talk p')[0]).toBe('Mira Okafor, Noor Haddad');
  });

  it('needs at least one speaker, each with a name, and says where', async () => {
    const page = await open();
    await page.edit(signals);
    await until(() => expect(page.all('app-talk-editor .note')).toEqual(['']));

    await page.press('Remove speaker 1');
    await until(() => expect(text(page.screen())).toContain('Add at least one speaker.'));
    expect(document.activeElement).toBe(page.control('Add a speaker'));

    await page.press('Add a speaker');
    await until(() => expect(page.find('#speaker-0')).not.toBeNull());
    await page.press('Save');

    await until(() => expect(document.activeElement).toBe(page.find('#speaker-0')));
    const box = page.find('#speaker-0');
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(box.getAttribute('aria-describedby')).toBe('speaker-error-0');
    expect(text(page.find('#speaker-error-0'))).toBe('Name every speaker.');
    expect(page.all('app-talk-editor [role="status"]')[0]).toBe('');
  });

  it('refuses a title another talk has, even while it is still checking', async () => {
    const page = await open();
    await page.edit(signals);
    await until(() => expect(page.all('app-talk-editor .note')).toEqual(['']));

    page.type('#title', forms.toUpperCase());
    await page.press('Save');
    expect(page.all('app-talk-editor [role="status"]')[0]).toBe('');
    await until(() =>
      expect(page.all('app-talk-editor .note')).toEqual(['Another talk has that title.']),
    );
    await page.press('Save');

    await until(() => expect(document.activeElement).toBe(page.find('#title')));
    expect(page.find('#title').getAttribute('aria-invalid')).toBe('true');
    expect(page.find('#title').getAttribute('aria-describedby')).toBe('title-note');
    await page.press('All talks');
    await page.shows([...dayOne, ...dayTwo]);
  });

  it('changes the length with its own control, from 15 to 90 minutes', async () => {
    const page = await open();
    await page.edit(signals);
    await until(() => expect(page.all('app-talk-editor .note')).toEqual(['']));
    const length = () => text(page.find('app-minutes output'));
    expect(length()).toBe('45 minutes');

    for (let press = 0; press < 5; press++) await page.press('15 minutes more');
    await until(() => expect(length()).toBe('90 minutes'));
    expect(page.control('15 minutes more')!.getAttribute('aria-disabled')).toBe('true');
    for (let press = 0; press < 7; press++) await page.press('15 minutes less');
    await until(() => expect(length()).toBe('15 minutes'));
    expect(page.control('15 minutes less')!.getAttribute('aria-disabled')).toBe('true');

    await page.press('Save');
    await until(() => expect(page.all('app-talk-editor [role="status"]')[0]).toBe('Saved.'));
    await page.press('Day 1');
    await until(() => expect(page.all('app-day-page li p')[1]).toBe('09:00 to 09:15'));
  });

  it('asks in a dialog made from code before clearing the plan', async () => {
    const page = await open();
    await page.shows(dayOne);
    const dialog = () => page.find<HTMLDialogElement>('app-confirm-dialog dialog');

    // Nothing planned, nothing to ask.
    await page.press('My plan');
    await page.press('Clear my plan');
    expect(page.control('Clear my plan')!.getAttribute('aria-disabled')).toBe('true');
    expect(dialog()).toBeNull();

    await page.press('Day 1');
    await page.press(`In my plan: ${forms}`);
    await page.press('My plan');
    await page.shows([forms]);
    // “Keep them”, then Escape, which closes without the value of a button.
    for (const answer of ['no', '']) {
      await page.press('Clear my plan');
      await until(() => expect(dialog()?.open).toBe(true));
      expect(text(dialog().querySelector('p'))).toBe('Remove every talk from your plan?');
      closeDialog(dialog(), answer);
      await until(() => expect(dialog()).toBeNull());
      expect(page.titles()).toEqual([forms]);
    }

    await page.press('Clear my plan');
    await until(() => expect(dialog()?.open).toBe(true));
    closeDialog(dialog(), 'yes');

    await page.shows([]);
    expect(dialog()).toBeNull();
    expect(page.all('app-plan-page [role="status"]')).toEqual(['Your plan is empty.']);
  });

  it('writes each time slot when the talks arrive, and not again when the plan changes', async () => {
    const counted = vi.mocked(console.count);
    const page = await open();
    await page.shows(dayOne);
    const before = counted.mock.calls.filter(([label]) => label === 'timeSlot').length;
    expect(before).toBe(3);

    await page.press(`In my plan: ${signals}`);
    await until(() => expect(page.count()).toBe('In your plan: 1'));

    expect(counted.mock.calls.filter(([label]) => label === 'timeSlot')).toHaveLength(3);
  });
});

describe('Conference planner, the page', () => {
  beforeEach(() => vi.spyOn(console, 'count').mockImplementation(() => undefined));
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('is the final project: the app, what it must do, nine steps and ideas', async () => {
    const page = await open();
    const headings = [...page.host.querySelectorAll('h2')].map(text);

    expect(text(page.host.querySelector('h1'))).toBe('Conference planner');
    expect(headings.slice(0, 2)).toEqual(['The finished app', 'What it must do']);
    expect(page.host.querySelectorAll('app-project-step')).toHaveLength(9);
    expect(headings.at(-1)).toBe('Ideas to go further');
    expect(text(page.app())).toContain('practice server');
    await page.shows(dayOne);
    expect(page.screen().querySelectorAll('h1, h2')).toHaveLength(0);
    expect(page.complete).not.toHaveBeenCalled();
  });

  it('links written lessons in every step, and covers the nine topics before Live', async () => {
    const page = await open();
    const topics = level.groups
      .filter((group) => group.title !== 'Live')
      .flatMap((group) => group.topics)
      .map((topic) => topic.slug);
    expect(topics).toHaveLength(9);

    const linked = [...page.host.querySelectorAll('app-project-step')].map((step) =>
      [...step.querySelectorAll('a[href]')].map((link) => {
        const [, , topic, lesson] = link.getAttribute('href')!.split('/');
        const found = findLesson(topic, lesson);
        expect(text(link), link.getAttribute('href')!).toBe(found?.lesson.title);
        return topic;
      }),
    );

    for (const step of linked) expect(step.length).toBeGreaterThan(0);
    for (const topic of topics) expect(linked.flat()).toContain(topic);
  });
});
