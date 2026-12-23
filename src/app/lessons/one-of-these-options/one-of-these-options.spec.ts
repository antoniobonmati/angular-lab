/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { diagnose } from '../describe-your-data/diagnose';
import { Order } from './order';
import { OneOfTheseOptions } from './one-of-these-options';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/one-of-these-options/${file}`, 'utf8').trim();

const slug = 'one-of-these-options';

async function render() {
  const fixture = TestBed.createComponent(OneOfTheseOptions);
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

type Status = 'draft' | 'sent' | 'paid';

// Compiling it proves that "@default never" accepts a switch with every case.
@Component({ templateUrl: './every-case.html' })
class EveryCase {
  protected readonly status = signal<Status>('paid');
}

@Component({
  template: `
    @switch (status()) {
      @case ('draft') {
        <p>Not sent yet.</p>
      }
      @default {
        <p>Something else.</p>
      }
    }
  `,
})
class WithDefault {
  protected readonly status = signal<Status>('paid');
}

describe('One of these options', () => {
  afterEach(() => localStorage.clear());

  it('draws no line for the status without a case, and saves progress', async () => {
    const lesson = await render();
    const lines = () =>
      [...lesson.host.querySelectorAll('[stage] app-order p')].map((p) => p.textContent?.trim());

    expect(lesson.runDisabled()).toBe(true);
    expect(lines()).toEqual([]);
    expect(lesson.host.querySelector('[stage] app-order')).toBeNull();
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.host.querySelectorAll('[stage] app-order button').length).toBe(2);
    expect(lines()).toEqual([]);
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    await lesson.click('[stage] app-order button');
    expect(lines()).toEqual(['Waiting for payment.']);
    expect(lesson.verdict()).toBe('Right: 2.');
  });

  it('starts as a draft', async () => {
    const fixture = TestBed.createComponent(Order);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('p').textContent.trim()).toBe('Not sent yet.');
  });

  it('shows the message TypeScript gives for a value that is not on the list', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();
    const line = lesson.code('.why')[0]!;
    const order = source('order.ts').replace(/\n}$/, `\n  ${line}\n}`);

    expect(order).toContain("this.status.set('payed')");
    expect(diagnose(order)).toEqual([
      lesson.host.querySelector('.why .message')?.textContent?.trim(),
    ]);
    // A plain string would accept the typo.
    expect(diagnose(order.replace('signal<Status>', 'signal<string>'))).toEqual([]);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(1);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. The answer is 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('order.ts')]);
  });

  it('draws every case and @default as "In depth" says', async () => {
    const all = TestBed.createComponent(EveryCase);
    const rest = TestBed.createComponent(WithDefault);
    await all.whenStable();
    await rest.whenStable();

    expect(all.nativeElement.textContent.trim()).toBe('Paid. Thank you.');
    expect(rest.nativeElement.textContent.trim()).toBe('Something else.');
    expect((await render()).code('.depth')).toContain(source('every-case.html'));
  });
});
