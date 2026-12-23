/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import ts from 'typescript';
import { diagnose } from '../describe-your-data/diagnose';
import { AValueThatMayBeMissing } from './a-value-that-may-be-missing';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-value-that-may-be-missing/${file}`, 'utf8').trim();

const slug = 'a-value-that-may-be-missing';

async function render() {
  const fixture = TestBed.createComponent(AValueThatMayBeMissing);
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

@Component({ templateUrl: './handled.html' })
class Handled {
  readonly book = signal<{ title: string; subtitle?: string }>({ title: 'Emma' });
}

describe('A value that may be missing', () => {
  afterEach(() => localStorage.clear());

  it('shows nothing for the missing subtitle, and saves progress', async () => {
    const lesson = await render();
    const drawn = () =>
      [...lesson.host.querySelectorAll('[stage] app-book-card p')].map((p) =>
        p.textContent?.trim(),
      );

    expect(lesson.runDisabled()).toBe(true);
    expect(drawn()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(drawn()).toEqual(['Title: Emma', 'Subtitle:']);
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);
  });

  it('shows the message TypeScript gives for using the missing value', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();
    const line = lesson.code('.why')[0]!;
    const card = source('book-card.ts').replace(/\n}$/, `\n  ${line}\n}`);

    expect(card).toContain('this.book.subtitle.toUpperCase()');
    expect(diagnose(card)).toEqual([
      lesson.host.querySelector('.why .message')?.textContent?.trim(),
    ]);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(1);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. The answer is 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('book-card.ts')]);
  });

  it('handles the missing value the ways the code section shows', async () => {
    const fixture = TestBed.createComponent(Handled);
    const shows = async (subtitle?: string) => {
      fixture.componentInstance.book.set({ title: 'Emma', subtitle });
      await fixture.whenStable();
      return [...fixture.nativeElement.querySelectorAll('p')].map((p) => p.textContent.trim());
    };

    expect(await shows()).toEqual(['No subtitle', '']);
    expect(await shows('A novel')).toEqual(['A novel', 'A NOVEL', 'A NOVEL']);
    expect((await render()).code('.code')).toContain(source('handled.html'));
  });

  it('backs what "In depth" says', () => {
    const found =
      "const books = [{ title: 'Emma' }];\nconst found = books.find((b) => b.title === 'Ulysses');\n";

    expect(diagnose(`${found}export const title = found.title;`)).toEqual([
      "TS18048: 'found' is possibly 'undefined'.",
    ]);
    // "!" silences the build, and the code still fails when it runs.
    const silenced = `${found}export const title = found!.title;`;
    expect(diagnose(silenced)).toEqual([]);
    expect(() => new Function('exports', ts.transpile(silenced, { module: 1 }))({})).toThrow(
      TypeError,
    );
  });
});
