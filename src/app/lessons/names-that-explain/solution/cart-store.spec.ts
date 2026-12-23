import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart-store';

describe('CartStore', () => {
  it('removes a book from the cart', () => {
    const cart = TestBed.inject(CartStore);
    cart.add('emma');

    cart.remove('emma');

    expect(cart.bookIds()).toEqual([]);
  });
});
