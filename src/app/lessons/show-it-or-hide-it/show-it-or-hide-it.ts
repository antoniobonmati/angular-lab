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
import { Account } from './account';

@Component({
  selector: 'app-show-it-or-hide-it',
  imports: [Account, BuildIt, CodeSample, Experiment],
  templateUrl: './show-it-or-hide-it.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './show-it-or-hide-it.css',
  ],
})
export class ShowItOrHideIt {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly account = viewChild(Account);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many paragraphs the account had when it was first drawn. */
  protected readonly atFirst = signal<number | null>(null);
  /** How many it has now. */
  protected readonly now = signal(0);

  // account.ts, which the stage runs. The spec checks they are the same.
  protected readonly accountCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-account',
  template: \`
    <p>Welcome to the shop.</p>
    <p [hidden]="!member()">Free delivery for you.</p>
    @if (member()) {
      <p>Your points: 120</p>
    }
    <button (click)="member.set(!member())" type="button" class="btn">Join or leave</button>
  \`,
})
export class Account {
  readonly member = signal(false);
}`;

  // branches.html, rendered by the spec.
  protected readonly branchesCode = `@if (points() > 100) {
  <p>Gold member</p>
} @else if (points() > 0) {
  <p>Member</p>
} @else {
  <p>Visitor</p>
}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly loggedIn = signal(false);
}`;

  protected readonly solutionTemplate = `@if (loggedIn()) {
  <p>Welcome back!</p>
} @else {
  <p>Please sign in.</p>
}
<button type="button" (click)="loggedIn.set(!loggedIn())">Sign in or out</button>`;

  constructor() {
    // Runs after Angular has drawn the account, and again after each change of member.
    afterRenderEffect({
      read: () => {
        const account = this.account();
        if (!account) return;
        account.member();
        const count = this.page().nativeElement.querySelectorAll('p').length;
        this.now.set(count);
        this.atFirst.update((first) => first ?? count);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
