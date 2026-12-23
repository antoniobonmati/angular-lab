/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ReuseTheSameRules } from './reuse-the-same-rules';
import { Type } from '@angular/core';
import { JoinForm, RenameForm } from './account-forms';

describe('Reuse the same rules: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  async function open<T>(component: Type<T>) {
    const fixture = TestBed.createComponent(component);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const field = (id: string) => host.querySelector<HTMLInputElement>(`#${id}`)!;
    return {
      host,
      field,
      type: async (id: string, value: string) => {
        field(id).value = value;
        field(id).dispatchEvent(new Event('input'));
        await fixture.whenStable();
      },
      leave: async (id: string) => {
        field(id).dispatchEvent(new Event('blur'));
        await fixture.whenStable();
      },
      press: async (selector: string) => {
        host.querySelector<HTMLButtonElement>(selector)!.click();
        await fixture.whenStable();
      },
      errors: () => [...host.querySelectorAll('.error')].map((e) => e.textContent?.trim()),
    };
  }

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ReuseTheSameRules);
    fixture.componentRef.setInput('slug', 'reuse-the-same-rules');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/reuse-the-same-rules/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('account-rules.ts', 'export const'),
      source('account-forms.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('schema<string>');
  });

  it.each([
    ['join-username', JoinForm],
    ['rename-username', RenameForm],
  ])('refuses “ab” with the shared message, once %s is left', async (id, component) => {
    const page = await open(component as Type<unknown>);

    await page.type(id, 'ab');
    expect(page.errors()).toEqual([]);
    await page.leave(id);

    expect(page.errors()).toEqual(['Use at least 3 letters.']);
    await page.type(id, 'ada');
    expect(page.errors()).toEqual([]);
  });

  it('writes the number 3 in one file only', () => {
    const text = (file: string) =>
      readFileSync(`src/app/lessons/reuse-the-same-rules/${file}`, 'utf8');

    expect(text('account-rules.ts').match(/minLength\(/g)).toHaveLength(1);
    expect(text('account-forms.ts')).not.toContain('minLength');
  });
});
