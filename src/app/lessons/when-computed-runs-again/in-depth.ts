import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A change runs no function</h3>
        <p>
          Setting a signal only marks what depends on it as possibly old. The work happens at the
          next read: the computed first asks its own dependencies whether they really changed, and
          runs only if one did. Nobody reading means no run at all, and ten changes before a read
          cost one run.
        </p>
      </section>

      <section>
        <h3>It depends on what it read last time</h3>
        <p>
          The list of dependencies is rebuilt on every run. A signal behind an <code>if</code> that
          was not taken is not on it, so changing that signal does nothing.
        </p>
        <app-code-sample [code]="branchCode" />
      </section>

      <section>
        <h3>Say what equal means</h3>
        <p>
          When the result has to be an object, give <code>computed()</code> an
          <code>equal</code> function. A run whose result is equal stops there.
        </p>
        <app-code-sample [code]="equalCode" />
      </section>

      <section>
        <h3>The same value says nothing</h3>
        <p>
          A signal set to the value it already has changes nothing. So
          <code>items().push(x)</code> followed by <code>items.set(items())</code> is invisible: it
          is the same array. Make a new one.
        </p>
      </section>

      <section>
        <h3>Read without depending</h3>
        <p>
          Inside <code>untracked()</code> you get the value, but a change to it does not make the
          computed old. It is used the next time something else does.
        </p>
        <app-code-sample [code]="untrackedCode" />
      </section>

      <section>
        <h3>Never half updated</h3>
        <p>
          A computed that reads two computeds of the same signal never sees one new and one old:
          each dependency is brought up to date before its value is handed over.
        </p>
      </section>

      <section>
        <h3>What the function may not do</h3>
        <p>
          Writing a signal inside it throws <code>NG0600</code>. If it throws, the error is kept
          like a result: every read throws it again, without running, until a dependency changes.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly branchCode = `readonly label = computed(() =>
  this.detailed() ? this.name() + ' ' + this.price() : this.name(),
);
// While detailed() is false, a new price runs nothing.`;

  protected readonly equalCode = `readonly delivery = computed(
  () => ({ free: this.total() >= 30 }),
  { equal: (a, b) => a.free === b.free },
);`;

  protected readonly untrackedCode = `readonly label = computed(
  () => this.name() + ' ' + untracked(this.currency),
);`;
}
