import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { accountRoutes } from './account';

describe('the account route', () => {
  async function visit(url: string): Promise<string> {
    TestBed.configureTestingModule({ providers: [provideRouter(accountRoutes)] });
    await RouterTestingHarness.create(url);
    return TestBed.inject(Router).url;
  }

  it('opens my own account', async () => {
    expect(await visit('/account/7')).toBe('/account/7');
  });

  it('sends me home from another account', async () => {
    expect(await visit('/account/8')).toBe('/');
  });
});
