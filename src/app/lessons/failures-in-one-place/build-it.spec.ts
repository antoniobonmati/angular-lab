/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { FailuresInOnePlace } from './failures-in-one-place';
import { Loader, loaderProvider } from './loader';

describe('Handle every failure in one place: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(FailuresInOnePlace);
    fixture.componentRef.setInput('slug', 'failures-in-one-place');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/failures-in-one-place/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('loader.ts', '@Service()')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('retry({');
  });

  it('loads on the third try, and never tries a save twice', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [loaderProvider] });
    const fixture = TestBed.createComponent(Loader);
    const host: HTMLElement = fixture.nativeElement;
    const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
    const press = async (name: string) => {
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)?.click();
      await wait(1000);
    };
    const read = () => [...host.querySelectorAll('p')].map((p) => p.textContent?.trim());
    await wait(0);

    await press('Load');
    expect(read()).toEqual(['Loaded.', 'Requests: 3', '']);

    await press('Save');
    expect(read()).toEqual(['', 'Requests: 1', 'Could not save.']);

    await press('Load');
    expect(read()).toEqual(['Loaded.', 'Requests: 3', '']);
  });
});
