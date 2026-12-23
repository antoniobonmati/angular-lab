/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Shirt } from './shirt';
import { Type } from '@angular/core';
import { ChoiceThatResets } from './choice-that-resets';

async function mount<T>(page: Type<T>) {
  const fixture = TestBed.createComponent(page);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const find = <E extends HTMLElement>(selector: string) => host.querySelector<E>(selector)!;
  return {
    fixture,
    host,
    find,
    click: async (selector: string) => {
      find(selector).click();
      await fixture.whenStable();
    },
    type: async (selector: string, value: string) => {
      const box = find<HTMLInputElement>(selector);
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
  };
}

describe('A choice that resets when its list changes: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ChoiceThatResets);
    fixture.componentRef.setInput('slug', 'choice-that-resets');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/choice-that-resets/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('shirt.ts', 'const SHIRTS')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('linkedSignal');
  });

  it('keeps a size the next shirt has, and picks the first one otherwise', async () => {
    const page = await mount(Shirt);
    const picked = () => page.host.querySelector('[aria-pressed="true"]')?.textContent?.trim();
    const size = (name: string) =>
      [...page.host.querySelectorAll<HTMLButtonElement>('.size')]
        .find((button) => button.textContent?.trim() === name)!
        .click();
    expect(picked()).toBe('S');

    size('L');
    await page.click('.next');
    expect(picked()).toBe('L');

    size('XL');
    await page.click('.next');
    expect(picked()).toBe('S');
    page.host.remove();
  });
});
