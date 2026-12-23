import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>The model is the list</h3>
        <p>
          There is no <code>push()</code> or <code>removeAt()</code> on the form. Change the array
          in your signal and the fields follow. <code>party.guests</code> has a
          <code>length</code> and can be looped over.
        </p>
      </section>

      <section>
        <h3>What keeps a field, and what does not</h3>
        <p>
          A spread copy keeps the hidden key, so editing with
          <code>&#123; ...guest, name &#125;</code> keeps the field. An object built from scratch,
          or a list loaded again from the server, gets new fields: nothing is touched or dirty.
        </p>
        <app-code-sample [code]="copyCode" />
      </section>

      <section>
        <h3>Rules for each item</h3>
        <p>
          <code>applyEach()</code> gives every item the rules, the ones added later too. Inside, a
          rule can read <code>index()</code> to know its place.
        </p>
      </section>

      <section>
        <h3>An empty list passes required</h3>
        <p>
          <code>required</code> does not mean “at least one” for an array. Ask for a length:
          <code>minLength(path.guests, 1)</code>.
        </p>
      </section>

      <section>
        <h3>Rules that compare items</h3>
        <p>
          A rule on the whole list sees all of them, and <code>validateTree()</code> can put the
          error on the one that is wrong.
        </p>
        <app-code-sample [code]="twiceCode" />
      </section>

      <section>
        <h3>Think of the keyboard</h3>
        <p>
          Removing a row removes the focused button. Move focus on purpose, to the next box or to
          the add button, with <code>focusBoundControl()</code>. The demo does.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly copyCode = `// Keeps the fields.
guests.map((guest) => ({ ...guest, name: guest.name.trim() }));
// Makes new ones.
guests.map((guest) => ({ name: guest.name.trim() }));`;

  protected readonly twiceCode = `validateTree(path.guests, ({ value, fieldTree }) =>
  value().flatMap((guest, index) =>
    value().findIndex((g) => g.name === guest.name) < index
      ? [{ kind: 'twice', fieldTree: fieldTree[index].name }]
      : [],
  ),
);`;
}
