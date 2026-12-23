/// <reference types="node" />
// What the lesson says about order, checked: the code it shows, and when Angular renders.
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { record, withThen, withTimeout } from './demo';
import { EventLoopWhatRunsFirst } from './event-loop-what-runs-first';

const task = () => new Promise((resolve) => setTimeout(resolve));

@Component({ template: '<output>{{ count() }}</output>' })
class Counter {
  readonly count = signal(0);
}

describe('The event loop: what runs first?: claims', () => {
  it('records the same order with real timers', async () => {
    expect(await record(withThen)).toEqual(['script', 'promise', 'timer A', 'after A', 'timer B']);
    expect(await record(withTimeout)).toEqual([
      'script',
      'promise',
      'timer A',
      'timer B',
      'after A',
    ]);
  });

  it('shows the very code it runs', () => {
    const source = readFileSync('src/app/lessons/event-loop-what-runs-first/demo.ts', 'utf8');
    const flat = (text: string) => text.replace(/\n\s+/g, '\n');
    const lesson = TestBed.createComponent(EventLoopWhatRunsFirst).componentInstance as unknown as {
      thenCode: string;
      timeoutCode: string;
    };

    expect(flat(source)).toContain(flat(lesson.thenCode));
    expect(flat(source)).toContain(flat(lesson.timeoutCode));
  });

  it('runs a long chain of microtasks before a 0 ms timer', async () => {
    const lines: string[] = [];
    setTimeout(() => lines.push('timer'));
    let count = 0;
    const next = () => {
      if (++count < 1000) queueMicrotask(next);
      else lines.push('last microtask');
    };
    queueMicrotask(next);

    await task();

    expect(lines).toEqual(['last microtask', 'timer']);
  });

  it('has not rendered a change while the microtasks queued after it run', async () => {
    const fixture = TestBed.createComponent(Counter);
    await fixture.whenStable();
    await task();
    const page: HTMLElement = fixture.nativeElement;

    fixture.componentInstance.count.set(1);
    await Promise.resolve();
    expect(page.textContent).toBe('0');

    await fixture.whenStable();
    expect(page.textContent).toBe('1');
  });
});
