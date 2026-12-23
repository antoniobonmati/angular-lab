import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookPage, BrokenBookList } from './shop';

// Each page alone. Both pass, though a link of the list leads nowhere.
describe('the pages of the shop', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('lists the books', async () => {
    const fixture = TestBed.createComponent(BrokenBookList);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Dune');
  });

  it('adds the book to the cart', async () => {
    const fixture = TestBed.createComponent(BookPage);
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('In your cart: 1');
  });
});
