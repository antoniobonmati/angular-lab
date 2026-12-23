import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What took Zone.js’s place</h3>
        <p>
          Nothing guesses any more. A signal your template reads, a listener in a template,
          <code>markForCheck()</code> (the <code>async</code> pipe calls it), an input set with
          <code>setInput()</code>: each asks a scheduler for one render, soon.
        </p>
      </section>

      <section>
        <h3>NgZone is still there, and does nothing</h3>
        <p>
          <code>run()</code> and <code>runOutsideAngular()</code> only call your function.
          <code>onStable</code> and <code>onMicrotaskEmpty</code> never emit, so code that waits for
          them waits for ever. To act once the screen is updated, use
          <code>afterNextRender()</code>.
        </p>
        <app-code-sample [code]="afterCode" mark="afterNextRender" />
      </section>

      <section>
        <h3>Who waits for your timer?</h3>
        <p>
          A test and a server wait for the app to be <b>stable</b>. Without zones they cannot see
          your timers or promises, and a server may send the page before your data is in it. Say
          what is pending. For an Observable there is <code>pendingUntilEvent()</code>, in developer
          preview.
        </p>
        <app-code-sample [code]="pendingCode" mark="run" />
      </section>

      <section>
        <h3>Old tests</h3>
        <p>
          <code>fakeAsync()</code> and <code>tick()</code> need Zone.js and fail without it. Use
          your test runner’s fake timers, then <code>await fixture.whenStable()</code>.
        </p>
      </section>

      <section>
        <h3>Moving an old app</h3>
        <p>
          A new project has no Zone.js. An old one keeps it with
          <code>provideZoneChangeDetection()</code> and the <code>zone.js</code> polyfill. Its
          components may also have counted on being checked every time:
          <code>ChangeDetectionStrategy.Eager</code> keeps that while you migrate, but starts no
          render by itself.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly afterCode = `this.items.update((items) => [...items, item]);
// The new row is not on the page yet.
afterNextRender(() => this.scrollToEnd(), { injector: this.injector });`;

  protected readonly pendingCode = `private readonly tasks = inject(PendingTasks);

load(): void {
  this.tasks.run(async () => this.books.set(await fetchBooks()));
}`;
}
