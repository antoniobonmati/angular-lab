/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { LeaveWithoutLosingChanges } from './leave-without-losing-changes';
import { provideRouter, Router } from '@angular/router';
import { draftRoutes } from './draft-routes';

describe('Leave without losing changes: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(LeaveWithoutLosingChanges);
    fixture.componentRef.setInput('slug', 'leave-without-losing-changes');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/leave-without-losing-changes/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('draft-page.ts', '@Component({'),
      source('draft-routes.ts', 'export const'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('canLeave(): boolean');
  });

  afterEach(() => vi.unstubAllGlobals());

  async function open() {
    const ask = vi.fn(() => false);
    vi.stubGlobal('confirm', ask);
    TestBed.configureTestingModule({ providers: [provideRouter(draftRoutes)] });
    const harness = await RouterTestingHarness.create('/draft');
    const host = harness.routeNativeElement!;
    const box = host.querySelector('textarea')!;
    const type = async (text: string) => {
      box.value = text;
      box.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
    };
    const router = TestBed.inject(Router);
    const leave = async () => {
      host.querySelector('a')!.click();
      await harness.fixture.whenStable();
    };
    return { ask, box, type, leave, router, host, harness };
  }

  it('asks before leaving a change, and Cancel keeps you and your text', async () => {
    const page = await open();
    await page.type('Dear Ana');

    await page.leave();

    expect(page.ask).toHaveBeenCalledOnce();
    expect([page.router.url, page.box.value]).toEqual(['/draft', 'Dear Ana']);
    page.ask.mockReturnValue(true);
    await page.leave();
    expect(page.router.url).toBe('/');
  });

  it('does not ask when nothing changed, or after Save', async () => {
    const page = await open();
    await page.type('Dear Ana');
    page.host.querySelector('button')!.click();

    await page.leave();

    expect(page.ask).not.toHaveBeenCalled();
    expect(page.router.url).toBe('/');
  });
});
