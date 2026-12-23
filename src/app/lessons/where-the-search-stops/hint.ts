import { Directive, inject, InjectionToken } from '@angular/core';

export const HINT_SIZE = new InjectionToken<string>('HINT_SIZE');

@Directive({
  selector: '[appHint]',
  host: { '[title]': 'size + " hint"' },
})
export class Hint {
  protected readonly size = inject(HINT_SIZE, { host: true, optional: true }) ?? 'normal';
}
