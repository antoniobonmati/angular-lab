// A form over a signal, with three places where the name can be read.
import { Component, signal } from '@angular/core';
import { debounce, FieldTree, form, FormField } from '@angular/forms/signals';

interface Profile {
  readonly name: string;
}

const VIEW = `
  <label for="profile-name">Name</label>
  <input id="profile-name" autocomplete="off" [formField]="profile.name" />
  <dl>
    <div>
      <dt><code>model().name</code></dt>
      <dd>{{ model().name }}</dd>
    </div>
    <div>
      <dt><code>profile.name().value()</code></dt>
      <dd>{{ profile.name().value() }}</dd>
    </div>
    <div>
      <dt><code>profile.name().controlValue()</code></dt>
      <dd>{{ profile.name().controlValue() }}</dd>
    </div>
  </dl>
`;

abstract class ProfileForm {
  readonly model = signal<Profile>({ name: 'Ada' });
  abstract readonly profile: FieldTree<Profile>;
}

/** No rules at all: what the box holds goes straight to the model. */
@Component({
  selector: 'app-profile-now',
  imports: [FormField],
  template: VIEW,
  styleUrl: './field.css',
})
export class ProfileNow extends ProfileForm {
  readonly profile = form(this.model);
}

/** The name waits in the box until the visitor leaves it. */
@Component({
  selector: 'app-profile-on-blur',
  imports: [FormField],
  template: VIEW,
  styleUrl: './field.css',
})
export class ProfileOnBlur extends ProfileForm {
  readonly profile = form(this.model, (path) => debounce(path.name, 'blur'));
}
