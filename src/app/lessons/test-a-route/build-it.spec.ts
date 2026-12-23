/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { TestARoute } from './test-a-route';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { accountRoutes } from './account';

describe('Test a route with its guards: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(TestARoute);
    fixture.componentRef.setInput('slug', 'test-a-route');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/test-a-route/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('account.ts', '@Component({'),
      source('account.spec.ts', "describe('the account"),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'canActivate: [ownerOnly]',
    );
  });

  // account.spec.ts is the solution's own test. Without the guard, its second test fails.
  it('lets another account open once canActivate is removed, as done-when says', async () => {
    const unguarded = accountRoutes.map(({ path, component }) => ({ path, component }));
    TestBed.configureTestingModule({ providers: [provideRouter(unguarded)] });

    await RouterTestingHarness.create('/account/8');

    expect(TestBed.inject(Router).url).toBe('/account/8');
  });
});
