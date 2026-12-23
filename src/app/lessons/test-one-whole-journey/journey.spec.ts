import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { shopRoutes } from './shop';

describe('the shop', () => {
  it('lets a visitor put a book from the list in the cart', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(shopRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;
    const press = async (words: string) => {
      const controls = [...page().querySelectorAll<HTMLElement>('a, button')];
      controls.find((control) => control.textContent?.trim() === words)!.click();
      await harness.fixture.whenStable();
    };

    await press('Dune');
    expect(TestBed.inject(Router).url).toBe('/books/1');

    await press('Add to cart');
    expect(page().textContent).toContain('In your cart: 1');
  });
});
