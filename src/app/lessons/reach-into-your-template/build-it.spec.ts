/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ReachIntoYourTemplate } from './reach-into-your-template';
import { SearchBar } from './search-bar';

describe('Reach into your own template: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ReachIntoYourTemplate);
    fixture.componentRef.setInput('slug', 'reach-into-your-template');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync('src/app/lessons/reach-into-your-template/search-bar.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('afterRenderEffect');
  });

  it('puts the cursor in the box it opens, and gives focus back on Escape', async () => {
    const fixture = TestBed.createComponent(SearchBar);
    const host: HTMLElement = fixture.nativeElement;
    document.body.append(host);
    await fixture.whenStable();
    const button = host.querySelector('button')!;
    expect(host.querySelector('input')).toBeNull();

    for (let time = 0; time < 2; time++) {
      button.click();
      await fixture.whenStable();
      const box = host.querySelector('input')!;
      expect(document.activeElement).toBe(box);

      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await fixture.whenStable();
      expect(host.querySelector('input')).toBeNull();
      expect(document.activeElement).toBe(button);
    }
    host.remove();
  });
});
