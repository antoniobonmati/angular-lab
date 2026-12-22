import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div>
      <section>
        <h3>Adding to the list from below</h3>
        <p>
          To extend the outer list, provide the token <em>without</em>&ngsp;<code>multi</code>, with
          a factory that reads the outer one. <code>skipSelf</code> matters: without it the factory
          would ask for itself.
        </p>
        <app-code-sample [code]="extendCode" />
      </section>

      <section>
        <h3>One array, built when first asked</h3>
        <p>
          Each injector keeps one list of recipes for the token. The first
          <code>inject()</code> runs them in the order of the provider lines, and later ones get the
          very same array. Copy it before changing it, or everyone sees your change.
        </p>
      </section>

      <section>
        <h3>A default is lost with the first value</h3>
        <p>
          A token may have a default factory. One multi provider replaces it: the default is not
          added to the array. Angular meets this itself: <code>provideHttpClient()</code> has to
          list its built-in XSRF interceptor again, next to yours.
        </p>
        <app-code-sample [code]="defaultCode" />
      </section>

      <section>
        <h3>Nothing registered is not an empty list</h3>
        <p>
          With no provider and no default, <code>inject()</code> throws <code>NG0201</code>. A
          plugin point that may have no plugins has to say so.
        </p>
        <app-code-sample [code]="optionalCode" />
      </section>

      <section>
        <h3>All lines say multi, or none</h3>
        <p>
          In the app’s or a route’s providers, mixing a multi and a plain provider for one token
          throws while developing. It is easy to do by forgetting <code>multi: true</code> on one
          line.
        </p>
      </section>

      <section>
        <h3>You already use it</h3>
        <p>
          <code>withInterceptors()</code> registers each interceptor as a multi provider, so their
          order in the array is the order they run in.
        </p>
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
  protected readonly extendCode = `providers: [
  {
    provide: EXPORT_FORMATS,
    useFactory: () => [
      ...inject(EXPORT_FORMATS, { skipSelf: true }),
      'PDF',
    ],
  },
];`;

  protected readonly defaultCode = `const FORMATS = new InjectionToken<string[]>('FORMATS', {
  factory: () => ['CSV'],
});

// inject(FORMATS) returns ['PDF'], not ['CSV', 'PDF']
{ provide: FORMATS, useValue: 'PDF', multi: true }`;

  protected readonly optionalCode = `const plugins = inject(PLUGINS, { optional: true }) ?? [];`;
}
