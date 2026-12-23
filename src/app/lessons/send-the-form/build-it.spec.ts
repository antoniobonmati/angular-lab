/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { SendTheForm } from './send-the-form';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/send-the-form/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(SendTheForm);
  fixture.componentRef.setInput('slug', 'send-the-form');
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

describe('Send the form: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('adds nothing for an empty box: it shows the message and takes the cursor there', async () => {
    const page = await solution();

    await page.press('Add');

    expect(page.text('li')).toEqual([]);
    expect(page.text('p')).toEqual(['Enter a title.']);
    expect(document.activeElement).toBe(page.box);
  });

  it('adds the title to the list without loading the page again', async () => {
    const page = await solution();
    const form = page.host.querySelector('form')!;
    let stopped = false;
    form.addEventListener('submit', (event) => (stopped = event.defaultPrevented));

    await page.type('Emma');
    await page.press('Add');

    expect(page.text('li')).toEqual(['Emma']);
    expect(page.text('p')).toEqual([]);
    expect(stopped).toBe(true);
  });
});
