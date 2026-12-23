/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { InputsOutputsTwoWay } from './inputs-outputs-two-way';
import { Settings } from './settings';

describe('Inputs, outputs and two-way values: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(InputsOutputsTwoWay);
    fixture.componentRef.setInput('slug', 'inputs-outputs-two-way');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string) => {
      const text = readFileSync(`src/app/lessons/inputs-outputs-two-way/${file}`, 'utf8');
      return text.slice(text.indexOf('@Component({')).trim();
    };
    expect(shown).toEqual([source('panel.ts'), source('settings.ts')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('model(false)');
  });

  it('opens and closes from both sides, and counts only the changes of the panel', async () => {
    const fixture = TestBed.createComponent(Settings);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const click = async (selector: string) => {
      host.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    const state = () => [
      host.querySelector('app-panel button')?.getAttribute('aria-expanded'),
      host.querySelector('.state')?.textContent,
      host.querySelector('.count')?.textContent,
    ];
    expect(state()).toEqual(['false', 'closed', '0']);

    await click('app-panel button');
    expect(state()).toEqual(['true', 'open', '1']);
    expect(host.textContent).toContain('Panel content');

    await click('.close');
    expect(state()).toEqual(['false', 'closed', '1']);
    expect(host.textContent).not.toContain('Panel content');
  });
});
