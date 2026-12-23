/// <reference types="node" />
import { readFileSync } from 'node:fs';
import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AlertPanel } from './alert-panel';
import { THEME, Toast } from './toast';
import { TwoInjectorTrees } from './two-injector-trees';

describe('Two injector trees, one lookup: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(TwoInjectorTrees);
    fixture.componentRef.setInput('slug', 'two-injector-trees');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its first declaration on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/two-injector-trees/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('toast.ts', 'export const THEME'),
      source('alert-panel.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      'injector: Injector.create({',
    );
  });

  it('first try, an environment injector: the toast says calm', async () => {
    @Component({
      providers: [{ provide: THEME, useValue: 'calm' }],
      template: '<ng-container #slot />',
    })
    class FirstTry {
      readonly slot = viewChild.required('slot', { read: ViewContainerRef });
      readonly environment = inject(EnvironmentInjector);
    }
    const fixture = TestBed.createComponent(FirstTry);
    await fixture.whenStable();
    const { slot, environment } = fixture.componentInstance;

    slot().createComponent(Toast, {
      environmentInjector: createEnvironmentInjector(
        [{ provide: THEME, useValue: 'alert' }],
        environment,
      ),
    });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Theme: calm');
  });

  it('the solution: the toast says alert', async () => {
    const fixture = TestBed.createComponent(AlertPanel);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    host.querySelector('button')?.click();
    await fixture.whenStable();

    expect(host.textContent).toContain('Theme: alert');
  });
});
