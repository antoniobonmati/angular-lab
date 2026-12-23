import { Component, inject, Service, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

// Guests stands for a server that takes a second. The name "error" makes it fail.
@Service()
export class Guests {
  readonly names: string[] = [];

  async sign(name: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (name === 'error') throw new Error('The server is down');
    this.names.push(name);
  }
}

@Component({
  selector: 'app-guestbook',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="guestbook">
      <label for="guest-name">Your name</label>
      <input
        id="guest-name"
        autocomplete="name"
        [formField]="guestbook.name"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'guest-name-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="guest-name-error">{{ guestbook.name().errors()[0].message }}</p>
      }
      @for (error of guestbook().errors(); track error.kind) {
        <p class="error" role="alert">{{ error.message }}</p>
      }
      <button type="submit">{{ guestbook().submitting() ? 'Sending…' : 'Sign' }}</button>
      <p role="status">{{ thanks() }}</p>
    </form>
  `,
})
export class Guestbook {
  private readonly guests = inject(Guests);
  private readonly entry = signal({ name: '' });
  protected readonly thanks = signal('');
  protected readonly guestbook = form(
    this.entry,
    (path) => required(path.name, { message: 'Enter your name.' }),
    {
      submission: {
        action: async () => {
          this.thanks.set('');
          try {
            await this.guests.sign(this.entry().name);
            this.thanks.set('Thank you for signing.');
            return undefined;
          } catch {
            return {
              kind: 'server',
              message: 'The server could not save it. Change the name to send again.',
            };
          }
        },
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected wrong(): boolean {
    return this.guestbook.name().touched() && this.guestbook.name().invalid();
  }
}
