/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Username } from './username';
import { Type } from '@angular/core';
import { AskTheServer } from './ask-the-server';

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

describe('Ask the server if a name is free: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AskTheServer);
    fixture.componentRef.setInput('slug', 'ask-the-server');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/ask-the-server/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('username.ts', 'const TAKEN')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('validateAsync(');
  });

  it('says it is checking, then taken or free, and enables Save only when free', async () => {
    const page = await mount(Username);
    const status = () => page.find('[role="status"]').textContent?.trim();
    const save = () => page.find<HTMLButtonElement>('button').disabled;
    const type = (value: string) => {
      const box = page.find<HTMLInputElement>('input');
      box.value = value;
      box.dispatchEvent(new Event('input'));
    };
    const answered = (text: string) =>
      vi.waitFor(() => expect(status()).toBe(text), { timeout: 2000 });
    expect([status(), save()]).toEqual(['', true]);

    type('ada');
    await answered('Checking…');
    expect(save()).toBe(true);
    await answered('That name is taken.');
    expect(save()).toBe(true);

    type('grace');
    await answered('“grace” is free.');
    expect(save()).toBe(false);
    page.host.remove();
  });
});
