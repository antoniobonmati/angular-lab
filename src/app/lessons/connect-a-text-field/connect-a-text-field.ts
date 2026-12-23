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
import { ConnectedName } from './connected-name';
import { PlainName } from './plain-name';

@Component({
  selector: 'app-connect-a-text-field',
  imports: [BuildIt, CodeSample, ConnectedName, Experiment, PlainName],
  templateUrl: './connect-a-text-field.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class ConnectATextField {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  /** Which version is on the stage. */
  protected readonly connected = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new, empty form. */
  protected readonly round = signal(0);

  // plain-name.ts and connected-name.ts, which the stage runs, without the line that gives them
  // the demo's look. The spec checks they are the same.
  protected readonly plainCode = `import { Component, signal } from '@angular/core';
import { form } from '@angular/forms/signals';

@Component({
  selector: 'app-plain-name',
  template: \`
    <label for="visitor-name">Name</label>
    <input id="visitor-name" autocomplete="off" />
    <p class="held">name is “{{ model().name }}”, letters: {{ model().name.length }}</p>
    <button type="button" class="btn" (click)="signup.name().value.set('Grace')">Use Grace</button>
  \`,
})
export class PlainName {
  protected readonly model = signal({ name: '' });
  protected readonly signup = form(this.model);
}`;

  protected readonly connectedCode = `import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-connected-name',
  imports: [FormField],
  template: \`
    <label for="visitor-name">Name</label>
    <input id="visitor-name" autocomplete="off" [formField]="signup.name" />
    <p class="held">name is “{{ model().name }}”, letters: {{ model().name.length }}</p>
    <button type="button" class="btn" (click)="signup.name().value.set('Grace')">Use Grace</button>
  \`,
})
export class ConnectedName {
  protected readonly model = signal({ name: '' });
  protected readonly signup = form(this.model);
}`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  templateUrl: './app.html',
})
export class App {
  private readonly model = signal({ city: '' });
  protected readonly address = form(this.model);
}`;

  protected readonly solutionTemplate = `<label for="city">City</label>
<input id="city" autocomplete="off" [formField]="address.city" />
<p>You live in {{ address.city().value() }}</p>
<button type="button" (click)="address.city().value.set('')">Clear</button>`;

  protected setConnected(connected: boolean): void {
    this.connected.set(connected);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Types Ada into a new form's box, and reads how much of it the signal got. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.round.update((round) => round + 1);
    await this.app.whenStable();

    const stage = this.stage().nativeElement;
    const box = stage.querySelector('input')!;
    box.value = 'Ada';
    box.dispatchEvent(new Event('input'));
    await this.app.whenStable();
    const held = stage.querySelector('.held')!.textContent!;
    this.result.set({ guess, count: Number(/letters: (\d+)/.exec(held)![1]) });
  }
}
