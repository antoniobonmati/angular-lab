/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { Card } from './card';
import { StylesThatStayHome } from './styles-that-stay-home';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/styles-that-stay-home/${file}`, 'utf8').trim();

const slug = 'styles-that-stay-home';

async function render() {
  const fixture = TestBed.createComponent(StylesThatStayHome);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    fixture,
    host,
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

// The other direction: a parent's rule for its own paragraphs.
@Component({
  imports: [Card],
  template: `
    <p>Mine</p>
    <app-card />
  `,
  styles: `
    p {
      border-top-style: dashed;
    }
  `,
})
class Parent {}

const MARK = 'rgb(246, 198, 91)';
const painted = (p: Element) => getComputedStyle(p).backgroundColor === MARK;
const attribute = (el: Element | null) =>
  el?.getAttributeNames().find((name) => name.startsWith('_ngcontent'));

describe('Styles that stay home', () => {
  // The test page does not load src/styles.css, which defines the highlight colour.
  beforeEach(() => document.documentElement.style.setProperty('--mark', MARK));

  afterEach(() => {
    document.documentElement.style.removeProperty('--mark');
    localStorage.clear();
  });

  it('paints only the paragraph the card wrote, and saves progress', async () => {
    const lesson = await render();
    document.body.append(lesson.host);
    const paragraphs = () => [...lesson.host.querySelectorAll('[stage] app-board p')];

    expect(lesson.runDisabled()).toBe(true);
    expect(paragraphs()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(paragraphs().map(painted)).toEqual([false, false, true]);
    expect(lesson.verdict()).toBe('Right: 1.');
    expect(lesson.done()).toBe(true);
    // The card has styles, so Angular marks its elements and its rule with one attribute. The
    // board has none, so its paragraphs carry no mark.
    const [board, , card] = paragraphs();
    expect(attribute(board!)).toBeUndefined();
    const mark = attribute(card!);
    expect(mark).toBeDefined();
    expect(document.head.textContent).toContain(`p[${mark}]`);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();
    document.body.append(lesson.host);

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. Only 1 does.');
  });

  it('keeps a parent’s rule out of the child too', async () => {
    const fixture = TestBed.createComponent(Parent);
    await fixture.whenStable();
    document.body.append(fixture.nativeElement);
    const paragraphs = [...(fixture.nativeElement as HTMLElement).querySelectorAll('p')];

    expect(paragraphs.map((p) => getComputedStyle(p).borderTopStyle === 'dashed')).toEqual([
      true,
      false,
    ]);
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('card.ts'), source('board.ts')]);
  });
});
