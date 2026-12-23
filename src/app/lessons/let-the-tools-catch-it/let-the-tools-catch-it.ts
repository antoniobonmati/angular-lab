import { Component, computed, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';

// Copied from two real builds of the component below, in a new project: shortened, and with
// the folders before src/ left out.
const LOOSE_BUILD = `$ ng build
✘ [ERROR] TS2551: Property 'titel' does not exist on type 'Book'.
    Did you mean 'title'?
    src/app/app.ts:13:18`;

const STRICT_BUILD = `$ ng build
✘ [ERROR] TS2551: Property 'titel' does not exist on type 'Book'.
    Did you mean 'title'?
    src/app/app.ts:13:18
✘ [ERROR] TS2322: Type 'string' is not assignable to type 'number'.
    src/app/app.ts:14:16
✘ [ERROR] TS2532: Object is possibly 'undefined'.
    src/app/app.ts:15:23`;

const MISTAKES = [
  { code: 'TS2551', line: '{{ book().titel }}', what: 'a misspelt field' },
  { code: 'TS2322', line: `[rating]="'4'"`, what: 'text where a number goes' },
  { code: 'TS2532', line: `{{ find('dune').title }}`, what: 'a book that may not be there' },
];

@Component({
  selector: 'app-let-the-tools-catch-it',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './let-the-tools-catch-it.html',
  styleUrls: ['../../lesson/lesson.css', './let-the-tools-catch-it.css'],
})
export class LetTheToolsCatchIt {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly strict = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  protected readonly mistakes = computed(() => {
    const build = this.strict() ? STRICT_BUILD : LOOSE_BUILD;
    return MISTAKES.map((mistake) => ({ ...mistake, stopped: build.includes(mistake.code) }));
  });

  protected setStrict(strict: boolean): void {
    this.strict.set(strict);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const count = this.mistakes().filter((mistake) => mistake.stopped).length;
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly looseBuild = LOOSE_BUILD;
  protected readonly strictBuild = STRICT_BUILD;

  protected readonly appCode = `import { Component, signal } from '@angular/core';
import { Stars } from './stars';

interface Book {
  id: string;
  title: string;
}

@Component({
  selector: 'app-root',
  imports: [Stars],
  template: \`
    <h1>{{ book().titel }}</h1>
    <app-stars [rating]="'4'" />
    <p>{{ find('dune').title }}</p>
  \`,
})
export class App {
  protected readonly book = signal<Book>({ id: 'emma', title: 'Emma' });

  protected find(id: string): Book | undefined {
    return [this.book()].find((book) => book.id === id);
  }
}`;

  protected readonly starsCode = `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: '{{ rating().toFixed(1) }} stars',
})
export class Stars {
  readonly rating = input.required<number>();
}`;

  protected readonly tsconfigCode = `// tsconfig.json of the older project
"compilerOptions": {
  "strict": false,
  …
},
"angularCompilerOptions": {
  "strictTemplates": false,
  …
}

// A new project has neither line: both checks are on.`;

  // Three problems the build accepts, and what the linter of this site says about them.
  protected readonly lintCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <div (click)="buy()">Buy</div>
    <img src="/cover.png" />
  \`,
})
export class App {
  bought = false;

  buy(): void {
    this.bought = true;
  }
}

$ eslint src/app/app.ts
  6:5  error  @angular-eslint/template/click-events-have-key-events
    click must be accompanied by either keyup, keydown
    or keypress event for accessibility
  6:5  error  @angular-eslint/template/interactive-supports-focus
    Elements with interaction handlers must be focusable
  7:5  error  @angular-eslint/template/alt-text
    <img/> element must have a text alternative`;

  protected readonly formatCode = `// before
import {Component} from "@angular/core";
@Component({selector:"app-price",template:"{{ 1 }}"})
export class Price {}

// after: prettier --write
import { Component } from '@angular/core';
@Component({ selector: 'app-price', template: '{{ 1 }}' })
export class Price {}`;

  protected readonly budgetCode = `// angular.json of a new project, production build
"budgets": [
  {
    "type": "initial",
    "maximumWarning": "500kB", "maximumError": "1MB"
  },
  {
    "type": "anyComponentStyle",
    "maximumWarning": "4kB", "maximumError": "8kB"
  }
]

$ ng build
▲ [WARNING] src/app/app.css exceeded maximum budget.
  Budget 4.00 kB was not met by 5.42 kB with a total of 9.42 kB.
✘ [ERROR] src/app/app.css exceeded maximum budget.
  Budget 8.00 kB was not met by 1.42 kB with a total of 9.42 kB.`;

  protected readonly noLintCode = `$ ng lint
Cannot find "lint" target for the specified project.
You can add a package that implements these capabilities.

For example:
  ESLint: ng add angular-eslint`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly solutionStars = `// stars.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: '{{ rating().toFixed(1) }} stars',
})
export class Stars {
  readonly rating = input.required<number>();
}`;

  protected readonly solutionApp = `// app.ts
import { Component } from '@angular/core';
import { Stars } from './stars';

@Component({
  selector: 'app-root',
  imports: [Stars],
  template: \`<app-stars [rating]="4" />\`,
})
export class App {}`;
}
