/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Faq } from './faq';
import { WhenShouldOneComponentBecomeTwo } from './when-should-one-component-become-two';

describe('When should one component become two: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhenShouldOneComponentBecomeTwo);
    fixture.componentRef.setInput('slug', 'when-should-one-component-become-two');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string) => {
      const text = readFileSync(
        `src/app/lessons/when-should-one-component-become-two/${file}`,
        'utf8',
      );
      return text.slice(text.indexOf('@Component({')).trim();
    };
    expect(shown).toEqual([source('faq-item.ts'), source('faq.ts')]);
  });

  it('opens only the question that was pressed', async () => {
    const fixture = TestBed.createComponent(Faq);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const answers = () =>
      [...host.querySelectorAll('app-faq-item')].map((item) => !!item.querySelector('p'));
    const press = async (index: number) => {
      host.querySelectorAll('button')[index]?.click();
      await fixture.whenStable();
    };
    expect(answers()).toEqual([false, false, false]);

    await press(0);
    expect(answers()).toEqual([true, false, false]);
    expect(host.querySelector('button')?.getAttribute('aria-expanded')).toBe('true');

    await press(2);
    expect(answers()).toEqual([true, false, true]);
    await press(0);
    expect(answers()).toEqual([false, false, true]);
  });
});
