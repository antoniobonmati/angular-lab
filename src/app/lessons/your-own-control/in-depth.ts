import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>One thing is required</h3>
        <p>
          A <code>value</code> model, or a <code>checked</code> model for a checkbox kind of control
          (<code>FormCheckboxControl</code>). The interface is only the compiler’s check: the
          directive looks at the names.
        </p>
      </section>

      <section>
        <h3>The rest you ask for by declaring it</h3>
        <p>
          <code>disabled</code>, <code>readonly</code>, <code>hidden</code>, <code>invalid</code>,
          <code>errors</code>, <code>required</code>, <code>touched</code>, <code>dirty</code>,
          <code>pending</code>, <code>name</code>, <code>min</code>, <code>max</code>,
          <code>minLength</code>, <code>maxLength</code> and <code>pattern</code>. Each one you
          declare as an input is kept up to date.
        </p>
      </section>

      <section>
        <h3>Touched is yours to report</h3>
        <p>
          The form cannot know when somebody leaves your control. Emit <code>touch</code> when focus
          leaves all of it, or errors that wait for <code>touched</code> never show.
        </p>
        <app-code-sample [code]="touchCode" />
      </section>

      <section>
        <h3>Focus is yours too</h3>
        <p>
          <code>focusBoundControl()</code> calls your <code>focus()</code>. Without it, Angular
          tries your host element, which usually cannot take focus, and nothing happens.
        </p>
      </section>

      <section>
        <h3>Show errors, do not decide them</h3>
        <p>
          Keep rules in the form’s schema. Take <code>errors</code> and <code>invalid</code> as
          inputs to show them, so the same control fits every form.
        </p>
      </section>

      <section>
        <h3>When the box holds text and the model does not</h3>
        <p>
          <code>transformedValue()</code> parses what was typed. What it cannot parse leaves the
          model alone and becomes an error of the field.
        </p>
        <app-code-sample [code]="parseCode" />
      </section>

      <section>
        <h3>Outside a form</h3>
        <p>
          It is an ordinary model, so <code>[(value)]="stars"</code> works with no form at all. All
          of this is stable public API since Angular 22.0.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly touchCode = `// <fieldset (focusout)="leave($event)">
leave(event: FocusEvent): void {
  const next = event.relatedTarget as Node | null;
  if (!this.host.nativeElement.contains(next)) this.touch.emit();
}`;

  protected readonly parseCode = `readonly text = transformedValue(this.value, {
  parse: (text: string) =>
    Number.isNaN(Number(text))
      ? { error: { kind: 'parse', message: 'Not a number' } }
      : { value: Number(text) },
  format: (value) => String(value),
});`;
}
