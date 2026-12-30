// What the lesson says about polling, checked against the installed version and the browser.
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { httpResource } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Subject, exhaustMap } from 'rxjs';

const settled = () => new Promise((resolve) => setTimeout(resolve));

describe('Ask again every few seconds: in depth', () => {
  it('exhaustMap ignores an ask while one is still in flight, then takes the next', async () => {
    const ticks = new Subject<number>();
    const gates: Subject<string>[] = [];
    const asked: number[] = [];
    const heard: string[] = [];
    ticks
      .pipe(
        exhaustMap((tick) => {
          asked.push(tick);
          const gate = new Subject<string>();
          gates.push(gate);
          return gate;
        }),
      )
      .subscribe((answer) => heard.push(answer));

    ticks.next(1); // the first ask starts
    ticks.next(2); // dropped: the first ask is still running
    ticks.next(3); // dropped too
    gates[0].next('a');
    gates[0].complete();
    await settled();
    ticks.next(4); // the next ask goes out after the answer landed
    gates[1].next('b');
    gates[1].complete();
    await settled();

    expect(asked).toEqual([1, 4]);
    expect(heard).toEqual(['a', 'b']);
  });

  it('reads visibilityState, which is visible when the page is shown', () => {
    // The values come from the HTML standard; a tab that is not shown reports 'hidden'.
    expect(['visible', 'hidden']).toContain(document.visibilityState);
    expect(document.visibilityState).toBe('visible');
  });

  it('reload() answers false while the resource is already loading', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([])), provideHttpClientTesting()],
    });
    const books = TestBed.runInInjectionContext(() => httpResource<string[]>(() => '/api/list'));
    TestBed.tick();

    expect(books.reload()).toBe(false);
  });

  it('reload() asks for the same request again', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([])), provideHttpClientTesting()],
    });
    const books = TestBed.runInInjectionContext(() => httpResource<string[]>(() => '/api/list'));
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    http.expectOne('/api/list').flush(['old']);
    await settled();

    expect(books.reload()).toBe(true);
    TestBed.tick();
    const again = http.expectOne('/api/list');
    expect(books.isLoading()).toBe(true);
    expect(books.value()).toEqual(['old']); // it stays while the resource asks
    again.flush(['new']);
    await settled();

    expect(books.value()).toEqual(['new']);
    http.verify();
  });
});
