/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Order } from './order';
import { Type } from '@angular/core';
import { YourOwnControl } from './your-own-control';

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

describe('Build your own control: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(YourOwnControl);
    fixture.componentRef.setInput('slug', 'your-own-control');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/your-own-control/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('stepper.ts', '@Component({'),
      source('order.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'readonly value = model(',
    );
  });

  it('stays between 1 and 5, and switches off when sold out', async () => {
    const page = await mount(Order);
    const shown = () => page.find('output').textContent;
    const off = (selector: string) => page.find(selector).getAttribute('aria-disabled');
    expect([shown(), off('.less'), off('.more')]).toEqual(['1', 'true', 'false']);

    await page.click('.less');
    expect(shown()).toBe('1');
    for (let press = 0; press < 6; press++) await page.click('.more');
    expect([shown(), off('.less'), off('.more')]).toEqual(['5', 'false', 'true']);

    await page.click('input[type="checkbox"]');
    expect(page.find<HTMLButtonElement>('.less').disabled).toBe(true);
    expect(page.find<HTMLButtonElement>('.more').disabled).toBe(true);
    await page.click('.less');
    expect(shown()).toBe('5');
    page.host.remove();
  });
});
