/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { GiveAChildSomeData } from './give-a-child-some-data';
import { NameTag } from './name-tag';
import { PetCard } from './pet-card';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/give-a-child-some-data/${file}`, 'utf8').trim();

const slug = 'give-a-child-some-data';

async function render() {
  const fixture = TestBed.createComponent(GiveAChildSomeData);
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
    click,
    press: async (name: string) => {
      [...host.querySelectorAll<HTMLButtonElement>('[stage] button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
      await fixture.whenStable();
    },
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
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

@Component({ imports: [PetCard], template: '<app-pet-card nmae="Rex" />' })
class Misspelled {}

describe('Give a child some data', () => {
  afterEach(() => localStorage.clear());

  it('draws Rex on one of the three cards, and saves progress', async () => {
    const lesson = await render();
    const cards = () => lesson.text('[stage] app-pet-card');

    expect(lesson.runDisabled()).toBe(true);
    expect(cards()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(cards()).toEqual(['This is Rex.', 'This is dog.', 'This is a secret.']);
    expect(lesson.verdict()).toBe('Right: 1.');
    expect(lesson.done()).toBe(true);

    await lesson.press('Rename the dog');
    expect(cards()).toEqual(['This is Bella.', 'This is dog.', 'This is a secret.']);
    expect(lesson.verdict()).toBe('Right: 1.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(2);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 2. Only 1 does.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('pet-card.ts'), source('pets.ts')]);
  });

  it('works a value out of a required input, as the code section shows', async () => {
    const fixture = TestBed.createComponent(NameTag);
    fixture.componentRef.setInput('name', 'Ana');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.textContent).toBe('ANA');

    fixture.componentRef.setInput('name', 'Ben');
    await fixture.whenStable();

    expect(host.textContent).toBe('BEN');
    expect('set' in fixture.componentInstance.name).toBe(false);
    expect((await render()).code('.code')).toEqual([source('name-tag.ts')]);
  });

  it('takes a misspelled plain attribute without complaint and keeps the default', async () => {
    const fixture = TestBed.createComponent(Misspelled);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toBe('This is a secret.');
  });
});
