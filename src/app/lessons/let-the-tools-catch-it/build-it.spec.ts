/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { LetTheToolsCatchIt } from './let-the-tools-catch-it';
import { App } from './solution/app';

const folder = 'src/app/lessons/let-the-tools-catch-it/solution';
const source = (file: string) => `// ${file}\n${readFileSync(`${folder}/${file}`, 'utf8').trim()}`;

describe('Let the tools catch it: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(LetTheToolsCatchIt);
    fixture.componentRef.setInput('slug', 'let-the-tools-catch-it');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('stars.ts'), source('app.ts')]);
  });

  it('shows the number of stars it is given', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent.trim()).toBe('4.0 stars');
  });
});
