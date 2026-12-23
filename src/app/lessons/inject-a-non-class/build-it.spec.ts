/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { InjectANonClass } from './inject-a-non-class';
import { ListPage } from './list-page';

describe('Inject something that is not a class: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(InjectANonClass);
    fixture.componentRef.setInput('slug', 'inject-a-non-class');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its first declaration on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/inject-a-non-class/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('list-config.ts', 'export interface ListConfig'),
      source('side-panel.ts', '@Component({'),
      source('list-page.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      '...inject(LIST_CONFIG, { skipSelf: true }),',
    );
  });

  it('the panel changes the page size and keeps the rest', async () => {
    const fixture = TestBed.createComponent(ListPage);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect([...host.querySelectorAll('p')].map((line) => line.textContent)).toEqual([
      '20 per page from /api/books',
      '5 per page from /api/books',
    ]);
  });
});
