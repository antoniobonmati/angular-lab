import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A signal you can write, with a way back</h3>
        <p>
          <code>set()</code> and <code>update()</code> work as on any signal. When the source
          changes, the computation replaces what you wrote. A <code>computed()</code> has no
          <code>set()</code>.
        </p>
      </section>

      <section>
        <h3>The first time there is no previous</h3>
        <p>
          <code>previous</code> is <code>undefined</code> on the first run. After that it holds
          <code>source</code> and <code>value</code> as they were, including a value the visitor
          set.
        </p>
      </section>

      <section>
        <h3>Everything it reads resets it</h3>
        <p>
          With <code>source</code> written out, it is easy to think only the source counts. It does
          not: a signal read inside <code>computation</code> resets the choice too. Use
          <code>untracked()</code> for what should only be looked at.
        </p>
        <app-code-sample [code]="untrackedCode" />
      </section>

      <section>
        <h3>Make the source as small as the reason</h3>
        <p>
          If only another country should reset the choice, do not use the whole country object as
          the source. A computed of its code stays equal when other fields change.
        </p>
        <app-code-sample [code]="narrowCode" />
      </section>

      <section>
        <h3>It waits to be read</h3>
        <p>
          Like <code>computed()</code>, it computes at the next read. A source that changed twice in
          between is seen once, and <code>previous.source</code> is the one from the last run.
          <code>set()</code> right after a source change computes first, then writes, so your value
          stays.
        </p>
      </section>

      <section>
        <h3>Not for values nobody writes</h3>
        <p>
          If no code ever calls <code>set()</code>, use <code>computed()</code>. It says more: this
          value cannot disagree with its source.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly untrackedCode = `readonly quantity = linkedSignal({
  source: this.product,
  // A new default must not undo what the visitor typed.
  computation: () => untracked(this.defaultQuantity),
});`;

  protected readonly narrowCode = `readonly code = computed(() => this.country().code);

readonly city = linkedSignal({
  source: this.code,
  computation: () => '',
});`;
}
