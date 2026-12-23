/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { EditorPage } from './editor-page';
import { WhereTheSearchStops } from './where-the-search-stops';

describe('Where the search starts and stops: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhereTheSearchStops);
    fixture.componentRef.setInput('slug', 'where-the-search-stops');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its first declaration on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/where-the-search-stops/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('hint.ts', 'export const HINT_SIZE'),
      source('toolbar.ts', '@Component({'),
      source('editor-page.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      'inject(HINT_SIZE, { host: true, optional: true })',
    );
  });

  it('Save gets the toolbar’s size; Help, outside it, gets the normal one', async () => {
    const fixture = TestBed.createComponent(EditorPage);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect([...host.querySelectorAll('button')].map((button) => button.title)).toEqual([
      'small hint',
      'normal hint',
    ]);
  });
});
