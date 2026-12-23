/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ContentProjection } from './content-projection';
import { ReportPage } from './report-page';

describe('Let the parent fill the gaps: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ContentProjection);
    fixture.componentRef.setInput('slug', 'content-projection');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string) => {
      const text = readFileSync(`src/app/lessons/content-projection/${file}`, 'utf8');
      return text.slice(text.indexOf('@Component({')).trim();
    };
    expect(shown).toEqual([source('lazy-panel.ts'), source('report-page.ts'), source('chart.ts')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('<ng-template>');
  });

  it('creates the chart only when the section opens, and again each time', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => void 0);
    const fixture = TestBed.createComponent(ReportPage);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const press = async () => {
      host.querySelector('button')!.click();
      await fixture.whenStable();
    };
    expect(log).not.toHaveBeenCalled();

    await press();
    expect(log.mock.calls).toEqual([['Chart created']]);
    expect(host.textContent).toContain('Sales chart');

    await press();
    expect(host.textContent).not.toContain('Sales chart');
    await press();
    expect(log).toHaveBeenCalledTimes(2);
  });
});
