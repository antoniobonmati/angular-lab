/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ShowAValue } from './show-a-value';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/show-a-value/${file}`, 'utf8').trim();

/** The solution's page, with some of the class's values replaced before the first render. */
async function page(values: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(App);
  Object.assign(fixture.componentInstance, values);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    host,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    press: async (name: string) => {
      [...host.querySelectorAll('button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
      await fixture.whenStable();
    },
  };
}

describe('Show a value: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ShowAValue);
    fixture.componentRef.setInput('slug', 'show-a-value');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('shows the total that Angular works out', async () => {
    expect((await page()).text('p')).toEqual(['3 apples cost 12']);
  });

  it('follows the quantity written in the class', async () => {
    expect((await page({ quantity: 5 })).text('p')).toEqual(['5 apples cost 20']);
  });
});
