/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { KeepFiltersInTheUrl } from './keep-filters-in-the-url';
import { Router } from '@angular/router';
import { fruitRouter } from './fruit-routes';

describe('Keep filters in the URL: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(KeepFiltersInTheUrl);
    fixture.componentRef.setInput('slug', 'keep-filters-in-the-url');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/keep-filters-in-the-url/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('fruit-list.ts', '@Component({'),
      source('fruit-routes.ts', 'export const'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('input<string>()');
  });

  async function open(url: string) {
    TestBed.configureTestingModule({ providers: [fruitRouter] });
    const harness = await RouterTestingHarness.create(url);
    const host = harness.routeNativeElement!;
    const fruit = () => [...host.querySelectorAll('li')].map((li) => li.textContent?.trim());
    return { harness, host, fruit };
  }

  it('opens with the filter of the address', async () => {
    const page = await open('/fruit?colour=red');

    expect(page.fruit()).toEqual(['Cherry', 'Strawberry']);
  });

  it('puts the chosen filter in the address', async () => {
    const page = await open('/fruit');
    expect(page.fruit()).toHaveLength(4);
    const router = TestBed.inject(Router);
    const press = async (name: string) => {
      [...page.host.querySelectorAll('a')].find((a) => a.textContent === name)?.click();
      await page.harness.fixture.whenStable();
    };

    await press('Yellow');
    expect([router.url, page.fruit()]).toEqual(['/fruit?colour=yellow', ['Banana', 'Lemon']]);

    await press('All');
    expect(router.url).toBe('/fruit');
    expect(page.fruit()).toHaveLength(4);
  });
});
