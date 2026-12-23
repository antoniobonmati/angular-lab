/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ReplaceOneProvider } from './replace-one-provider';
import { Greeting, Names } from './greeting';

async function mount<T>(page: Type<T>) {
  const fixture = TestBed.createComponent(page);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const find = <E extends HTMLElement>(selector: string) => host.querySelector<E>(selector)!;
  const text = (selector: string) => find(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const button = (name: string) =>
    [...host.querySelectorAll('button')].find((found) =>
      found.textContent?.trim().startsWith(name),
    )!;
  return { fixture, host, find, text, button };
}

describe('Replace one provider at the right level: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ReplaceOneProvider);
    fixture.componentRef.setInput('slug', 'replace-one-provider');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/replace-one-provider/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('greeting.ts', '@Service()'),
      source('greeting.spec.ts', "describe('Greeting'"),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('overrideComponent');
  });

  // greeting.spec.ts is the solution's own test. These are the two ways done-when says it fails.
  it('still greets Ada with no override, or with the fake at the root', async () => {
    const plain = await mount(Greeting);
    expect(plain.host.textContent).toBe('Hello, Ada');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: Names, useValue: { current: () => 'Test' } }],
    });
    const root = await mount(Greeting);
    expect(root.host.textContent).toBe('Hello, Ada');
  });
});
