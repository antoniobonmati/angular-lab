import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A rule is a reactive function</h3>
        <p>
          <code>valueOf()</code> reads another field’s value and <code>stateOf()</code> its state.
          Whatever a rule reads, also a signal outside the form, runs it again when it changes.
          There is nothing to subscribe to and nothing to re-check by hand.
        </p>
      </section>

      <section>
        <h3>Where errors are</h3>
        <p>
          <code>errors()</code> is a field’s own. <code>errorSummary()</code> is its own and
          everything below it, so on the form it is every error. <code>validateTree()</code> is a
          rule on a group that may put the error on any field inside.
        </p>
        <app-code-sample [code]="treeCode" />
      </section>

      <section>
        <h3>Switched off means not checked</h3>
        <p>
          A <code>disabled</code>, <code>hidden</code> or <code>readonly</code> field has no errors
          and does not make the form invalid. <code>hidden</code> does not take anything off the
          page: do that with <code>&#64;if</code>.
        </p>
      </section>

      <section>
        <h3>What required calls empty</h3>
        <p>
          <code>''</code>, <code>null</code>, <code>false</code> (so it works for “I accept”) and a
          number that is not one. <code>0</code> and an empty list are not empty.
        </p>
      </section>

      <section>
        <h3>Rules that apply only sometimes</h3>
        <p>
          Give one rule <code>when</code>, or put a group of them behind <code>applyWhen()</code>.
        </p>
        <app-code-sample [code]="whenCode" />
      </section>

      <section>
        <h3>Rules from somewhere else</h3>
        <p>
          <code>validateStandardSchema()</code> accepts a schema from any library that follows
          Standard Schema, such as zod, and puts each issue on its field.
        </p>
      </section>

      <section>
        <h3>Sending</h3>
        <p>
          <code>submit()</code>, which <code>[formRoot]</code> calls, marks every field touched and
          runs your action only if nothing is invalid. The action may return errors from the server
          for any field; each goes away when that field changes.
        </p>
        <app-code-sample [code]="submitCode" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly treeCode = `validateTree(path, ({ value, fieldTree }) =>
  value().to >= value().from
    ? undefined
    : { kind: 'order', fieldTree: fieldTree.to },
);`;

  protected readonly whenCode = `required(path.zip, {
  when: ({ valueOf }) => valueOf(path.post),
});

applyWhen(path, ({ value }) => value().post, (posted) => {
  required(posted.zip);
  required(posted.city);
});`;

  protected readonly submitCode = `submission: {
  action: async (form) => {
    const taken = await this.api.register(form().value());
    return taken
      ? { kind: 'server', fieldTree: form.email, message: 'In use.' }
      : undefined;
  },
}`;
}
