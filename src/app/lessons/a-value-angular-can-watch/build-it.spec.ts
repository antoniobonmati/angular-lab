/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AValueAngularCanWatch } from './a-value-angular-can-watch';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-value-angular-can-watch/${file}`, 'utf8').trim();

async function page() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    host,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    press: async (name: string, nth = 0) => {
      const named = [...host.querySelectorAll('button')].filter(
        (button) => button.textContent?.trim() === name,
      );
      named[nth]?.click();
      await fixture.whenStable();
    },
  };
}

const later = () => new Promise((resolve) => setTimeout(resolve, 1200));

@Component({
  template: '<button type="button" (click)="send()">Send</button><p>{{ message }}</p>',
})
class PlainMessage {
  protected message = 'Not sent.';
  protected send() {
    this.message = 'Sending…';
    setTimeout(() => (this.message = 'Sent.'), 1000);
  }
}

describe('A value Angular can watch: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AValueAngularCanWatch);
    fixture.componentRef.setInput('slug', 'a-value-angular-can-watch');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('says Sending at once and Sent a second later, without another click', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['Not sent.']);
    await solution.press('Send');
    expect(solution.text('p')).toEqual(['Sending…']);
    await later();
    expect(solution.text('p')).toEqual(['Sent.']);
  });

  it('stays on Sending when the message is a plain field, as the solution warns', async () => {
    const fixture = TestBed.createComponent(PlainMessage);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    host.querySelector('button')?.click();
    await later();
    await fixture.whenStable();

    expect(host.querySelector('p')?.textContent).toBe('Sending…');
  });
});
