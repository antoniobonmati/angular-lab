import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { adminRoutes, Session, SignInPage, signedInOnly } from './admin';

describe('the admin area', () => {
  it('the guard, alone, answers /sign-in to a signed-out visitor', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const answer = TestBed.runInInjectionContext(signedInOnly);

    expect(String(answer)).toBe('/sign-in');
  });

  it('a signed-out visit to /admin ends on /sign-in', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(adminRoutes)] });
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/admin', SignInPage);

    expect(TestBed.inject(Router).url).toBe('/sign-in');
  });

  it('a signed-in visit to /admin shows the admin page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(adminRoutes)] });
    TestBed.inject(Session).signedIn.set(true);

    const harness = await RouterTestingHarness.create('/admin');

    expect(harness.routeNativeElement?.textContent).toBe('Admin');
  });
});
