import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { Lesson, LEVELS } from '../../curriculum';
import { Progress } from '../../progress';
import { CodeSample } from '../code-sample';
import { ProjectApp } from './project-app';
import { ProjectIdeas } from './project-ideas';
import { ProjectNeeds } from './project-needs';
import { ProjectStep } from './project-step';

// A small project of its own, built as the real ones are: from the shared pieces.
@Component({
  imports: [CodeSample, ProjectApp, ProjectIdeas, ProjectNeeds, ProjectStep],
  template: `
    <app-project-app>
      <button type="button" (click)="books.set(books() + 1)">Add a book</button>
      <output>{{ books() }}</output>
    </app-project-app>
    <app-project-needs>
      <ul>
        <li>List the books</li>
      </ul>
    </app-project-needs>
    <app-project-step heading="Show one book">
      <p task>Show a title.</p>
      <ng-container done-when>The title is on the page.</ng-container>
      <app-code-sample solution code="title = 'Emma';" />
    </app-project-step>
    <app-project-step heading="Count the books">
      <p task>Show how many there are.</p>
      <ng-container done-when>The number goes up.</ng-container>
      <app-code-sample solution code="books = signal(0);" />
    </app-project-step>
    <app-project-ideas>
      <ul>
        <li>Sort the books</li>
      </ul>
    </app-project-ideas>
  `,
})
class TestProject {
  protected readonly books = signal(0);
}

const [level] = LEVELS;
const url = `/learn/${level.finalProject.slug}/a-test-project`;
const entry: Lesson = {
  slug: 'a-test-project',
  title: 'A test project',
  load: () => Promise.resolve(TestProject),
};
// Added to the registry for these tests only, and taken out again.
const entries = level.finalProject.lessons as Lesson[];

async function open(address: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const complete = vi.spyOn(TestBed.inject(Progress), 'complete');
  const harness = await RouterTestingHarness.create(address);
  await harness.fixture.whenStable();
  const host = harness.routeNativeElement!;
  const text = (element: Element | null | undefined) =>
    element?.textContent?.replace(/\s+/g, ' ').trim();
  return { harness, host, complete, text };
}

describe('a final project page', () => {
  beforeEach(() => void entries.push(entry));
  afterEach(() => {
    entries.splice(entries.indexOf(entry), 1);
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('has a heading for a project, with no lesson number and no lesson list', async () => {
    const { host, text } = await open(url);
    const header = host.querySelector('header');

    expect(text(header?.querySelector('h1'))).toBe('A test project');
    expect(header?.querySelector('a')?.getAttribute('href')).toBe(`/learn/${level.slug}`);
    expect([...header!.querySelectorAll('p')].map(text)).toEqual([level.title, 'Final project']);
    expect(host.querySelector('nav')).toBeNull();
  });

  it('runs the finished app, and saves no progress', async () => {
    const errors = vi.spyOn(console, 'error');
    const { harness, host, complete, text } = await open(url);
    const app = host.querySelector('section[aria-label="The finished app"]');

    app?.querySelector('button')?.click();
    await harness.fixture.whenStable();

    expect(text(app?.querySelector('h2'))).toBe('The finished app');
    expect(text(app?.querySelector('output'))).toBe('1');
    expect(complete).not.toHaveBeenCalled();
    expect(localStorage.getItem('angular-lab:done')).toBeNull();
    expect(errors).not.toHaveBeenCalled();
  });

  it('says what it must do, gives the steps with hidden solutions, and ideas', async () => {
    const { host, text } = await open(url);

    expect([...host.querySelectorAll('h2')].map(text)).toEqual([
      'The finished app',
      'What it must do',
      'Show one book',
      'Count the books',
      'Ideas to go further',
    ]);
    expect(text(host.querySelector('app-project-needs li'))).toBe('List the books');
    expect(text(host.querySelector('app-project-ideas li'))).toBe('Sort the books');

    const [step] = host.querySelectorAll('app-project-step');
    expect(text(step)).toContain('Show a title.');
    expect(text(step)).toContain('You are done when: The title is on the page.');
    // A native details element: closed at first, and it opens without JavaScript.
    const details = step.querySelector('details');
    expect(details?.hasAttribute('open')).toBe(false);
    expect(text(details?.querySelector('summary'))).toBe('Show a solution');
    expect(text(details)).toContain("title = 'Emma';");
  });

  it('is not found at an address that is not its own', async () => {
    const { host, text } = await open(`/learn/${level.finalProject.slug}/no-such-project`);

    expect(text(host.querySelector('h1'))).toBe('Page not found');
  });
});
