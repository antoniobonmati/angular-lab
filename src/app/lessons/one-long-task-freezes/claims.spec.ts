// What the lesson says about long tasks, checked against the installed version.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

const task = () => new Promise((resolve) => setTimeout(resolve));

describe('Why does one slow task freeze the page?: claims', () => {
  it('does not run a 0 ms timer during microtasks, however many awaits', async () => {
    let fired = false;
    setTimeout(() => (fired = true));

    for (let piece = 0; piece < 100; piece++) await Promise.resolve();

    expect(fired).toBe(false);
    await task();
    expect(fired).toBe(true);
  });

  it('shows a signal set before work only if the task ends first', async () => {
    @Component({ template: '{{ busy() }}' })
    class Page {
      readonly busy = signal(false);
    }
    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    await task();
    const page: HTMLElement = fixture.nativeElement;

    fixture.componentInstance.busy.set(true);
    expect(page.textContent).toBe('false');

    await task();
    expect(page.textContent).toBe('true');
  });
});
