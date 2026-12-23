/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { helpRoutes } from './help-routes';
import { LazyRoutes } from './lazy-routes';

describe('Load a route only when needed: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(LazyRoutes);
    fixture.componentRef.setInput('slug', 'lazy-routes');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/lazy-routes/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('help-page.ts', '@Component({'),
      source('help-routes.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      "loadComponent: () => import('./help-page')",
    );
  });

  it('shows Help, and loads it once for two visits', async () => {
    const load = vi.spyOn(helpRoutes[1]!, 'loadComponent');
    TestBed.configureTestingModule({ providers: [provideRouter(helpRoutes)] });
    const harness = await RouterTestingHarness.create('/');
    expect(load).not.toHaveBeenCalled();

    await harness.navigateByUrl('/help');
    expect(harness.routeNativeElement?.textContent).toContain('How can we help?');
    await harness.navigateByUrl('/');
    await harness.navigateByUrl('/help');

    expect(load).toHaveBeenCalledTimes(1);
    load.mockRestore();
  });
});
