/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { OneLayoutEveryScreen } from './one-layout-every-screen';
import { Recipes } from './solution';

// The columns need a real layout: e2e/consolidation/interfaces-for-everyone.spec.ts counts them
// at three widths.
describe('One layout, every screen: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested, and runs it', async () => {
    const fixture = TestBed.createComponent(OneLayoutEveryScreen);
    fixture.componentRef.setInput('slug', 'one-layout-every-screen');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync('src/app/lessons/one-layout-every-screen/solution.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('auto-fit');
    expect(host.querySelector('app-build-it app-recipes')).not.toBeNull();
  });

  it('lists three recipes and uses no media query', async () => {
    const fixture = TestBed.createComponent(Recipes);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('li')).toHaveLength(3);
    const text = readFileSync('src/app/lessons/one-layout-every-screen/solution.ts', 'utf8');
    expect(text).not.toContain('@media');
  });
});
