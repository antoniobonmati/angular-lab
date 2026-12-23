import {
  ApplicationRef,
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
import { GuestList } from './guest-list';
import { GuestsFromService } from './guests-from-service';
import { GuestsInComponent } from './guests-in-component';

@Component({
  selector: 'app-move-the-data-into-a-service',
  imports: [BuildIt, CodeSample, Experiment, GuestsFromService, GuestsInComponent],
  templateUrl: './move-the-data-into-a-service.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './move-the-data-into-a-service.css',
  ],
})
export class MoveTheDataIntoAService {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly guests = inject(GuestList);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  /** Which version is on the stage. */
  protected readonly inService = signal(false);
  protected readonly open = signal(true);
  protected readonly guess = signal<number | null>(null);
  /** The last run's prediction and the guests it left on the page; null before it. */
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  // guests-in-component.ts, guest-list.ts and guests-from-service.ts, which the stage runs. The
  // spec checks they are the same.
  protected readonly componentCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-guests-in-component',
  template: \`
    <button (click)="add()" type="button" class="btn">Add a guest</button>
    <ul>
      @for (name of names(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  \`,
})
export class GuestsInComponent {
  readonly names = signal(['Ana', 'Ben']);

  add() {
    this.names.update((names) => [...names, \`Guest \${names.length + 1}\`]);
  }
}`;

  protected readonly serviceCode = `import { Service, signal } from '@angular/core';

@Service()
export class GuestList {
  readonly names = signal(['Ana', 'Ben']);

  add() {
    this.names.update((names) => [...names, \`Guest \${names.length + 1}\`]);
  }
}`;

  protected readonly userCode = `import { Component, inject } from '@angular/core';
import { GuestList } from './guest-list';

@Component({
  selector: 'app-guests-from-service',
  template: \`
    <button (click)="list.add()" type="button" class="btn">Add a guest</button>
    <ul>
      @for (name of list.names(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  \`,
})
export class GuestsFromService {
  protected readonly list = inject(GuestList);
}`;

  protected readonly generateCode = 'ng generate service guest-list';

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionService = `import { Service, signal } from '@angular/core';

@Service()
export class Score {
  readonly points = signal(0);

  add() {
    this.points.update((points) => points + 1);
  }
}`;

  protected readonly solutionChild = `import { Component, inject } from '@angular/core';
import { Score } from './score';

@Component({
  selector: 'app-scoreboard',
  template: \`
    <button type="button" (click)="score.add()">Point</button>
    <p>Points: {{ score.points() }}</p>
  \`,
})
export class Scoreboard {
  protected readonly score = inject(Score);
}`;

  protected readonly solutionClass = `import { Component, signal } from '@angular/core';
import { Scoreboard } from './scoreboard';

@Component({
  selector: 'app-root',
  imports: [Scoreboard],
  templateUrl: './app.html',
})
export class App {
  protected readonly shown = signal(true);
}`;

  protected readonly solutionTemplate = `<button type="button" (click)="shown.set(!shown())">Hide or show</button>
@if (shown()) {
  <app-scoreboard />
}`;

  constructor() {
    // The service outlives this lesson page, so a visitor who comes back starts fresh.
    this.startNames();
  }

  protected setInService(inService: boolean): void {
    this.inService.set(inService);
    this.open.set(true);
    this.startNames();
    this.guess.set(null);
    this.result.set(null);
  }

  /** Adds a guest, closes the list and opens it again, with the buttons on the stage. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());

    // Hides the last answer and locks the stage while the buttons are pressed.
    this.result.set(null);
    this.startNames();
    this.open.set(false);
    await this.app.whenStable();
    this.open.set(true);
    await this.app.whenStable();
    for (const label of ['Add a guest', 'Close the list', 'Open the list']) {
      const buttons = [...this.demo().nativeElement.querySelectorAll('button')];
      buttons.find((button) => button.textContent?.trim() === label)?.click();
      await this.app.whenStable();
    }
    const count = this.demo().nativeElement.querySelectorAll('li').length;
    this.result.set({ guess, count });
  }

  private startNames(): void {
    this.guests.names.set(['Ana', 'Ben']);
  }
}
