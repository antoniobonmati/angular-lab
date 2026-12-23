import { Component, computed, resource, signal } from '@angular/core';
import { form, FormField, required, validateAsync } from '@angular/forms/signals';

const TAKEN = ['admin', 'ada'];

@Component({
  selector: 'app-username',
  imports: [FormField],
  template: `
    <label for="username">Username</label>
    <input id="username" [formField]="account.username" aria-describedby="username-status" />
    <p id="username-status" role="status">{{ status() }}</p>
    <button type="button" [disabled]="!account().valid()">Save</button>
  `,
})
export class Username {
  private readonly model = signal({ username: '' });

  readonly account = form(this.model, (path) => {
    required(path.username);
    validateAsync(path.username, {
      params: ({ value }) => value(),
      factory: (params) =>
        resource({
          params,
          // Stands in for a request to your server.
          loader: ({ params }) =>
            new Promise<boolean>((resolve) =>
              setTimeout(() => resolve(TAKEN.includes(params)), 500),
            ),
        }),
      onSuccess: (taken) => (taken ? { kind: 'taken', message: 'That name is taken.' } : undefined),
      onError: () => ({ kind: 'unchecked', message: 'Could not check the name.' }),
    });
  });

  protected readonly status = computed(() => {
    const username = this.account.username();
    if (username.pending()) return 'Checking…';
    if (!username.value()) return '';
    return username.errors()[0]?.message ?? `“${username.value()}” is free.`;
  });
}
