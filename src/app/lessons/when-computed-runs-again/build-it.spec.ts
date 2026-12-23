/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Checkout } from './checkout';
import { Type } from '@angular/core';
import { WhenComputedRunsAgain } from './when-computed-runs-again';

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

describe('When does a computed run again?: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhenComputedRunsAgain);
    fixture.componentRef.setInput('slug', 'when-computed-runs-again');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/when-computed-runs-again/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('checkout.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'readonly free = computed(',
    );
  });

  it('runs the banner at the start and again only when the total reaches 30', async () => {
    let ran = 0;
    vi.spyOn(console, 'log').mockImplementation((line) => {
      if (line === 'banner ran') ran++;
    });
    const page = await mount(Checkout);
    expect(ran).toBe(1);

    await page.click('button');
    await page.click('button');
    expect(ran).toBe(1);
    expect(page.host.textContent).toContain('Delivery costs 5');

    await page.click('button');
    expect(ran).toBe(2);
    expect(page.host.textContent).toContain('Free delivery');

    await page.click('button');
    expect(ran).toBe(2);
    page.host.remove();
  });
});
