import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What tells Angular</h3>
        <p>
          In your code it is one of these: a listener in a template or in <code>host</code>, a
          signal a template read, an input that received a new value, or
          <code>markForCheck()</code>, which the <code>async</code> pipe calls for you.
        </p>
      </section>

      <section>
        <h3>There is no Zone.js here</h3>
        <p>
          A timer, a promise or a response that writes a plain field changes the data and not the
          screen. Older apps used Zone.js to run a check after every such event. Without it, put
          what the template shows in a signal.
        </p>
        <app-code-sample [code]="plainCode" />
      </section>

      <section>
        <h3>OnPush is the default</h3>
        <p>
          A component is skipped unless one of those reasons marks it. With
          <code>ChangeDetectionStrategy.Eager</code> it is also checked every time the render
          reaches it, needed or not.
        </p>
      </section>

      <section>
        <h3>Inputs are compared, not inspected</h3>
        <p>
          The parent gives the child a value again only when it is a different one, by
          <code>Object.is</code>. A changed property inside the same object or array is not seen.
        </p>
      </section>

      <section>
        <h3>Marked now, rendered soon</h3>
        <p>
          Nothing renders on the line that sets a signal. Angular schedules one render, so five
          changes in one go cost one. A signal set to the value it has schedules nothing.
        </p>
      </section>

      <section>
        <h3>Running is not redrawing</h3>
        <p>
          A template that runs compares each binding with what it showed last and touches the page
          only where they differ. The cost of the empty click above was work for Angular, not for
          the screen.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly plainCode = `status = 'saving';

save(): void {
  // The field changes. The screen still says "saving".
  setTimeout(() => (this.status = 'saved'), 1000);
}`;
}
