/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { ALayoutThatStays } from './a-layout-that-stays';
import { provideRouter } from '@angular/router';
import { shopRoutes } from './shop-routes';

describe('A layout that stays: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ALayoutThatStays);
    fixture.componentRef.setInput('slug', 'a-layout-that-stays');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/a-layout-that-stays/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('shop-layout.ts', '@Component({'),
      source('shop-routes.ts', 'export const'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('children:');
  });

  it('keeps what you typed in the menu when the page changes', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(shopRoutes)] });
    const harness = await RouterTestingHarness.create('/shop/products');
    const host = harness.routeNativeElement!;
    const box = host.querySelector('input')!;
    box.value = 'tea';
    const heading = () => host.querySelector('h2')?.textContent;
    expect(heading()).toBe('Products');

    [...host.querySelectorAll('a')].find((a) => a.textContent === 'About')?.click();
    await harness.fixture.whenStable();

    expect(heading()).toBe('About');
    expect(host.querySelector('input')).toBe(box);
    expect(box.value).toBe('tea');
  });
});
