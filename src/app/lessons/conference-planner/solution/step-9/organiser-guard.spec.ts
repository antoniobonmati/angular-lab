import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Organiser } from './organiser';
import { practiceServer } from './practice-server';

describe('the organiser area', () => {
  async function visit(signedIn: boolean): Promise<string> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([practiceServer])),
      ],
    });
    TestBed.inject(Organiser).signedIn.set(signedIn);
    await RouterTestingHarness.create('/organiser');
    return TestBed.inject(Router).url;
  }

  it('sends a visitor away', async () => {
    expect(await visit(false)).toBe('/organisers-only');
  });

  it('lets an organiser in', async () => {
    expect(await visit(true)).toBe('/organiser');
  });
});
