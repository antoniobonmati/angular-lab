import { Directive, signal } from '@angular/core';

@Directive({
  selector: '[appToggle]',
  host: { '(click)': 'flip()' },
})
export class Toggle {
  readonly on = signal(false);

  protected flip(): void {
    this.on.update((on) => !on);
  }
}
