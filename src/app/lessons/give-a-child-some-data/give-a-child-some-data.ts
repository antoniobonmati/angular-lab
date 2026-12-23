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
import { Pets } from './pets';

@Component({
  selector: 'app-give-a-child-some-data',
  imports: [BuildIt, CodeSample, Experiment, Pets],
  templateUrl: './give-a-child-some-data.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './give-a-child-some-data.css',
  ],
})
export class GiveAChildSomeData {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many cards Angular drew with "Rex" on them. */
  protected readonly shown = signal<number | null>(null);

  // pet-card.ts and pets.ts, which the stage runs. The spec checks they are the same.
  protected readonly cardCode = `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-pet-card',
  template: '<p>This is {{ name() }}.</p>',
})
export class PetCard {
  readonly name = input('a secret');
}`;

  protected readonly petsCode = `import { Component, signal } from '@angular/core';
import { PetCard } from './pet-card';

@Component({
  selector: 'app-pets',
  imports: [PetCard],
  template: \`
    <app-pet-card [name]="dog()" />
    <app-pet-card name="dog" />
    <app-pet-card />
    <button (click)="dog.set('Bella')" type="button" class="btn">Rename the dog</button>
  \`,
})
export class Pets {
  readonly dog = signal('Rex');
}`;

  // name-tag.ts, rendered by the spec.
  protected readonly nameTagCode = `import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-name-tag',
  template: '<p>{{ loud() }}</p>',
})
export class NameTag {
  readonly name = input.required<string>();
  readonly loud = computed(() => this.name().toUpperCase());
}`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionChildClass = `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-greeting',
  templateUrl: './greeting.html',
})
export class Greeting {
  readonly name = input('you');
}`;

  protected readonly solutionChildTemplate = `<p>Hello, {{ name() }}!</p>`;

  protected readonly solutionClass = `import { Component } from '@angular/core';
import { Greeting } from './greeting/greeting';

@Component({
  selector: 'app-root',
  imports: [Greeting],
  templateUrl: './app.html',
})
export class App {}`;

  protected readonly solutionTemplate = `<app-greeting name="Ana" />
<app-greeting />`;

  constructor() {
    // Runs after Angular has drawn the cards.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const cards = [...this.page().nativeElement.querySelectorAll('app-pet-card')];
        const rex = cards.filter((card) => card.textContent?.includes('Rex')).length;
        this.shown.update((shown) => shown ?? rex);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
