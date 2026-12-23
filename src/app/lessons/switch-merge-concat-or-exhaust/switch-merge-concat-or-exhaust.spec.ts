import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { catchError, concatMap, mergeMap, of, Subject, switchMap, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { SwitchMergeConcatOrExhaust } from './switch-merge-concat-or-exhaust';

const slug = 'switch-merge-concat-or-exhaust';

async function render() {
  const fixture = TestBed.createComponent(SwitchMergeConcatOrExhaust);
  fixture.componentRef.setInput('slug', slug);
  const host: HTMLElement = fixture.nativeElement;
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  await settle();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  return {
    host,
    settle,
    click,
    pick: (name: string) => click(`[setup] input[value="${name}"]`),
    picked: () => host.querySelector<HTMLInputElement>('[setup] input:checked')?.value,
    press: () => click('.demo button'),
    log: () => [...host.querySelectorAll('.demo li')].map((li) => li.textContent?.trim()),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    waiting: () => host.querySelector('.stage-status')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Switch, merge, concat or exhaust?', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('starts with mergeMap, an empty log and no prediction', async () => {
    const lesson = await render();

    expect([lesson.picked(), lesson.log()]).toEqual(['mergeMap', []]);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
  });

  it.each([
    [
      'mergeMap',
      3,
      [
        'Press 1',
        'Request 1 starts',
        'Press 2',
        'Request 2 starts',
        'Answer 1',
        'Press 3',
        'Request 3 starts',
        'Answer 2',
        'Answer 3',
      ],
    ],
    [
      'concatMap',
      3,
      [
        'Press 1',
        'Request 1 starts',
        'Press 2',
        'Answer 1',
        'Request 2 starts',
        'Press 3',
        'Answer 2',
        'Request 3 starts',
        'Answer 3',
      ],
    ],
    [
      'switchMap',
      1,
      [
        'Press 1',
        'Request 1 starts',
        'Press 2',
        'Request 1 cancelled',
        'Request 2 starts',
        'Press 3',
        'Request 2 cancelled',
        'Request 3 starts',
        'Answer 3',
      ],
    ],
    [
      'exhaustMap',
      2,
      [
        'Press 1',
        'Request 1 starts',
        'Press 2',
        'Answer 1',
        'Press 3',
        'Request 3 starts',
        'Answer 3',
      ],
    ],
  ])('with %s, %i of 3 presses get an answer', async (name, answers, log) => {
    const lesson = await render();
    await lesson.pick(name);
    await lesson.predict(answers);

    await lesson.run();
    expect([lesson.waiting(), lesson.verdict()]).toEqual(['Requests are under way…', '']);
    await lesson.settle(2000);

    expect(lesson.log()).toEqual(log);
    expect(lesson.verdict()).toContain(`Right: ${answers}.`);
    expect([lesson.waiting(), lesson.inert()]).toEqual(['', false]);
  });

  it('lets the visitor press afterwards, through the same operator', async () => {
    const lesson = await render();
    await lesson.pick('exhaustMap');
    await lesson.predict(2);
    await lesson.run();
    await lesson.settle(2000);
    const after = lesson.log().length;

    await lesson.press();
    await lesson.press();
    await lesson.settle(600);

    expect(lesson.log().slice(after)).toEqual([
      'Press 4',
      'Request 4 starts',
      'Press 5',
      'Answer 4',
    ]);
  });

  it('asks for a new prediction, with an empty log, when the operator changes mid-run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(500);

    await lesson.pick('switchMap');
    await lesson.settle(2000);

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect([lesson.log(), lesson.waiting()]).toEqual([[], '']);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(2000);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about flattening.
describe('Switch, merge, concat or exhaust?: the claims', () => {
  it('cancels the HttpClient request that switchMap leaves', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpClient);
    const server = TestBed.inject(HttpTestingController);
    const searches = new Subject<string>();
    searches.pipe(switchMap((q) => http.get(`/api/books?q=${q}`))).subscribe();

    searches.next('em');
    searches.next('emma');

    expect(server.expectOne('/api/books?q=em').cancelled).toBe(true);
    expect(server.expectOne('/api/books?q=emma').cancelled).toBe(false);
  });

  it('leaves a subscription made inside another one open', () => {
    const presses = new Subject<void>();
    const request = new Subject<void>();
    const outer = presses.subscribe(() => request.subscribe());

    presses.next();
    outer.unsubscribe();

    expect(request.observed).toBe(true);
  });

  it('ends the whole stream on an error, unless the request catches it', () => {
    const run = (guarded: boolean) => {
      const presses = new Subject<number>();
      const seen: string[] = [];
      const save = (n: number) => (n === 1 ? throwError(() => new Error('500')) : of(`saved ${n}`));
      presses
        .pipe(concatMap((n) => (guarded ? save(n).pipe(catchError(() => of('failed'))) : save(n))))
        .subscribe({ next: (text) => seen.push(text), error: () => seen.push('stream over') });
      presses.next(1);
      presses.next(2);
      return seen;
    };

    expect(run(false)).toEqual(['stream over']);
    expect(run(true)).toEqual(['failed', 'saved 2']);
  });

  it('can limit how many run at once with the second argument of mergeMap', () => {
    const presses = new Subject<number>();
    const answers: Subject<void>[] = [];
    presses.pipe(mergeMap(() => answers[answers.push(new Subject<void>()) - 1], 2)).subscribe();

    for (const n of [1, 2, 3]) presses.next(n);
    expect(answers).toHaveLength(2);
    answers[0].complete();

    expect(answers).toHaveLength(3);
  });
});
