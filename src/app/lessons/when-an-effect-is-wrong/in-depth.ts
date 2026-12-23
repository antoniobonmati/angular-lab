import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>When it runs</h3>
        <p>
          At least once, and never on the line that created it. After a change it is scheduled: a
          component’s effect runs while that component is rendered. Several changes before that cost
          one run, with the last values.
        </p>
      </section>

      <section>
        <h3>It can run with nothing new</h3>
        <p>
          Set a count to 1 and back to 0 before the effect runs, and it still runs: the signal
          changed twice. Read it through a <code>computed()</code> whose answer stayed the same, and
          it does not.
        </p>
      </section>

      <section>
        <h3>What wakes it</h3>
        <p>
          Every signal read while it runs, also inside the functions it calls. One extra read, say
          the user’s name for a log line, and a new user runs it again. Wrap that read in
          <code>untracked()</code>.
        </p>
        <app-code-sample [code]="untrackedCode" />
      </section>

      <section>
        <h3>Clean up what it started</h3>
        <p>
          <code>onCleanup</code> runs before the next run and when the effect is destroyed. A
          component’s effect is destroyed with the component.
        </p>
        <app-code-sample [code]="cleanupCode" />
      </section>

      <section>
        <h3>Three jobs that are not for it</h3>
        <p>
          A value worked out from state is <code>computed()</code>, or
          <code>linkedSignal()</code> if the visitor may change it: an effect may write a signal,
          and nothing warns you. A reaction to a click belongs in the click. Loading data is
          <code>resource()</code> or <code>httpResource()</code>.
        </p>
      </section>

      <section>
        <h3>Where it fits</h3>
        <p>
          Keeping something that does not know signals equal to your state: browser storage, the
          page title, a map or chart library. When you must measure or draw on the page itself,
          <code>afterRenderEffect()</code> runs once the page shows the new values.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly untrackedCode = `effect(() => {
  const text = this.text(); // wakes the effect
  const user = untracked(this.user); // only looked at
  console.log(user, 'wrote', text);
});`;

  protected readonly cleanupCode = `effect((onCleanup) => {
  const id = setInterval(() => this.refresh(), this.every());
  onCleanup(() => clearInterval(id));
});`;
}
