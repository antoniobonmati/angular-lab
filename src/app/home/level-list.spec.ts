import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LEVELS } from '../curriculum';
import { LevelList } from './level-list';

async function render(done: readonly string[]) {
  localStorage.setItem('angular-lab:done', JSON.stringify(done));
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(LevelList);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('li')].map((card) => ({
    note: card.querySelector('small')?.textContent?.replace(/\s+/g, ' ').trim(),
    bar: card.querySelector('progress'),
  }));
}

const lessons = LEVELS.map((level) =>
  level.groups.flatMap((group) => group.topics).flatMap((topic) => topic.lessons),
);

describe('LevelList', () => {
  afterEach(() => localStorage.clear());

  it.each([
    { visitor: 'a new visitor', done: [] },
    { visitor: 'somebody with only lessons that are gone', done: ['gone'] },
  ])('shows no bar to $visitor', async ({ done }) => {
    const cards = await render(done);

    expect(cards.map((card) => card.bar)).toEqual([null, null, null]);
    expect(cards[2].note).toBe(`0 of ${lessons[2].length} lessons done`);
  });

  it('shows a named bar only on the level with a done lesson', async () => {
    const [first, second, deep] = await render([lessons[2][0].slug, 'gone']);

    expect([first.bar, second.bar]).toEqual([null, null]);
    expect(deep.note).toBe(`1 of ${lessons[2].length} lessons done`);
    expect(deep.bar?.getAttribute('aria-label')).toBe('Deep knowledge progress');
    expect(deep.bar?.value).toBe(1);
    expect(deep.bar?.max).toBe(lessons[2].length);
  });
});
