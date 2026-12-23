/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { TransformValuesForDisplay } from './transform-values-for-display';
import { Weather } from './weather';

describe('Transform values for display: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(TransformValuesForDisplay);
    fixture.componentRef.setInput('slug', 'transform-values-for-display');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/transform-values-for-display/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('temperature-pipe.ts', '@Pipe({'),
      source('weather.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('temperature: unit()');
  });

  it('changes all three readings when the unit changes, with a pipe that injects nothing', async () => {
    const fixture = TestBed.createComponent(Weather);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const readings = () => [...host.querySelectorAll('li')].map((item) => item.textContent?.trim());
    const press = async () => {
      host.querySelector('button')!.click();
      await fixture.whenStable();
    };
    expect(readings()).toEqual(['0 °C', '21 °C', '30 °C']);

    await press();
    expect(readings()).toEqual(['32 °F', '70 °F', '86 °F']);
    await press();
    expect(readings()).toEqual(['0 °C', '21 °C', '30 °C']);
    expect(
      readFileSync('src/app/lessons/transform-values-for-display/temperature-pipe.ts', 'utf8'),
    ).not.toContain('inject');
  });
});
