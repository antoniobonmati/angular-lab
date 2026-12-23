/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Tabs } from './tabs';
import { Type } from '@angular/core';
import { WhereDoesThisStateLive } from './where-does-this-state-live';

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

describe('Where does this state live?: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhereDoesThisStateLive);
    fixture.componentRef.setInput('slug', 'where-does-this-state-live');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/where-does-this-state-live/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('tabs.ts', '@Service(')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'providers: [NoteDraft],',
    );
  });

  it('keeps the note across tabs, and forgets it with the component', async () => {
    const page = await mount(Tabs);
    await page.type('input', 'Buy tea');

    await page.click('.help');
    expect(page.host.querySelector('input')).toBeNull();
    await page.click('.note');
    expect(page.find<HTMLInputElement>('input').value).toBe('Buy tea');
    page.fixture.destroy();

    const again = await mount(Tabs);
    expect(again.find<HTMLInputElement>('input').value).toBe('');
    again.host.remove();
  });
});
