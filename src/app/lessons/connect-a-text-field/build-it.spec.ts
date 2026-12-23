/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ConnectATextField } from './connect-a-text-field';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/connect-a-text-field/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(ConnectATextField);
  fixture.componentRef.setInput('slug', 'connect-a-text-field');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

async function solution() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const box = host.querySelector('input')!;
  return {
    host,
    box,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    type: async (value: string) => {
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
    leave: async () => {
      box.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    },
    press: async (name: string) => {
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!.click();
      await fixture.whenStable();
    },
  };
}

describe('Connect a text field: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('follows every letter, and Clear empties the box and the line', async () => {
    const page = await solution();
    expect(page.text('p')).toEqual(['You live in']);

    await page.type('Ro');
    expect(page.text('p')).toEqual(['You live in Ro']);
    await page.type('Rome');
    expect(page.text('p')).toEqual(['You live in Rome']);
    await page.press('Clear');
    expect([page.box.value, ...page.text('p')]).toEqual(['', 'You live in']);
  });
});
