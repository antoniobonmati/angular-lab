import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div>
      <section>
        <h3>Destroyed does not mean gone</h3>
        <p>
          <code>ngOnDestroy</code> is only a call. The object stays in memory while something points
          at it. A timer, a socket or a subscription keeps running, and keeps the object with it,
          until your code stops it.
        </p>
      </section>

      <section>
        <h3>The order of the goodbyes</h3>
        <p>
          When one injector is destroyed, every <code>ngOnDestroy</code> runs first, then the
          <code>DestroyRef</code> callbacks. The log above shows it.
        </p>
      </section>

      <section>
        <h3>Prefer DestroyRef in a service</h3>
        <p>
          It works however the service was provided. Its <code>destroyed</code> flag also tells you,
          after an <code>await</code>, that nobody is waiting for the result any more.
        </p>
        <app-code-sample [code]="destroyedCode" />
      </section>

      <section>
        <h3>Never created, never destroyed</h3>
        <p>
          A provider that nothing injected has no object, so there is nothing to call. Do not put
          work that must always happen in an <code>ngOnDestroy</code> of a service nobody may ask
          for.
        </p>
      </section>

      <section>
        <h3>A value you made yourself</h3>
        <p>
          On a component, a <code>useValue</code> object never gets <code>ngOnDestroy</code>. In a
          route’s or the app’s injector it does, once something has injected it, even though you
          created it. Do not share one such object between injectors that are destroyed.
        </p>
      </section>

      <section>
        <h3>Leaving a route destroys less than you think</h3>
        <p>
          The page’s component is destroyed, but the route’s injector is not. So
          <code>takeUntilDestroyed()</code> in a route’s service does not fire when you leave, and
          its subscription keeps running. <code>withAutoCleanupInjectors()</code>, public since
          Angular 22.2, makes the router destroy those injectors.
        </p>
        <app-code-sample [code]="cleanupCode" />
      </section>
    </div>
  `,
  styles: `
    :host {
      display: block;
      grid-column: 1 / -1;
      margin-top: 48px;
    }

    /* Two columns read top to bottom; one on phones. */
    div {
      columns: 2;
      column-gap: clamp(28px, 4vw, 64px);
      margin-top: 12px;
    }

    section {
      display: grid;
      gap: 12px;
      padding-bottom: 28px;
      break-inside: avoid;
    }

    h2 {
      font-size: 1.7rem;
    }

    h3 {
      font-size: 1.2rem;
      line-height: 1.3;
    }

    @media (max-width: 860px) {
      div {
        columns: 1;
      }
    }
  `,
})
export class InDepth {
  protected readonly destroyedCode = `private readonly destroyRef = inject(DestroyRef);

async load(): Promise<void> {
  const books = await this.fetchBooks();
  if (!this.destroyRef.destroyed) this.books.set(books);
}`;

  protected readonly cleanupCode = `provideRouter(
  routes,
  withAutoCleanupInjectors(),
);`;
}
