/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { MapFilterWait } from './map-filter-wait';
import { BookSearch } from './book-search';

describe('Map, filter, wait: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(MapFilterWait);
    fixture.componentRef.setInput('slug', 'map-filter-wait');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file from its class on, without the import lines.
    const text = readFileSync('src/app/lessons/map-filter-wait/book-search.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('debounceTime(500)');
  });

  async function open() {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(BookSearch);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    await settle();
    return {
      fixture,
      host,
      settle,
      press: async () => {
        host.querySelector('button')!.click();
        await settle();
      },
      text: (selector: string) => host.querySelector(selector)?.textContent?.trim(),
    };
  }

  async function typing() {
    const page = await open();
    return {
      ...page,
      type: async (text: string) => {
        const box = page.host.querySelector('input')!;
        box.value = text;
        box.dispatchEvent(new Event('input'));
        await page.settle();
      },
      lines: () => [...page.host.querySelectorAll('li')].map((li) => li.textContent?.trim()),
    };
  }

  it('adds one line, half a second after the typing stops', async () => {
    const page = await typing();

    for (const text of ['d', 'du', 'dun', 'dune']) {
      await page.type(text);
      await page.settle(100);
    }
    expect(page.lines()).toEqual([]);
    await page.settle(400);

    expect(page.lines()).toEqual(['Searched for “dune”']);
  });

  it('adds nothing for fewer than 3 letters', async () => {
    const page = await typing();

    await page.type(' du ');
    await page.settle(1000);

    expect(page.lines()).toEqual([]);
  });
});
