/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Scores } from './scores';
import { StyleItFromTheOutside } from './style-it-from-the-outside';

describe('Style it from the outside: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(StyleItFromTheOutside);
    fixture.componentRef.setInput('slug', 'style-it-from-the-outside');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string) => {
      const text = readFileSync(`src/app/lessons/style-it-from-the-outside/${file}`, 'utf8');
      return text.slice(text.indexOf('@Component({')).trim();
    };
    expect(shown).toEqual([source('score.ts'), source('scores.ts')]);
  });

  it('makes only the first score bigger', async () => {
    const fixture = TestBed.createComponent(Scores);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const sizes = [...host.querySelectorAll('.score')].map(
      (score) => getComputedStyle(score).fontSize,
    );
    expect(sizes).toEqual(['32px', '16px', '16px']);
  });
});
