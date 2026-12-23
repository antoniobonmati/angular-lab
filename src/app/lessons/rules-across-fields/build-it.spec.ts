/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Register } from './register';
import { Type } from '@angular/core';
import { RulesAcrossFields } from './rules-across-fields';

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

describe('Rules that depend on another field: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(RulesAcrossFields);
    fixture.componentRef.setInput('slug', 'rules-across-fields');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/rules-across-fields/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('register.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('focusBoundControl()');
  });

  it('jumps to the first mistake, and registers once both emails match', async () => {
    const page = await mount(Register);
    const message = (id: string) => page.find(`#${id}`).textContent?.trim();

    await page.click('button');
    expect(document.activeElement).toBe(page.find('#email'));
    expect(message('email-error')).toBe('Write your email.');
    expect(message('repeat-error')).toBe('');

    await page.type('#email', 'ada@example.com');
    await page.click('button');
    expect(document.activeElement).toBe(page.find('#repeat'));
    expect(message('repeat-error')).toBe('The two emails differ.');
    expect(page.find('[role="status"]').textContent).toBe('');

    await page.type('#repeat', 'ada@example.com');
    await page.click('button');
    expect(page.find('[role="status"]').textContent).toBe('Registered.');
    page.host.remove();
  });
});
