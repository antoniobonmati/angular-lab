/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import ts from 'typescript';
import { diagnose } from './diagnose';
import { DescribeYourData } from './describe-your-data';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/describe-your-data/${file}`, 'utf8').trim();

const slug = 'describe-your-data';

async function render() {
  const fixture = TestBed.createComponent(DescribeYourData);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    click,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict: () => host.querySelector('.why h2')?.textContent?.trim() ?? '',
    done: () => TestBed.inject(Progress).isDone(slug),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((code) =>
        code.textContent?.trim(),
      ),
  };
}

describe('Describe your data', () => {
  afterEach(() => localStorage.clear());

  it('refuses two of the three books and draws the third, and saves progress', async () => {
    const lesson = await render();
    const messages = () =>
      [...lesson.host.querySelectorAll('[stage] .message')].map((el) => el.textContent?.trim());

    expect(lesson.runDisabled()).toBe(true);
    expect(messages()).toEqual([]);
    expect(lesson.host.querySelector('[stage] app-shelf')).toBeNull();
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(messages()).toEqual([
      "TS2322: Type 'string' is not assignable to type 'number'.",
      "TS2741: Property 'pages' is missing in type '{ title: string; }' but required in type 'Book'.",
    ]);
    expect(lesson.host.querySelector('[stage] app-shelf')?.textContent?.trim()).toBe(
      'Emma: -5 pages',
    );
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);
  });

  it('shows the messages TypeScript gives for the code of shelf.ts', async () => {
    const line = "{\n    title: 'Emma',\n    pages: -5,\n  }";
    const written = (book: string) => diagnose(source('shelf.ts').replace(line, book));

    expect(source('shelf.ts')).toContain(line);
    expect(written(line)).toEqual([]);
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();
    expect([
      ...written("{ title: 'Emma', pages: 'many' }"),
      ...written("{ title: 'Emma' }"),
    ]).toEqual(
      [...lesson.host.querySelectorAll('[stage] .message')].map((el) => el.textContent?.trim()),
    );
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(1);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. The build refuses 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('shelf.ts')]);
  });

  it('backs what the lesson says about types', async () => {
    const book = 'interface Book { title: string; pages: number; }';
    const sample = (await render()).code('.code')[0]!;

    expect(
      diagnose(`export class Library { ${sample.slice(sample.indexOf('readonly books'))} }
${sample.slice(0, sample.indexOf('readonly books'))}`),
    ).toEqual([]);
    expect(diagnose("export let pages = 474;\npages = 'many';")).toEqual([
      "TS2322: Type 'string' is not assignable to type 'number'.",
    ]);
    expect(diagnose(`${book}\nexport const read = (book: Book) => book.titel;`)).toEqual([
      "TS2551: Property 'titel' does not exist on type 'Book'. Did you mean 'title'?",
    ]);
    expect(diagnose(`${book}\nexport const data: Book = JSON.parse('{"pages":"many"}');`)).toEqual(
      [],
    );
    expect(diagnose('const book: any = {};\nexport const title = book.titel;')).toEqual([]);
    expect(ts.transpile(`${book}\nconst emma: Book = { title: 'Emma', pages: 1 };`)).not.toContain(
      'Book',
    );
  });
});
