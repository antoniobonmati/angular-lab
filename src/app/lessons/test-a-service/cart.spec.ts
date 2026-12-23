import { TestBed } from '@angular/core/testing';
import { Cart } from './cart';

describe('Cart', () => {
  let cart: Cart;

  beforeEach(() => {
    cart = TestBed.inject(Cart);
  });

  it('counts a book that is added', () => {
    cart.add('Emma');

    expect(cart.count()).toBe(1);
  });

  it('counts only its own book', () => {
    cart.add('Dracula');

    expect(cart.count()).toBe(1);
  });
});
