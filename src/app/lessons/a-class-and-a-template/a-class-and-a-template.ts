import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Profile } from './profile';

@Component({
  selector: 'app-a-class-and-a-template',
  imports: [BuildIt, CodeSample, Experiment, Profile],
  templateUrl: './a-class-and-a-template.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class AClassAndATemplate {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly profile = viewChild(Profile);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many of the class's values are on the page, read from what Angular drew. */
  protected readonly shown = signal<number | null>(null);

  // profile.ts, which the stage runs. The spec checks they are the same.
  protected readonly profileCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-profile',
  template: \`
    <p>Name: {{ name }}</p>
    <p>City: {{ city }}</p>
  \`,
})
export class Profile {
  readonly name = 'Ada';
  readonly city = 'London';
  readonly food = 'Soup';
}`;

  protected readonly tagCode = '<app-profile />';

  protected readonly filesCode = `// src/app/app.ts
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly name = 'Ada';
  protected readonly food = 'soup';
}`;

  protected readonly solutionTemplate = `<h1>Hello, {{ name }}</h1>
<p>My favourite food is {{ food }}.</p>`;

  constructor() {
    // Runs after Angular has drawn the page, and only in the browser.
    afterRenderEffect({
      read: () => {
        const profile = this.profile();
        if (!profile) return;
        const drawn = this.page().nativeElement.textContent;
        const values = [profile.name, profile.city, profile.food];
        this.shown.set(values.filter((value) => drawn.includes(value)).length);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
