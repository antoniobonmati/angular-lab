import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A model is an input and an output</h3>
        <p>
          <code>page = model(1)</code> gives the tag <code>[page]</code> and
          <code>(pageChange)</code>, and you may use only one. Bound one way, a write of the child
          stays in the child while the parent’s value does not change. When the parent’s value does
          change, it replaces it.
        </p>
      </section>

      <section>
        <h3>Up at once, down at the next render</h3>
        <p>
          When the child writes, the parent’s signal has the new value on the same line. When the
          parent writes, the child still reads the old one until Angular renders the parent.
        </p>
      </section>

      <section>
        <h3>A copy to edit</h3>
        <p>
          When the child must not change the parent’s value until “Save”, take an
          <code>input()</code> and edit a <code>linkedSignal()</code> of it. A new value from the
          parent starts the copy again.
        </p>
        <app-code-sample [code]="draftCode" />
      </section>

      <section>
        <h3>Shape the value on the way in</h3>
        <p>
          A bare attribute gives an input an empty string. With
          <code>booleanAttribute</code>, <code>&lt;app-dial compact /&gt;</code> means true. An
          input can have a <code>transform</code>; a model cannot.
        </p>
        <app-code-sample [code]="transformCode" />
      </section>

      <section>
        <h3>An output keeps nothing</h3>
        <p>
          <code>emit()</code> calls whoever listens at that moment. A listener that arrives later
          hears nothing of it. After the component is destroyed, <code>emit()</code> does nothing
          but warn <code>NG0953</code>.
        </p>
      </section>

      <section>
        <h3>Required inputs arrive after the constructor</h3>
        <p>
          The compiler refuses to read one there (<code>NG8118</code>), and reading it through a
          method throws <code>NG0950</code>. Read it in the template, a <code>computed()</code>, an
          effect or <code>ngOnInit()</code>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly draftCode = `readonly name = input.required<string>();
readonly draft = linkedSignal(() => this.name());
readonly saved = output<string>();`;

  protected readonly transformCode = `readonly compact = input(false, {
  transform: booleanAttribute,
});`;
}
