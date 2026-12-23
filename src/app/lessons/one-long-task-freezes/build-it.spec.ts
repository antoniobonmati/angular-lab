/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OneLongTaskFreezes } from './one-long-task-freezes';
import { Crunch } from './crunch';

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

describe('Why does one slow task freeze the page?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(OneLongTaskFreezes);
    fixture.componentRef.setInput('slug', 'one-long-task-freezes');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/one-long-task-freezes/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('crunch.ts', 'const PIECES')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('await new Promise');
  });

  it('shows the number climbing and counts a click before the work is done', async () => {
    const page = await mount(Crunch);
    expect(page.text('[role="status"]')).toBe('Done 0 of 20');

    page.button('Start').click();
    await vi.waitFor(() => expect(page.text('[role="status"]')).toMatch(/Done [1-9] of 20/), {
      timeout: 2000,
      interval: 10,
    });
    page.button('Clicked').click();
    await vi.waitFor(() => expect(page.button('Clicked').textContent).toContain('1 times'), {
      interval: 10,
    });
    expect(page.text('[role="status"]')).not.toBe('Done 20 of 20');

    await vi.waitFor(() => expect(page.text('[role="status"]')).toBe('Done 20 of 20'), {
      timeout: 4000,
    });
  });
});
