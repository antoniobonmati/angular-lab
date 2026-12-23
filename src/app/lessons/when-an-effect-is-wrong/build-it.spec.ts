/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Note } from './note';
import { Type } from '@angular/core';
import { WhenAnEffectIsWrong } from './when-an-effect-is-wrong';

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

describe('When an effect is the wrong tool: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhenAnEffectIsWrong);
    fixture.componentRef.setInput('slug', 'when-an-effect-is-wrong');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/when-an-effect-is-wrong/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('note.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('effect(');
  });

  it('saves the note, counts every edit, and brings the note back', async () => {
    const page = await mount(Note);
    await page.type('textarea', 'Buy tea');
    await page.type('textarea', 'Buy tea today');

    expect(localStorage.getItem('note')).toBe('Buy tea today');
    expect(page.host.querySelector('p')?.textContent).toBe('Edits: 2');
    page.host.remove();

    const again = await mount(Note);
    expect(again.find<HTMLTextAreaElement>('textarea').value).toBe('Buy tea today');
    expect(again.host.querySelector('p')?.textContent).toBe('Edits: 0');
    again.host.remove();
  });
});
