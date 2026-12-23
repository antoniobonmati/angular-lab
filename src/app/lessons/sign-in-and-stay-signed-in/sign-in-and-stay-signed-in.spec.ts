import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { Progress } from '../../progress';
import {
  ACCOUNT,
  fakeAccounts,
  KEEP_TOKEN,
  sendToken,
  Session,
  signedIn,
  TOKEN_KEY,
} from './account';
import { SignInAndStaySignedIn } from './sign-in-and-stay-signed-in';

const slug = 'sign-in-and-stay-signed-in';

async function render() {
  const fixture = TestBed.createComponent(SignInAndStaySignedIn);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  document.body.append(host);
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    fixture,
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''), { timeout: 4000 });
    },
    demo: () => host.querySelector('.demo')?.textContent ?? '',
    held: () => host.querySelector('.stored')?.textContent?.replace(/\s+/g, ' ').trim(),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
  };
}

describe('Sign in and stay signed in', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('asks for a prediction before it runs, with nothing stored', async () => {
    const lesson = await render();

    expect([lesson.runDisabled(), lesson.verdict(), lesson.demo()]).toEqual([true, '', '']);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('asks for the password again after a reload, with the token in memory only', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 0. It is 1.');
    expect(lesson.demo()).toContain('Sign in');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(lesson.held()).toBe('At the last reload, localStorage held no token.');
  });

  it('stays signed in after a reload, with the token in localStorage', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    await vi.waitFor(() => expect(lesson.demo()).toContain('The spare key is under the mat.'));
    expect(localStorage.getItem(TOKEN_KEY)).toBe('made-up-token');
    expect(lesson.held()).toBe('At the last reload, localStorage held made-up-token');

    await lesson.click('.reload');
    await vi.waitFor(() => expect(lesson.demo()).toContain('The spare key is under the mat.'));
  });

  it.each([
    ['the switch changes', (lesson: Awaited<ReturnType<typeof render>>) => lesson.toggle()],
    [
      'the lesson closes',
      async ({ fixture }: Awaited<ReturnType<typeof render>>) => fixture.destroy(),
    ],
    ['the page is left', async () => window.dispatchEvent(new Event('pagehide'))],
  ])('forgets the token, and keeps the progress, when %s', async (_when, leave) => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);
    await lesson.run();
    expect(localStorage.getItem(TOKEN_KEY)).not.toBeNull();

    await leave(lesson);

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem('angular-lab:done')).toContain(slug);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What the lesson and "In depth" say.
describe('Sign in and stay signed in: the claims', () => {
  afterEach(() => {
    localStorage.clear();
    document.cookie = 'XSRF-TOKEN=; max-age=0';
  });

  function app(providers = [provideHttpClient(withInterceptors([sendToken, fakeAccounts]))]) {
    TestBed.configureTestingModule({ providers });
    return TestBed.inject(HttpClient);
  }
  const status = (request: Promise<unknown>) =>
    request.then(
      () => 200,
      (error: { status: number }) => error.status,
    );

  it('gets private notes only with the token the server gave out', async () => {
    const http = app();
    expect(await status(firstValueFrom(http.get('/api/private')))).toBe(401);
    const session = TestBed.inject(Session);
    expect(await status(firstValueFrom(session.signIn(ACCOUNT.name, 'wrong')))).toBe(401);
    expect(session.token()).toBeNull();

    await firstValueFrom(session.signIn(ACCOUNT.name, ACCOUNT.password));

    expect(await status(firstValueFrom(http.get('/api/private')))).toBe(200);
  });

  it('sends the token to its own server only', () => {
    localStorage.setItem(TOKEN_KEY, 'made-up-token');
    TestBed.configureTestingModule({
      providers: [
        { provide: KEEP_TOKEN, useValue: true },
        provideHttpClient(withInterceptors([sendToken])),
        provideHttpClientTesting(),
      ],
    });
    const http = TestBed.inject(HttpClient);
    http.get('/api/private').subscribe();
    http.get('https://elsewhere.example/api/private').subscribe();
    const server = TestBed.inject(HttpTestingController);
    const header = (url: string) => server.expectOne(url).request.headers.get('Authorization');

    expect(header('/api/private')).toBe('Bearer made-up-token');
    expect(header('https://elsewhere.example/api/private')).toBeNull();
  });

  it('sends a visitor without a token to the sign-in page', async () => {
    @Component({ template: '' })
    class Page {}
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'sign-in', component: Page },
          { path: 'notes', component: Page, canActivate: [signedIn] },
        ]),
        provideHttpClient(),
      ],
    });
    const harness = await RouterTestingHarness.create('/notes');

    expect(TestBed.inject(Router).url).toBe('/sign-in');
    TestBed.inject(Session).token.set('anything typed in a console');
    await harness.navigateByUrl('/notes');
    expect(TestBed.inject(Router).url).toBe('/notes');
  });

  it('adds Angular’s XSRF header to a change on its own origin, not to a read', () => {
    document.cookie = 'XSRF-TOKEN=from-the-server';
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpClient);
    http.post('/api/notes', {}).subscribe();
    http.get('/api/private').subscribe();
    const server = TestBed.inject(HttpTestingController);
    const header = (url: string) => server.expectOne(url).request.headers.get('X-XSRF-TOKEN');

    expect(header('/api/notes')).toBe('from-the-server');
    expect(header('/api/private')).toBeNull();
  });
});
