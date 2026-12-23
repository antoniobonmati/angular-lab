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
import { Buttons } from './buttons';

@Component({
  selector: 'app-attribute-or-property',
  imports: [BuildIt, Buttons, CodeSample, Experiment],
  templateUrl: './attribute-or-property.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './attribute-or-property.css',
  ],
})
export class AttributeOrProperty {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many of the three buttons are not disabled. */
  protected readonly pressable = signal<number | null>(null);

  // buttons.ts, which the stage runs. The spec checks they are the same.
  protected readonly buttonsCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-buttons',
  template: \`
    <button disabled="false" type="button" class="btn">One</button>
    <button [disabled]="false" type="button" class="btn">Two</button>
    <button [attr.disabled]="false" type="button" class="btn">Three</button>
  \`,
})
export class Buttons {}`;

  // bindings.html, rendered by the spec.
  protected readonly bindingsCode = `<input [value]="city" />
<a [href]="website">The website</a>
<p [attr.data-id]="id()" [class.sold]="soldOut" [style.width.px]="width">A chair</p>`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly website = 'https://angular.dev';
  protected readonly soldOut = true;
}`;

  protected readonly solutionTemplate = `<a [href]="website">Angular’s website</a>
<button type="button" [disabled]="soldOut">Buy</button>`;

  constructor() {
    // Runs after Angular has drawn the page, and only in the browser.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const buttons = [...this.page().nativeElement.querySelectorAll('button')];
        this.pressable.set(buttons.filter((button) => !button.disabled).length);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
