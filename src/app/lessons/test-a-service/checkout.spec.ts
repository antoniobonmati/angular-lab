import { TestBed } from '@angular/core/testing';
import { Checkout, Prices } from './checkout';

describe('Checkout', () => {
  it('adds up the prices it is given', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: Prices, useValue: { of: () => 5 } }],
    });

    expect(TestBed.inject(Checkout).total(['Emma', 'Dracula'])).toBe(10);
  });
});
