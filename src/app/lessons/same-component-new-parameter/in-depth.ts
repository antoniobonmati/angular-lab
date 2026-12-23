import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>The snapshot is not the problem</h3>
        <p>
          <code>route.snapshot</code> read later gives the current values. What goes stale is a
          value you copied out of it once, in a field or in <code>ngOnInit</code>.
        </p>
      </section>

      <section>
        <h3>When the input arrives</h3>
        <p>
          The router sets the input after the constructor and before <code>ngOnInit</code>. The
          compiler refuses a required input read directly in the constructor, and an indirect read
          throws <code>NG0950</code>. Derive from it with <code>computed()</code>, which also
          follows every later change.
        </p>
      </section>

      <section>
        <h3>Reuse compares routes, not classes</h3>
        <p>
          The default strategy reuses a component when the new address matches the same route entry.
          Two entries with the same component, such as <code>books/:id</code> and
          <code>drafts/:id</code>, do not share one.
        </p>
      </section>

      <section>
        <h3>Query parameters too</h3>
        <p>
          A new query on the same route keeps the component and updates the input of that name. Take
          it out of the address and the input becomes <code>undefined</code>, not its first value.
        </p>
        <app-code-sample [code]="queryCode" />
      </section>

      <section>
        <h3>The same address does nothing</h3>
        <p>
          Navigating to the address you are on is ignored by default:
          <code>navigateByUrl()</code> answers <code>false</code> and nothing runs.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly queryCode = `// ?sort=title, and then no ?sort at all
readonly sort = input<string>();
protected readonly order = computed(() => this.sort() ?? 'date');`;
}
