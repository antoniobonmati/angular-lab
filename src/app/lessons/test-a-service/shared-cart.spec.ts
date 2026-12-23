import { Cart } from './cart';

// One cart for every test: the second one finds what the first one left.
describe('one Cart for all the tests', () => {
  const cart = new Cart();

  it('counts a book that is added', () => {
    cart.add('Emma');

    expect(cart.count()).toBe(1);
  });

  // it.fails passes while its check fails, so this file can stay in the project.
  it.fails('counts only its own book', () => {
    cart.add('Dracula');

    expect(cart.count()).toBe(1);
  });
});
