/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WhatEveryRequestCarries } from './what-every-request-carries';
import { Echo, echoProvider } from './echo';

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

describe('What every request carries: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhatEveryRequestCarries);
    fixture.componentRef.setInput('slug', 'what-every-request-carries');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/what-every-request-carries/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('echo.ts', 'export const PUBLIC')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('setHeaders');
  });

  it('sends the header, except on the request marked public', async () => {
    TestBed.configureTestingModule({ providers: [echoProvider] });
    const page = await mount(Echo);
    const got = () => page.text('[role="status"]');

    page.button('Ask').click();
    await page.fixture.whenStable();
    expect(got()).toBe('The server got: my-app');

    page.button('Ask in public').click();
    await page.fixture.whenStable();
    expect(got()).toBe('The server got: nothing');
  });
});
