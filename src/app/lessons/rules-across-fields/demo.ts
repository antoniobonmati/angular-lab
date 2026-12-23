// An order form whose rules read other fields.
import { Component, signal } from '@angular/core';
import {
  disabled,
  email,
  FieldTree,
  form,
  FormField,
  required,
  validate,
} from '@angular/forms/signals';

const START = { email: 'ada@example.com', repeat: 'ada@example.com', post: false, address: '' };

@Component({
  selector: 'app-order-form',
  imports: [FormField],
  template: `
    <label for="order-email">Email</label>
    <input
      id="order-email"
      data-box="email"
      type="email"
      autocomplete="off"
      [formField]="order.email"
      [attr.aria-invalid]="shows(order.email)"
      [attr.aria-describedby]="shows(order.email) ? 'order-email-error' : null"
    />
    @if (shows(order.email)) {
      <p class="error" id="order-email-error">{{ order.email().errors()[0].message }}</p>
    }

    <label for="order-repeat">Repeat the email</label>
    <input
      id="order-repeat"
      data-box="repeat"
      type="email"
      autocomplete="off"
      [formField]="order.repeat"
      [attr.aria-invalid]="shows(order.repeat)"
      [attr.aria-describedby]="shows(order.repeat) ? 'order-repeat-error' : null"
    />
    @if (shows(order.repeat)) {
      <p class="error" id="order-repeat-error">{{ order.repeat().errors()[0].message }}</p>
    }

    <label class="check">
      <input type="checkbox" data-box="post" [formField]="order.post" />
      Send it by post
    </label>

    <label for="order-address">Address</label>
    <input
      id="order-address"
      data-box="address"
      autocomplete="off"
      [formField]="order.address"
      [attr.aria-invalid]="shows(order.address)"
      [attr.aria-describedby]="
        shows(order.address)
          ? 'order-address-error'
          : order.address().disabled()
            ? 'order-address-reason'
            : null
      "
    />
    @if (shows(order.address)) {
      <p class="error" id="order-address-error">{{ order.address().errors()[0].message }}</p>
    }
    @for (reason of order.address().disabledReasons(); track $index) {
      <p class="reason" id="order-address-reason">{{ reason.message }}</p>
    }
  `,
  styleUrl: './field.css',
})
export class OrderForm {
  private readonly model = signal(START);

  readonly order = form(this.model, (path) => {
    email(path.email, { message: 'Write an email address.' });
    validate(path.repeat, ({ value, valueOf }) =>
      value() === valueOf(path.email)
        ? undefined
        : { kind: 'mismatch', message: 'The two emails differ.' },
    );
    disabled(path.address, {
      when: ({ valueOf }) =>
        valueOf(path.post) ? false : 'Tick “Send it by post” to write an address.',
    });
    required(path.address, { message: 'Write the address to send it to.' });
  });

  protected shows(field: FieldTree<string>): boolean {
    return field().touched() && field().invalid();
  }
}
