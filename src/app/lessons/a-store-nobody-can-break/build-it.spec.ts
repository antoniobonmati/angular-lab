/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AStoreNobodyCanBreak } from './a-store-nobody-can-break';
import { Volume } from './volume';
import { VolumeStore } from './volume-store';

describe('A store nobody can break: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AStoreNobodyCanBreak);
    fixture.componentRef.setInput('slug', 'a-store-nobody-can-break');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/a-store-nobody-can-break/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('volume-store.ts', '@Service()'),
      source('volume.ts', '@Component({'),
    ]);
  });

  it('stops at 10 and at 0', async () => {
    const fixture = TestBed.createComponent(Volume);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const press = async (name: string, times: number) => {
      const button = [...host.querySelectorAll('button')].find((b) => b.textContent === name);
      for (let i = 0; i < times; i++) button?.click();
      await fixture.whenStable();
    };
    const level = () => host.querySelector('output')?.textContent;
    expect(level()).toBe('5');

    await press('Louder', 8);
    expect(level()).toBe('10');
    await press('Quieter', 13);
    expect(level()).toBe('0');
  });

  it('does not let anybody set the level', () => {
    const store = TestBed.inject(VolumeStore);

    expect('set' in store.level).toBe(false);
    // @ts-expect-error: the line in "done when" is a compile error
    expect(() => store.level.set(99)).toThrow();
    expect(store.level()).toBe(5);
  });
});
