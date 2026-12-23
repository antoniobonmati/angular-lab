/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './solution/app.routes';
import { WhatMayImportWhat } from './what-may-import-what';

const folder = 'src/app/lessons/what-may-import-what/solution';
const source = (file: string) => readFileSync(`${folder}/${file}`, 'utf8').trim();
const files = [
  'shared/cart-store.ts',
  'catalogue/book-list.ts',
  'cart/cart-page.ts',
  'app.routes.ts',
];

describe('What may import what?: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhatMayImportWhat);
    fixture.componentRef.setInput('slug', 'what-may-import-what');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual(files.map((file) => `// ${file}\n${source(file)}`));
  });

  it('adds a book in the catalogue and counts it on the cart page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;

    page().querySelector('button')!.click();
    await harness.navigateByUrl('/cart');

    expect(page().textContent?.trim()).toBe('Books in your cart: 1');
  });

  it('lets only the routes name a file in cart/', () => {
    const importers = files.filter(
      (file) => !file.startsWith('cart/') && /['/]cart\/[\w-]+'/.test(source(file)),
    );

    expect(importers).toEqual(['app.routes.ts']);
  });
});
