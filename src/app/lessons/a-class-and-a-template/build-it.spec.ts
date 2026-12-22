/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AClassAndATemplate } from './a-class-and-a-template';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-class-and-a-template/${file}`, 'utf8').trim();

/** The solution's page, with some of the class's values replaced before the first render. */
async function page(values: Record<string, string> = {}) {
  const fixture = TestBed.createComponent(App);
  Object.assign(fixture.componentInstance, values);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('h1, p')].map((el) => el.textContent);
}

describe('A class and a template: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AClassAndATemplate);
    fixture.componentRef.setInput('slug', 'a-class-and-a-template');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('shows the name and the food', async () => {
    expect(await page()).toEqual(['Hello, Ada', 'My favourite food is soup.']);
  });

  it('follows the food written in the class', async () => {
    expect(await page({ food: 'rice' })).toEqual(['Hello, Ada', 'My favourite food is rice.']);
  });
});
