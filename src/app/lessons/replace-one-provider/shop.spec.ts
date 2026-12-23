import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { CardClock, Clock, Shell, ShopPage, shopRoutes } from './shop';

const fake: Clock = { says: 'the fake clock' };
const provideFake = { provide: Clock, useValue: fake };

/** Starts the app with a fake Clock at the root, and reads the three clocks. */
async function clocks(routes: Routes = shopRoutes): Promise<(string | null)[]> {
  // Only the routes know ShopPage, so the test names it, for its overrides to reach the card:
  // in imports for overrideProvider(), and here so that it is compiled again for each test.
  TestBed.overrideComponent(ShopPage, {});
  TestBed.configureTestingModule({
    imports: [ShopPage],
    providers: [provideRouter(routes), provideFake],
  });
  const app = TestBed.createComponent(Shell);
  await TestBed.inject(Router).navigateByUrl('/');
  await app.whenStable();
  const page: HTMLElement = app.nativeElement;
  return [...page.querySelectorAll('[data-clock]')].map((clock) => clock.textContent);
}

describe('where a fake Clock reaches', () => {
  it('from the root, only where no nearer provider answers', async () => {
    expect(await clocks()).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the real clock',
    ]);
  });

  it('with overrideComponent(), into the card that provides its own', async () => {
    TestBed.overrideComponent(CardClock, { set: { providers: [provideFake] } });

    expect(await clocks()).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the fake clock',
    ]);
  });

  it('with overrideProvider(), into components but not into a route', async () => {
    TestBed.overrideProvider(Clock, { useValue: fake });

    expect(await clocks()).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the fake clock',
    ]);
  });

  it('with the fake in the route of the test, everywhere', async () => {
    TestBed.overrideComponent(CardClock, { set: { providers: [provideFake] } });
    const [shop] = shopRoutes;

    expect(
      await clocks([{ path: '', providers: [provideFake], component: shop.component }]),
    ).toEqual(['Header: the fake clock', 'Page: the fake clock', 'Card: the fake clock']);
  });
});
