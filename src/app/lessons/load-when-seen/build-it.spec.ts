/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ChartPage } from './chart-page';
import { LoadWhenSeen } from './load-when-seen';
import { fakeViewport } from './viewport';

describe('Load it when it is seen: the build-it solution', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(LoadWhenSeen);
    fixture.componentRef.setInput('slug', 'load-when-seen');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string) => {
      const text = readFileSync(`src/app/lessons/load-when-seen/${file}`, 'utf8');
      return text.slice(text.indexOf('@Component({')).trim();
    };
    expect(shown).toEqual([source('sales-chart.ts'), source('chart-page.ts')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('@defer (on viewport)');
  });

  it('makes the chart only once its placeholder is scrolled into view', async () => {
    const viewport = fakeViewport(() => false);
    vi.stubGlobal('IntersectionObserver', viewport.Observer);
    const fixture = TestBed.createComponent(ChartPage);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.textContent).toContain('Chart coming');
    expect(host.querySelector('app-sales-chart')).toBeNull();

    viewport.scrollToAll();

    await vi.waitFor(() =>
      expect(host.querySelector('app-sales-chart')?.textContent).toContain('Sales this week'),
    );
    expect(host.textContent).not.toContain('Chart coming');
  });
});
