/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ChangeOneItemInAList } from './change-one-item-in-a-list';
import { Shopping } from './shopping';

describe('Change one item in a list: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ChangeOneItemInAList);
    fixture.componentRef.setInput('slug', 'change-one-item-in-a-list');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file from its class on, without the import lines.
    const text = readFileSync('src/app/lessons/change-one-item-in-a-list/shopping.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
  });

  it('raises the pressed item and the total by one, and leaves the other items alone', async () => {
    const fixture = TestBed.createComponent(Shopping);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const rows = () => [...host.querySelectorAll('li span')].map((row) => row.textContent?.trim());
    const total = () => host.querySelector('p')?.textContent?.trim();
    expect(rows()).toEqual(['Eggs: 1', 'Rice: 1']);
    expect(total()).toBe('Total: 2');
    const rice = fixture.componentInstance.items()[1];

    host.querySelector<HTMLButtonElement>('li button')?.click();
    await fixture.whenStable();

    expect(rows()).toEqual(['Eggs: 2', 'Rice: 1']);
    expect(total()).toBe('Total: 3');
    expect(fixture.componentInstance.items()[1]).toBe(rice);
  });
});
