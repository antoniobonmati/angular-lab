/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { FakeTheServer } from './fake-the-server';

const folder = 'src/app/lessons/fake-the-server/solution';

// solution/quotes.spec.ts is the test of the solution: it covers the answer and the failure.
describe('Fake the server: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the solution and its test exactly as they run', async () => {
    const fixture = TestBed.createComponent(FakeTheServer);
    fixture.componentRef.setInput('slug', 'fake-the-server');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string) => readFileSync(`${folder}/${file}`, 'utf8').trim();
    expect(shown).toEqual([source('quotes.ts'), source('quotes.spec.ts')]);
    const marked = [...host.querySelectorAll('app-build-it mark')].map((mark) => mark.textContent);
    expect(marked).toEqual(["'/api/quote'", 'provideHttpClientTesting()]']);
  });
});
