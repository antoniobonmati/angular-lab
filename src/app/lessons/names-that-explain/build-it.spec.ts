/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { NamesThatExplain } from './names-that-explain';
import { CartStore } from './solution/cart-store';

const folder = 'src/app/lessons/names-that-explain/solution';

describe('Names that explain themselves: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the solution and its test exactly as they run', async () => {
    const fixture = TestBed.createComponent(NamesThatExplain);
    fixture.componentRef.setInput('slug', 'names-that-explain');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string) => readFileSync(`${folder}/${file}`, 'utf8').trim();
    expect(shown).toEqual([source('cart-store.ts'), source('cart-store.spec.ts')]);
  });

  it('removes only the book it was asked to remove', () => {
    const cart = TestBed.inject(CartStore);
    cart.add('emma');
    cart.add('dune');

    cart.remove('emma');

    expect(cart.bookIds()).toEqual(['dune']);
  });
});
