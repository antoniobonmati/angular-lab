/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AComponentInsideAComponent } from './a-component-inside-a-component';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-component-inside-a-component/${file}`, 'utf8').trim();

describe('A component inside a component: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AComponentInsideAComponent);
    fixture.componentRef.setInput('slug', 'a-component-inside-a-component');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([
      source('solution/tip/tip.html'),
      source('solution/app.ts'),
      source('solution/app.html'),
    ]);
  });

  it('shows the sentence of tip.html twice', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const sentence = 'Save often and watch the browser.';
    expect(source('solution/tip/tip.html')).toBe(`<p>${sentence}</p>`);
    expect([...host.querySelectorAll('app-tip')].map((tip) => tip.textContent)).toEqual([
      sentence,
      sentence,
    ]);
  });
});
