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
import { Menu } from './menu';

@Component({
  selector: 'app-tell-the-parent-something-happened',
  imports: [BuildIt, CodeSample, Experiment, Menu],
  templateUrl: './tell-the-parent-something-happened.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './tell-the-parent-something-happened.css',
  ],
})
export class TellTheParentSomethingHappened {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** The likes the menu showed after the demo's two presses. */
  protected readonly shown = signal<number | null>(null);

  // dish.ts and menu.ts, which the stage runs. The spec checks they are the same.
  protected readonly dishCode = `import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-dish',
  template: \`
    <button (click)="liked.emit(name())" type="button" class="btn">Like {{ name() }}</button>
  \`,
})
export class Dish {
  readonly name = input.required<string>();
  readonly liked = output<string>();
}`;

  protected readonly menuCode = `import { Component, signal } from '@angular/core';
import { Dish } from './dish';

@Component({
  selector: 'app-menu',
  imports: [Dish],
  template: \`
    <app-dish name="Soup" (liked)="like($event)" />
    <app-dish name="Salad" />
    <p>Likes: {{ likes() }}</p>
    <p>Last liked: {{ last() }}</p>
  \`,
})
export class Menu {
  readonly likes = signal(0);
  readonly last = signal('nothing yet');

  like(dish: string) {
    this.likes.update((likes) => likes + 1);
    this.last.set(dish);
  }
}`;

  // close-button.ts, rendered by the spec.
  protected readonly closeCode = `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-close-button',
  template: '<button (click)="closed.emit()" type="button" class="btn">Close</button>',
})
export class CloseButton {
  readonly closed = output();
}`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionChild = `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-like-button',
  template: '<button type="button" (click)="liked.emit()">Like</button>',
})
export class LikeButton {
  readonly liked = output();
}`;

  protected readonly solutionClass = `import { Component, signal } from '@angular/core';
import { LikeButton } from './like-button/like-button';

@Component({
  selector: 'app-root',
  imports: [LikeButton],
  templateUrl: './app.html',
})
export class App {
  protected readonly likes = signal(0);

  protected add() {
    this.likes.update((likes) => likes + 1);
  }
}`;

  protected readonly solutionTemplate = `<app-like-button (liked)="add()" />
<app-like-button (liked)="add()" />
<p>Likes: {{ likes() }}</p>`;

  constructor() {
    // Runs after Angular has drawn what the two presses changed.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const line = this.page().nativeElement.querySelector('app-menu p');
        const likes = Number(line?.textContent?.replace(/\D/g, ''));
        this.shown.update((shown) => shown ?? likes);
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.page()
        .nativeElement.querySelectorAll('button')
        .forEach((button) => button.click());
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
