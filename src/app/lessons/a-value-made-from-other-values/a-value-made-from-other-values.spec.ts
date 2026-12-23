/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AValueMadeFromOtherValues } from './a-value-made-from-other-values';
import { Receipt } from './receipt';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-value-made-from-other-values/${file}`, 'utf8').trim();

const slug = 'a-value-made-from-other-values';

async function render() {
  const fixture = TestBed.createComponent(AValueMadeFromOtherValues);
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

async function mount<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return { fixture, component: fixture.componentInstance, text: () => host.textContent };
}

@Component({ template: '{{ tickets() * price }}' })
class InTemplate {
  readonly price = 5;
  readonly tickets = signal(2);
}

describe('A value made from other values', () => {
  afterEach(() => localStorage.clear());

  it('keeps the plain total and works the computed one out again, and saves progress', async () => {
    const lesson = await render();
    const lines = () => lesson.text('[stage] app-tickets p');
    const start = ['Tickets: 2, at 5 euros each', 'Plain field: 10 euros', 'computed(): 10 euros'];

    expect(lesson.runDisabled()).toBe(true);
    expect(lines()).toEqual(start);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(10);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    const after = ['Tickets: 3, at 5 euros each', 'Plain field: 10 euros', 'computed(): 15 euros'];
    expect(lines()).toEqual(after);
    expect(lesson.verdict()).toBe('Right: 10.');
    expect(lesson.done()).toBe(true);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(false);

    await lesson.run();
    expect(lines()).toEqual(after);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(15);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 15. The line shows 10.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('tickets.ts')]);
  });

  it('builds one computed on another, as the code section shows, and cannot be set', async () => {
    const { fixture, component, text } = await mount(Receipt);
    expect(text()).toBe('Pay 10 euros');

    component.tickets.set(3);
    await fixture.whenStable();

    expect(text()).toBe('Pay 15 euros');
    expect('set' in component.total).toBe(false);
    expect('update' in component.total).toBe(false);
    expect((await render()).code('.code')).toEqual([source('receipt.ts')]);
  });

  it('runs only when read, once for all readers until something changes', () => {
    const tickets = signal(2);
    let runs = 0;
    const total = computed(() => {
      runs++;
      return tickets() * 5;
    });

    expect(runs).toBe(0);
    expect([total(), total()]).toEqual([10, 10]);
    expect(runs).toBe(1);
    tickets.set(3);
    expect(runs).toBe(1);
    expect([total(), total()]).toEqual([15, 15]);
    expect(runs).toBe(2);
  });

  it('does not follow a plain field', () => {
    let price = 5;
    const tickets = signal(2);
    const total = computed(() => tickets() * price);
    expect(total()).toBe(10);

    price = 6;

    expect(total()).toBe(10);
  });

  it('refuses to change a signal while working a value out', () => {
    const other = signal(0);
    const total = computed(() => {
      other.set(1);
      return 1;
    });

    expect(() => total()).toThrowError(/NG0600/);
    expect(other()).toBe(0);
  });

  it('also follows a sum written straight in the template', async () => {
    const { fixture, component, text } = await mount(InTemplate);
    expect(text()).toBe('10');

    component.tickets.set(3);
    await fixture.whenStable();

    expect(text()).toBe('15');
  });
});
