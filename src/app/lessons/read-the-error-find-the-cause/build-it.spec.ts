/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ReadTheErrorFindTheCause } from './read-the-error-find-the-cause';
import { App } from './solution/app';
import { shopName } from './solution/shop-name.provider';

const folder = 'src/app/lessons/read-the-error-find-the-cause/solution';
const source = (file: string) => `// ${file}\n${readFileSync(`${folder}/${file}`, 'utf8').trim()}`;

describe('Read the error, find the cause: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ReadTheErrorFindTheCause);
    fixture.componentRef.setInput('slug', 'read-the-error-find-the-cause');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual(['shop-name.ts', 'app.ts', 'shop-name.provider.ts'].map(source));
  });

  it('fails with NG0201, naming SHOP_NAME, without the provider', () => {
    expect(() => TestBed.createComponent(App)).toThrow(/NG0201.*SHOP_NAME/);
  });

  it('shows the name once it is provided', async () => {
    TestBed.configureTestingModule({ providers: [shopName] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toBe('The corner bookshop');
  });
});
