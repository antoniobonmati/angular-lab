import { ChangeDetectorRef, Component, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { SaveButton, Tracked, TrackedLog } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-behavior-without-inheritance',
  imports: [BuildIt, CodeSample, Experiment, InDepth, SaveButton, Tracked],
  providers: [TrackedLog],
  templateUrl: './behavior-without-inheritance.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class BehaviorWithoutInheritance {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly log = inject(TrackedLog);

  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; created: number } | null>(null);
  /** A new number draws a new button; 0 draws none. */
  protected readonly round = signal(0);

  /** Draws the button and reads how many Tracked objects that created. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.log.created = 0;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    this.result.set({ guess, created: this.log.created });
    this.progress.complete(this.slug());
  }

  protected readonly behaviorsCode = `@Directive({
  selector: '[appPressable]',
  hostDirectives: [Tracked],
  host: { '(click)': 'press()' },
})
export class Pressable {
  private readonly tracked = inject(Tracked);

  press(): void {
    this.tracked.presses.update((n) => n + 1);
  }
}

@Directive({
  selector: '[appHighlightable]',
  hostDirectives: [Tracked],
  host: { '[class.lit]': 'tracked.presses() > 0' },
})
export class Highlightable {
  readonly tracked = inject(Tracked);
}`;

  protected readonly buttonCode = `@Component({
  selector: 'app-save-button',
  hostDirectives: [Pressable, Highlightable],
  template: \`
    <button type="button">Save</button>
    <p>Presses: {{ tracked.presses() }}</p>
  \`,
})
export class SaveButton {
  readonly tracked = inject(Tracked);
}`;

  protected readonly pageCode = '<app-save-button appTracked />';

  // The "Now build it" solution: the source of toggle.ts and toggle-buttons.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly toggleCode = `@Directive({
  selector: '[appToggle]',
  host: { '(click)': 'flip()' },
})
export class Toggle {
  readonly on = signal(false);

  protected flip(): void {
    this.on.update((on) => !on);
  }
}`;

  protected readonly buttonsCode = `@Component({
  selector: 'app-star-button',
  hostDirectives: [Toggle],
  template: \`
    <button type="button" aria-label="Favourite" [attr.aria-pressed]="toggle.on()">
      {{ toggle.on() ? '★' : '☆' }}
    </button>
  \`,
})
export class StarButton {
  protected readonly toggle = inject(Toggle);
}

@Component({
  selector: 'app-mute-button',
  hostDirectives: [Toggle],
  template: \`<button type="button" [attr.aria-pressed]="toggle.on()">Mute</button>\`,
})
export class MuteButton {
  protected readonly toggle = inject(Toggle);
}`;
}
