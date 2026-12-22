/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { App } from './solution/app';
import { StylesThatStayHome } from './styles-that-stay-home';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/styles-that-stay-home/${file}`, 'utf8').trim();

describe('Styles that stay home: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(StylesThatStayHome);
    fixture.componentRef.setInput('slug', 'styles-that-stay-home');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/tip/tip.css'), source('solution/app.html')]);
  });

  it('gives both tips a border and leaves the other paragraph without', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    document.body.append(fixture.nativeElement);
    const host: HTMLElement = fixture.nativeElement;

    expect(
      [...host.querySelectorAll('p')].map((p) => [
        p.parentElement!.localName === 'app-tip',
        getComputedStyle(p).borderTopStyle === 'solid',
      ]),
    ).toEqual([
      [false, false],
      [true, true],
      [true, true],
    ]);
  });
});
