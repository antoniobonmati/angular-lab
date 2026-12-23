/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { FindWhatIsSlowFirst } from './find-what-is-slow-first';
import { LabelledList } from './labelled-list';

describe('Find what is slow first: the build-it solution', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(FindWhatIsSlowFirst);
    fixture.componentRef.setInput('slug', 'find-what-is-slow-first');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync('src/app/lessons/find-what-is-slow-first/labelled-list.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('const DRINKS')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('computed(');
  });

  it('counts label while the list first appears, and not when the button is pressed', async () => {
    const count = vi.spyOn(console, 'count').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(LabelledList);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const selected = () => host.querySelector('[aria-current="true"]')?.textContent?.trim();
    expect(count.mock.calls).toEqual([['label'], ['label'], ['label']]);
    expect(selected()).toBe('Tea: 2 €');

    host.querySelector('button')!.click();
    await fixture.whenStable();

    expect(selected()).toBe('Coffee: 3 €');
    expect(count).toHaveBeenCalledTimes(3);
  });
});
