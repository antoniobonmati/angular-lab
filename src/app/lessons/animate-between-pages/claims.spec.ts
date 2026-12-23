// What "In depth" says about Angular, checked against the installed version.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withViewTransitions } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { fakeViewTransitions } from './fake-view-transitions';

let log: string[];

@Component({ selector: 'app-home', template: 'home' })
class Home {}

@Component({ selector: 'app-next', template: 'next' })
class Next {
  constructor() {
    log.push('new page created');
  }
}

describe('Animate between pages: in depth', () => {
  let fake: ReturnType<typeof fakeViewTransitions>;

  beforeEach(() => {
    log = [];
    fake = fakeViewTransitions();
  });

  afterEach(() => {
    fake.remove();
    vi.restoreAllMocks();
  });

  it('loads the code, then starts the transition, then creates the new page', async () => {
    const start = document.startViewTransition;
    vi.spyOn(document, 'startViewTransition').mockImplementation((update) => {
      log.push('transition started');
      return start.call(document, update);
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: '', component: Home },
            {
              path: 'next',
              loadComponent: async () => {
                log.push('code loaded');
                return Next;
              },
            },
          ],
          withViewTransitions({ skipInitialTransition: true }),
        ),
      ],
    });
    const harness = await RouterTestingHarness.create('/');

    await harness.navigateByUrl('/next');

    expect(log).toEqual(['code loaded', 'transition started', 'new page created']);
  });

  it('logs a skipped transition as an error in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const skipped = new Error('Transition was skipped');
    vi.spyOn(document, 'startViewTransition').mockImplementation((update) => {
      const done = Promise.resolve().then(update as () => Promise<void>);
      const ready = Promise.reject(skipped);
      return { ready, finished: done, updateCallbackDone: done } as unknown as ViewTransition;
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: '', component: Home },
            { path: 'next', component: Next },
          ],
          withViewTransitions({ skipInitialTransition: true }),
        ),
      ],
    });
    const harness = await RouterTestingHarness.create('/');

    await harness.navigateByUrl('/next');

    expect(error).toHaveBeenCalledWith(skipped);
  });
});
