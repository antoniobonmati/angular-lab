// An input inside a card's template, asking for the same token in four ways. Twice: once with a
// card that uses providers, once with one that uses viewProviders.
import { Component, Directive, inject, InjectionToken, viewChild } from '@angular/core';

export const DENSITY = new InjectionToken<string>('DENSITY');

@Directive({ selector: '[appFieldProbe]', exportAs: 'probe' })
export class FieldProbe {
  readonly answers = [
    { call: 'inject(DENSITY)', value: inject(DENSITY, { optional: true }) },
    { call: 'self: true', value: inject(DENSITY, { self: true, optional: true }) },
    { call: 'skipSelf: true', value: inject(DENSITY, { skipSelf: true, optional: true }) },
    { call: 'host: true', value: inject(DENSITY, { host: true, optional: true }) },
  ];
}

const TEMPLATE = `
  <label>Your name <input type="text" appFieldProbe #probe="probe" /></label>
  <ul>
    @for (answer of probe.answers; track answer.call) {
      <li [attr.data-lookup]="answer.call" [class.missed]="!answer.value">
        <code>{{ answer.call }}</code
        >&ngsp;<b>{{ answer.value ?? 'null' }}</b>
      </li>
    }
  </ul>
`;

const STYLES = `
  :host {
    display: grid;
    gap: 12px;
    padding: 14px;
    border: 2px solid var(--line);
    border-radius: 14px;
  }

  label {
    display: grid;
    gap: 6px;
    font-weight: 700;
  }

  input {
    min-height: 44px;
    padding: 8px 12px;
    border: 2px solid var(--control);
    border-radius: 10px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }

  li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
    padding: 4px 0;
    color: var(--three);
  }

  li.missed {
    color: var(--two);
  }
`;

@Component({
  selector: 'app-form-card',
  imports: [FieldProbe],
  providers: [{ provide: DENSITY, useValue: 'compact' }],
  template: TEMPLATE,
  styles: STYLES,
})
export class FormCard {
  readonly probe = viewChild.required(FieldProbe);
}

@Component({
  selector: 'app-private-form-card',
  imports: [FieldProbe],
  viewProviders: [{ provide: DENSITY, useValue: 'compact' }],
  template: TEMPLATE,
  styles: STYLES,
})
export class PrivateFormCard {
  readonly probe = viewChild.required(FieldProbe);
}
