// What the lesson says about testing routes, checked against the installed version.
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

@Component({ template: 'home' })
class Home {}

@Component({ template: 'user {{ id() }}' })
class User {
  readonly id = input<string>();
}

const routes: Routes = [
  { path: '', component: Home },
  { path: 'users/:id', loadComponent: async () => User },
  { path: 'closed', component: Home, canActivate: [() => false] },
  { path: 'resolved', component: User, resolve: { id: () => '9' } },
];

async function start(...features: Parameters<typeof provideRouter>[1][]) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes, ...features)] });
  return RouterTestingHarness.create('/');
}

describe('Test a route with its guards: in depth', () => {
  it('runs lazy loads, and shows the page on screen', async () => {
    const harness = await start(withComponentInputBinding());

    await harness.navigateByUrl('/users/7', User);

    expect(harness.routeNativeElement?.textContent).toBe('user 7');
  });

  it('runs resolvers', async () => {
    const harness = await start(withComponentInputBinding());

    await harness.navigateByUrl('/resolved', User);

    expect(harness.routeNativeElement?.textContent).toBe('user 9');
  });

  it('gives no input without withComponentInputBinding()', async () => {
    const harness = await start();

    await harness.navigateByUrl('/users/7');

    expect(harness.routeNativeElement?.textContent).toBe('user ');
  });

  it('fails when another component is activated', async () => {
    const harness = await start();

    await expect(harness.navigateByUrl('/users/7', Home)).rejects.toThrow(/Unexpected/);
  });

  it('allows one harness per test', async () => {
    await start();

    await expect(RouterTestingHarness.create()).rejects.toThrow(/one harness/);
  });

  it('stays where it was when a guard says false', async () => {
    const harness = await start();

    await harness.navigateByUrl('/closed');

    expect(TestBed.inject(Router).url).toBe('/');
  });
});
