/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Signup } from './signup';
import { Type } from '@angular/core';
import { AFormIsASignal } from './a-form-is-a-signal';

async function mount<T>(page: Type<T>) {
  const fixture = TestBed.createComponent(page);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const find = <E extends HTMLElement>(selector: string) => host.querySelector<E>(selector)!;
  return {
    fixture,
    host,
    find,
    click: async (selector: string) => {
      find(selector).click();
      await fixture.whenStable();
    },
    type: async (selector: string, value: string) => {
      const box = find<HTMLInputElement>(selector);
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
  };
}

describe('A form is a signal: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AFormIsASignal);
    fixture.componentRef.setInput('slug', 'a-form-is-a-signal');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/a-form-is-a-signal/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('signup.ts', 'const START')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('form(this.model)');
  });

  it('follows every change in the JSON, and Reset brings the start back', async () => {
    const page = await mount(Signup);
    const json = () => JSON.parse(page.find('pre').textContent ?? '');
    expect(json()).toEqual({ name: '', newsletter: false });

    await page.type('#signup-name', 'Ada');
    await page.click('input[type="checkbox"]');
    expect(json()).toEqual({ name: 'Ada', newsletter: true });

    await page.click('button');
    expect(json()).toEqual({ name: '', newsletter: false });
    expect(page.find<HTMLInputElement>('#signup-name').value).toBe('');
    expect(page.find<HTMLInputElement>('input[type="checkbox"]').checked).toBe(false);
    page.host.remove();
  });
});
