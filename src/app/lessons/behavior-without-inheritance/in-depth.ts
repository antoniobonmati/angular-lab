import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>On every use, decided when you build</h3>
        <p>
          A host directive comes with its component wherever the component is used. The page does
          not write it, its selector is not needed, and the page cannot take it off.
        </p>
      </section>

      <section>
        <h3>Inputs and outputs stay private</h3>
        <p>
          The page sees only the ones you list, under the name you give. If the template also writes
          the directive itself, Angular uses that match, with every input public.
        </p>
        <app-code-sample [code]="exposeCode" />
        <p>
          Two behaviors cannot expose one shared input under two different names: the compiler
          refuses it (<code>NG8024</code>).
        </p>
      </section>

      <section>
        <h3>The component has the last word</h3>
        <p>
          The host directive is created before the component, and its host bindings are applied
          first. When both set the same attribute, the component’s value stays.
        </p>
      </section>

      <section>
        <h3>Not one class, several objects</h3>
        <p>
          With <code>extends</code> you get one base class, and its fields and yours share one
          object. Host directives can be many. Each keeps its own fields, and they reach each other
          with <code>inject()</code>.
        </p>
      </section>

      <section>
        <h3>Behavior, not markup</h3>
        <p>
          A directive has no template. What it adds is host bindings, listeners and logic. To share
          a piece of screen, write a component and project into it.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly exposeCode = `hostDirectives: [
  {
    directive: Hint,
    inputs: ['appHint: hint'],
  },
],`;
}
