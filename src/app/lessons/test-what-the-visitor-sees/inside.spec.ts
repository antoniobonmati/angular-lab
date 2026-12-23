import { TestBed } from '@angular/core/testing';
import { BrokenBasket } from './basket';

// This one passes, and the button does nothing.
describe('BrokenBasket', () => {
  it('counts what add() adds', () => {
    const basket = TestBed.createComponent(BrokenBasket).componentInstance;

    basket.add();

    expect(basket.count()).toBe(1);
  });
});
