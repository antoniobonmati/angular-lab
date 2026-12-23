/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { draftRoutes, WritePage } from './draft-routes';
import { DraftStore } from './draft-store';
import { ShareAStore } from './share-a-store';

describe('Share a store across child routes: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ShareAStore);
    fixture.componentRef.setInput('slug', 'share-a-store');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its first declaration on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/share-a-store/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('draft-store.ts', '@Service('),
      source('draft-routes.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe('providers: [DraftStore],');
  });

  it('keeps the title from Write to Preview and back', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(draftRoutes)] });
    const harness = await RouterTestingHarness.create('/draft/write');
    const element = () => harness.routeNativeElement!;
    const input = element().querySelector('input')!;
    input.value = 'Angular notes';
    input.dispatchEvent(new Event('input'));

    element().querySelector('a')?.click();
    await harness.fixture.whenStable();
    expect(element().textContent).toContain('Title: Angular notes');

    element().querySelector('a')?.click();
    await harness.fixture.whenStable();
    expect(element().querySelector('input')?.value).toBe('Angular notes');
  });

  it('with the providers moved to the write route, opening Preview empties the page', async () => {
    const [draft] = draftRoutes;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'draft',
            children: draft!.children!.map((child) =>
              child.component === WritePage ? { ...child, providers: [DraftStore] } : child,
            ),
          },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create('/draft/write');

    expect(harness.routeNativeElement).not.toBeNull();

    await expect(harness.navigateByUrl('/draft/preview')).rejects.toThrowError(/NG0201/);

    expect(harness.routeNativeElement).toBeNull();
  });
});
