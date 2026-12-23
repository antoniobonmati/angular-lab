import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Cheap rules first</h3>
        <p>
          An async rule waits until every synchronous rule on the field passes. Say what you can
          check yourself, <code>required</code> and a length, and the server is not asked about
          nonsense.
        </p>
      </section>

      <section>
        <h3>Pending is neither</h3>
        <p>
          While the answer is on its way, <code>pending()</code> is true and both
          <code>valid()</code> and <code>invalid()</code> are false. Enable a button on
          <code>valid()</code>, not on <code>!invalid()</code>.
        </p>
      </section>

      <section>
        <h3>submit() does not wait</h3>
        <p>
          By default a pending check does not stop <code>submit()</code>: the action runs. To send
          only what is known to be valid, ignore nothing.
        </p>
        <app-code-sample [code]="submitCode" />
      </section>

      <section>
        <h3>The server has the last word</h3>
        <p>
          Somebody can take the name between your check and your save. Check again when you save,
          and return that error from the submit action, on its field.
        </p>
      </section>

      <section>
        <h3>Say what failure means</h3>
        <p>
          <code>onError</code> turns a failed check into field errors. If it returns nothing, the
          field is valid. <code>reloadValidation()</code> asks again, for a “try again” button.
        </p>
      </section>

      <section>
        <h3>Two different waits</h3>
        <p>
          The <code>debounce</code> option delays only this check. The
          <code>debounce(path.title, 300)</code> rule delays the model itself, so every rule, and
          everything that reads the model, waits with it.
        </p>
      </section>

      <section>
        <h3>Not only HTTP</h3>
        <p>
          <code>validateHttp()</code> is built on <code>httpResource</code>.
          <code>validateAsync()</code> takes any resource: you give it the parameters, the resource
          and what the result means. The task below does that.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly submitCode = `submit(this.book, {
  ignoreValidators: 'none', // the default is 'pending'
  action: async (book) => this.save(book().value()),
});`;
}
