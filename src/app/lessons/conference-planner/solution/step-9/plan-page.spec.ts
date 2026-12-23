import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { PlannerStore } from './planner-store';
import { practiceServer } from './practice-server';

describe('My plan', () => {
  it('lists what the store of its route holds', async () => {
    const store = new PlannerStore();
    store.toggle(2);
    // The route provides the store, so the test gives its own there. One given at the root
    // would never be asked: the route answers first.
    const [planner, ...others] = routes;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { ...planner, providers: [{ provide: PlannerStore, useValue: store }] },
          ...others,
        ]),
        provideHttpClient(withInterceptors([practiceServer])),
      ],
    });

    const harness = await RouterTestingHarness.create('/plan');
    await harness.fixture.whenStable();

    const titles = [...harness.routeNativeElement!.querySelectorAll('h5')];
    expect(titles.map((title) => title.textContent)).toEqual(['Forms people can finish']);
  });
});
