/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { PrivateToTheView } from './private-to-the-view';
import { SearchPage } from './search-page';
import { SearchPanel } from './search-panel';
import { SearchState } from './search-state';

/** The page with its panel; `press` clicks one of the two buttons, `labels` reads both. */
async function searchPage() {
  const fixture = TestBed.createComponent(SearchPage);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const buttons = () => [...host.querySelectorAll('button')];
  return {
    labels: () => buttons().map((button) => button.textContent?.trim()),
    press: async (name: 'inside' | 'projected') => {
      buttons()[name === 'inside' ? 0 : 1]?.click();
      await fixture.whenStable();
    },
  };
}

describe('Private to the view: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(PrivateToTheView);
    fixture.componentRef.setInput('slug', 'private-to-the-view');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/private-to-the-view/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('search-state.ts', '@Service()'),
      source('search-button.ts', '@Component({'),
      source('search-panel.ts', '@Component({'),
      source('search-page.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      'viewProviders: [SearchState],',
    );
  });

  it('step 1, with viewProviders: the two buttons count apart', async () => {
    const page = await searchPage();

    await page.press('inside');
    await page.press('inside');

    expect(page.labels()).toEqual(['Search (2)', 'Search (0)']);
    await page.press('projected');
    expect(page.labels()).toEqual(['Search (2)', 'Search (1)']);
  });

  it('step 2, with providers: they count together', async () => {
    TestBed.overrideComponent(SearchPanel, {
      set: { viewProviders: [], providers: [SearchState] },
    });
    // Angular keeps a child's providers with the parent's compiled view: recompile the page too.
    TestBed.overrideComponent(SearchPage, { add: {} });
    const page = await searchPage();

    await page.press('inside');
    await page.press('projected');

    expect(page.labels()).toEqual(['Search (2)', 'Search (2)']);
  });
});
