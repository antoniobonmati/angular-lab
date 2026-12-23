/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EventLoopWhatRunsFirst } from './event-loop-what-runs-first';
import { RenderOrder } from './render-order';

async function mount<T>(page: Type<T>) {
  const fixture = TestBed.createComponent(page);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const find = <E extends HTMLElement>(selector: string) => host.querySelector<E>(selector)!;
  const text = (selector: string) => find(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const button = (name: string) =>
    [...host.querySelectorAll('button')].find((found) =>
      found.textContent?.trim().startsWith(name),
    )!;
  return { fixture, host, find, text, button };
}

describe('The event loop: what runs first?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(EventLoopWhatRunsFirst);
    fixture.componentRef.setInput('slug', 'event-loop-what-runs-first');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/event-loop-what-runs-first/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('render-order.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('afterNextRender');
  });

  it('finds the old number in the click and in a microtask, the new one after the render', async () => {
    const page = await mount(RenderOrder);
    // As in a browser, the click is a task of its own.
    await new Promise((resolve) => setTimeout(resolve, 50));

    page.button('Add').click();
    await new Promise((resolve) => setTimeout(resolve, 100));
    await page.fixture.whenStable();

    expect([...page.host.querySelectorAll('li')].map((line) => line.textContent?.trim())).toEqual([
      'in the click: 0',
      'in a microtask: 0',
      'after the render: 1',
    ]);
  });
});
