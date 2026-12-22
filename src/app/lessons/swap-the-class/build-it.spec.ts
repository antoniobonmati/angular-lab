/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { FileLogger, Logger } from './logger';
import { Report } from './report';
import { SwapTheClass } from './swap-the-class';

/** The report with its Save button; `save` presses it, `lines` reads the file. */
async function report() {
  const fixture = TestBed.createComponent(Report);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    lines: () => [...host.querySelectorAll('li')].map((line) => line.textContent),
    save: async () => {
      host.querySelector('button')?.click();
      await fixture.whenStable();
    },
  };
}

describe('Swap the class: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(SwapTheClass);
    fixture.componentRef.setInput('slug', 'swap-the-class');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/swap-the-class/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('logger.ts', '@Service()'),
      source('save-button.ts', '@Component({'),
      source('report.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      '{ provide: Logger, useExisting: FileLogger }',
    );
  });

  it('with the marked provider, pressing Save adds a line to the report', async () => {
    const page = await report();

    await page.save();
    await page.save();

    expect(page.lines()).toEqual(['Report saved', 'Report saved']);
  });

  it('with useClass instead, the button writes to another object', async () => {
    TestBed.overrideComponent(Report, {
      set: { providers: [{ provide: Logger, useClass: FileLogger }] },
    });
    const page = await report();

    await page.save();

    expect(page.lines()).toEqual([]);
  });

  it('with no provider, the button writes to the plain Logger', async () => {
    TestBed.overrideComponent(Report, { set: { providers: [] } });
    const page = await report();

    await page.save();

    expect(page.lines()).toEqual([]);
    expect(TestBed.inject(Logger).lines()).toEqual(['Report saved']);
  });
});
