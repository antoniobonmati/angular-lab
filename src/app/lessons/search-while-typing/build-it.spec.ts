/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { SearchWhileTyping } from './search-while-typing';
import { FruitSearch } from './solution/fruit-search';

describe('Search while typing: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(SearchWhileTyping);
    fixture.componentRef.setInput('slug', 'search-while-typing');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync(
      'src/app/lessons/search-while-typing/solution/fruit-search.ts',
      'utf8',
    );
    expect(shown).toEqual([text.trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('resource(');
  });

  it('keeps the old fruit while it searches, and says when nothing matches', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(FruitSearch);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
    };
    const type = async (text: string) => {
      const box = host.querySelector('input')!;
      box.value = text;
      box.dispatchEvent(new Event('input'));
      await settle(0);
    };
    const fruit = () => [...host.querySelectorAll('li')].map((li) => li.textContent?.trim());
    const state = () => host.querySelector('[role="status"]')?.textContent?.trim();
    await settle(0);
    expect([fruit(), state()]).toEqual([[], '']);

    await type('ap');
    expect([fruit(), state()]).toEqual([[], 'Searching…']);
    await settle(500);
    expect([fruit(), state()]).toEqual([['Apple', 'Apricot'], '']);

    await type('apr');
    expect([fruit(), state()]).toEqual([['Apple', 'Apricot'], 'Searching…']);
    await settle(500);
    expect(fruit()).toEqual(['Apricot']);

    await type('xyz');
    await settle(500);
    expect([fruit(), state()]).toEqual([[], 'Nothing matches.']);
  });
});
