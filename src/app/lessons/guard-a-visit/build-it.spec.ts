/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { editRoutes } from './edit-page';
import { GuardAVisit } from './guard-a-visit';

async function editPage() {
  TestBed.configureTestingModule({ providers: [provideRouter(editRoutes)] });
  const harness = await RouterTestingHarness.create('/edit');
  const element = () => harness.routeNativeElement!;
  return {
    harness,
    router: TestBed.inject(Router),
    type: async (text: string) => {
      const input = element().querySelector('input')!;
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await harness.fixture.whenStable();
    },
    save: async () => {
      element().querySelector('button')?.click();
      await harness.fixture.whenStable();
    },
    leave: async () => {
      element().querySelector('a')?.click();
      await harness.fixture.whenStable();
    },
  };
}

describe('Stop or redirect a visit: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(GuardAVisit);
    fixture.componentRef.setInput('slug', 'guard-a-visit');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/guard-a-visit/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('edit-page.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      'canDeactivate: [unsavedChanges]',
    );
  });

  it('asks before leaving with unsaved text, and Cancel stays', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const page = await editPage();
    await page.type('draft');

    await page.leave();

    expect(confirm).toHaveBeenCalledExactlyOnceWith('Leave without saving?');
    expect(page.router.url).toBe('/edit');
  });

  it('leaves on OK', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const page = await editPage();
    await page.type('draft');

    await page.leave();

    expect(page.router.url).toBe('/');
  });

  it('does not ask after Save', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const page = await editPage();
    await page.type('draft');
    await page.save();

    await page.leave();

    expect(confirm).not.toHaveBeenCalled();
    expect(page.router.url).toBe('/');
  });
});
