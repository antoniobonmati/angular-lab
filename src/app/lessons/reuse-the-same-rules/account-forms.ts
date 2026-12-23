import { Component, signal } from '@angular/core';
import { apply, form, FormField, FormRoot } from '@angular/forms/signals';
import { username } from './account-rules';

@Component({
  selector: 'app-join-form',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="account">
      <label for="join-username">Choose a username</label>
      <input
        id="join-username"
        autocomplete="username"
        [formField]="account.username"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'join-username-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="join-username-error">{{ account.username().errors()[0].message }}</p>
      }
    </form>
  `,
})
export class JoinForm {
  private readonly model = signal({ username: '' });
  protected readonly account = form(this.model, (path) => apply(path.username, username));

  protected wrong(): boolean {
    return this.account.username().touched() && this.account.username().invalid();
  }
}

@Component({
  selector: 'app-rename-form',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="account">
      <label for="rename-username">New username</label>
      <input
        id="rename-username"
        autocomplete="username"
        [formField]="account.username"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'rename-username-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="rename-username-error">{{ account.username().errors()[0].message }}</p>
      }
    </form>
  `,
})
export class RenameForm {
  private readonly model = signal({ username: '' });
  protected readonly account = form(this.model, (path) => apply(path.username, username));

  protected wrong(): boolean {
    return this.account.username().touched() && this.account.username().invalid();
  }
}
