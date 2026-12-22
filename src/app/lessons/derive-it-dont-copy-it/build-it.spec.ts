/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { DeriveItDontCopyIt } from './derive-it-dont-copy-it';
import { Expenses } from './expenses';

describe("Derive it, don't copy it: the build-it solution", () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(DeriveItDontCopyIt);
    fixture.componentRef.setInput('slug', 'derive-it-dont-copy-it');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file from its class on, without the import lines.
    const text = readFileSync('src/app/lessons/derive-it-dont-copy-it/expenses.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('computed(');
  });

  it('keeps the total right after every add and remove, without writing it', async () => {
    const fixture = TestBed.createComponent(Expenses);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const summary = () => host.querySelector('p')?.textContent?.trim();
    const press = async (selector: string) => {
      host.querySelector<HTMLButtonElement>(selector)?.click();
      await fixture.whenStable();
    };
    expect(summary()).toBe('2 expenses, total 21');

    await press('.add');
    expect(summary()).toBe('3 expenses, total 24');
    await press('li button');
    expect(summary()).toBe('2 expenses, total 12');
    await press('.add');
    expect(summary()).toBe('3 expenses, total 15');
    expect('set' in fixture.componentInstance.total).toBe(false);
  });
});
