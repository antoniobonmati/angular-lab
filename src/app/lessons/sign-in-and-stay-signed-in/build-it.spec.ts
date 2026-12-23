/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SignInAndStaySignedIn } from './sign-in-and-stay-signed-in';
import { signInRoutes } from './solution/sign-in';

describe('Sign in and stay signed in: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(SignInAndStaySignedIn);
    fixture.componentRef.setInput('slug', 'sign-in-and-stay-signed-in');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync(
      'src/app/lessons/sign-in-and-stay-signed-in/solution/sign-in.ts',
      'utf8',
    );
    expect(shown).toEqual([text.trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('localStorage.getItem');
  });

  /** A new application on the same browser storage, as after a reload. */
  async function open(url: string) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter(signInRoutes)] });
    const harness = await RouterTestingHarness.create(url);
    const page = () => harness.routeNativeElement!;
    return {
      url: () => TestBed.inject(Router).url,
      text: () => page().textContent,
      signIn: async (password: string) => {
        page().querySelector<HTMLInputElement>('[type="password"]')!.value = password;
        page().querySelector('button')!.click();
        await harness.fixture.whenStable();
      },
      signOut: async () => {
        page().querySelector('button')!.click();
        await harness.fixture.whenStable();
      },
    };
  }

  it('asks to sign in, stays signed in after a reload, and forgets on sign out', async () => {
    let app = await open('/secret');
    expect(app.url()).toBe('/sign-in');

    await app.signIn('wrong');
    expect([app.url(), app.text()]).toEqual([
      '/sign-in',
      expect.stringContaining('Wrong name or password.'),
    ]);
    await app.signIn('angular');
    expect(app.url()).toBe('/secret');

    app = await open('/secret');
    expect(app.url()).toBe('/secret');

    await app.signOut();
    expect(app.url()).toBe('/sign-in');
    app = await open('/secret');
    expect(app.url()).toBe('/sign-in');
  });
});
