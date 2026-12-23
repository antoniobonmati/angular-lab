// A button made of two behaviors that both bring a third one.
import { Component, Directive, inject, Service, signal } from '@angular/core';

/** How many Tracked objects were created. */
@Service({ autoProvided: false })
export class TrackedLog {
  created = 0;
}

@Directive({ selector: '[appTracked]' })
export class Tracked {
  readonly presses = signal(0);

  constructor() {
    inject(TrackedLog).created++;
  }
}

@Directive({
  selector: '[appPressable]',
  hostDirectives: [Tracked],
  host: { '(click)': 'press()' },
})
export class Pressable {
  private readonly tracked = inject(Tracked);

  protected press(): void {
    this.tracked.presses.update((presses) => presses + 1);
  }
}

@Directive({
  selector: '[appHighlightable]',
  hostDirectives: [Tracked],
  host: { '[class.lit]': 'tracked.presses() > 0' },
})
export class Highlightable {
  protected readonly tracked = inject(Tracked);
}

@Component({
  selector: 'app-save-button',
  hostDirectives: [Pressable, Highlightable],
  template: `
    <button type="button" class="btn">Save</button>
    <p>
      Presses: <output>{{ tracked.presses() }}</output>
    </p>
  `,
  styleUrl: './save-button.css',
})
export class SaveButton {
  protected readonly tracked = inject(Tracked);
}
