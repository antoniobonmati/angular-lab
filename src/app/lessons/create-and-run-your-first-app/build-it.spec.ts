/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CreateAndRunYourFirstApp } from './create-and-run-your-first-app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/create-and-run-your-first-app/${file}`, 'utf8').trim();

// The solution replaces the whole template of the new project's App.
@Component({ templateUrl: './solution/app.html' })
class Solution {}

describe('Create and run your first app: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(CreateAndRunYourFirstApp);
    fixture.componentRef.setInput('slug', 'create-and-run-your-first-app');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.html')]);
  });

  it('shows only a heading and one sentence', async () => {
    const fixture = TestBed.createComponent(Solution);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect([...host.querySelectorAll('*')].map((el) => [el.localName, el.textContent])).toEqual([
      ['h1', 'Hello, I am Ada'],
      ['p', 'I am building my first Angular app.'],
    ]);
  });
});
