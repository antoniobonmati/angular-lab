/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Shopping } from './shopping';
import { Type } from '@angular/core';
import { ListsOfFields } from './lists-of-fields';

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

describe('Lists of fields: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ListsOfFields);
    fixture.componentRef.setInput('slug', 'lists-of-fields');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/lists-of-fields/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('shopping.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('applyEach(');
  });

  it('asks for a name, an amount of 1 or more, and at least one line', async () => {
    const page = await mount(Shopping);
    const status = () => page.find('[role="status"]').textContent?.trim();
    /** The message linked to a box, as a screen reader would read it. */
    const said = (selector: string) => {
      const id = page.find(selector).getAttribute('aria-describedby');
      return page.host.querySelector(`#${id}`)?.textContent?.trim();
    };
    const lastRemove = () => [...page.host.querySelectorAll<HTMLButtonElement>('.remove')].at(-1)!;
    expect(status()).toBe('Ready to buy.');

    await page.click('.add');
    expect(said('#item-1')).toBe('Name every item.');
    expect(page.find('#item-1').getAttribute('aria-invalid')).toBe('true');
    expect(said('#item-0')).toBe('');
    expect(status()).toBe('Fix 1 to go.');
    lastRemove().click();
    await page.fixture.whenStable();
    expect(status()).toBe('Ready to buy.');
    expect(document.activeElement).toBe(page.find('.add'));

    await page.type('#amount-0', '0');
    expect(said('#amount-0')).toBe('Ask for at least 1.');
    await page.type('#amount-0', '2');
    expect(status()).toBe('Ready to buy.');
    // An emptied box is null, which min() lets through: required() catches it.
    await page.type('#amount-0', '');
    expect(said('#amount-0')).toBe('Ask for at least 1.');
    expect(status()).toBe('Fix 1 to go.');

    // Half a number, such as “1e”: the browser gives no value, only this flag.
    await page.type('#amount-0', '2');
    const amount = page.find<HTMLInputElement>('#amount-0');
    const validity = vi.spyOn(amount, 'validity', 'get');
    validity.mockReturnValue({ badInput: true } as ValidityState);
    await page.type('#amount-0', '');
    expect(said('#amount-0')).toBe('Write a number.');
    expect(status()).toBe('Fix 1 to go.');
    validity.mockRestore();
    await page.type('#amount-0', '2');
    expect([said('#amount-0'), status()]).toEqual(['', 'Ready to buy.']);

    await page.click('.add');
    await page.click('.remove');
    expect(document.activeElement).toBe(page.find('#item-0'));

    await page.click('.remove');
    expect(page.host.querySelector('input')).toBeNull();
    expect(status()).toBe('Add at least one line.');
    page.host.remove();
  });
});
