/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { recipeRoutes } from './recipe-page';
import { SameComponentNewParameter } from './same-component-new-parameter';

describe('Same component, new parameter: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(SameComponentNewParameter);
    fixture.componentRef.setInput('slug', 'same-component-new-parameter');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync(
      'src/app/lessons/same-component-new-parameter/recipe-page.ts',
      'utf8',
    );
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      "linkedSignal({ source: this.id, computation: () => '' })",
    );
  });

  it('Next changes the number and empties the note, on the same page', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(recipeRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create('/recipes/1');
    const element = () => harness.routeNativeElement!;
    const page = harness.routeDebugElement!.componentInstance;
    const note = element().querySelector('input')!;
    note.value = 'more salt';
    note.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();

    element().querySelector('a')?.click();
    await harness.fixture.whenStable();

    expect(element().querySelector('h1')?.textContent).toBe('Recipe 2');
    expect(element().querySelector('input')?.value).toBe('');
    expect(harness.routeDebugElement!.componentInstance).toBe(page);
  });
});
