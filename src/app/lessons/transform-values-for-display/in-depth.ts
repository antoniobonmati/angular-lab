import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>One memory for each place</h3>
        <p>
          Each <code>| price</code> in a template has its own pipe object and remembers only its own
          last value and arguments. Three places with the same amount call it three times. There is
          no shared cache.
        </p>
      </section>

      <section>
        <h3>The same list is the same value</h3>
        <p>
          Angular compares with <code>Object.is</code>. A list you changed with <code>push()</code>
          is the same list, so a pure pipe is not called. Give it a new list.
        </p>
      </section>

      <section>
        <h3>Impure pipes</h3>
        <p>
          <code>pure: false</code> calls the pipe every time the template runs, whatever it is
          given. <code>AsyncPipe</code> needs that. Keep your own impure pipes very cheap, or do
          without.
        </p>
      </section>

      <section>
        <h3>Often a computed() is enough</h3>
        <p>
          When only one component needs the result, derive it there. A <code>computed()</code> runs
          again when a signal it read changes, whichever that is.
        </p>
        <app-code-sample [code]="computedCode" />
      </section>

      <section>
        <h3>The pipes you get</h3>
        <p>
          Import the one you use: <code>DatePipe</code>, <code>CurrencyPipe</code> and the others
          from <code>&#64;angular/common</code>. They format as <code>en-US</code> unless you set
          <code>LOCALE_ID</code>. Another locale also needs <code>registerLocaleData()</code>, or
          they fail with a message that says <code>NG0701</code>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly computedCode = `readonly prices = computed(() =>
  this.amounts().map((amount) => this.currency.sign() + amount),
);`;
}
