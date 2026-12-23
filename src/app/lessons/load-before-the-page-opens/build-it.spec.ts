/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { LoadBeforeThePageOpens } from './load-before-the-page-opens';
import { Router } from '@angular/router';
import { teamRouter } from './team-routes';

describe('Load before the page opens: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(LoadBeforeThePageOpens);
    fixture.componentRef.setInput('slug', 'load-before-the-page-opens');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/load-before-the-page-opens/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('team-page.ts', 'export const teamResolver'),
      source('team-routes.ts', 'export const'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('resolve:');
  });

  it('stays on the old page for a second, then opens the new one already full', async () => {
    TestBed.configureTestingModule({ providers: [teamRouter] });
    const harness = await RouterTestingHarness.create('/');
    const router = TestBed.inject(Router);
    const names = () => harness.fixture.nativeElement.querySelectorAll('li').length;
    const started = Date.now();

    const opening = router.navigateByUrl('/team');
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect([router.url, names()]).toEqual(['/', 0]);

    await opening;
    await harness.fixture.whenStable();
    expect(Date.now() - started).toBeGreaterThanOrEqual(1000);
    expect([router.url, names()]).toEqual(['/team', 3]);
  });
});
