/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { diagnose } from './diagnose';
import { DescribeYourData } from './describe-your-data';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/describe-your-data/${file}`, 'utf8').trim();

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

describe('Describe your data: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(DescribeYourData);
    fixture.componentRef.setInput('slug', 'describe-your-data');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('shows the book', async () => {
    expect((await page()).text('p')).toEqual(['Emma: 474 pages']);
    expect(diagnose(source('solution/app.ts'))).toEqual([]);
  });

  it("is refused with 'many' as the number of pages", () => {
    const changed = source('solution/app.ts').replace('pages: 474', "pages: 'many'");

    expect(diagnose(changed)).toEqual([
      "TS2322: Type 'string' is not assignable to type 'number'.",
    ]);
  });
});
