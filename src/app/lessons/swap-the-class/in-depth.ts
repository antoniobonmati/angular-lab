import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div>
      <section>
        <h3>The new object lives where the recipe is</h3>
        <p>
          A <code>useClass</code> object is built by the injector that holds the line, and its own
          <code>inject()</code> calls search from there. So a class that usually sees only root can
          now see the component’s providers.
        </p>
        <app-code-sample [code]="insideCode" />
      </section>

      <section>
        <h3>An alias looks from where it is written</h3>
        <p>
          <code>useExisting</code> is resolved from the injector that holds it, not from whoever
          asked. A child with its own <code>AuditLogger</code> that asks for <code>Logger</code>
          still gets the one the alias can see.
        </p>
      </section>

      <section>
        <h3>The compiler does not check the swap</h3>
        <p>
          <code>useClass</code> accepts any class. One without a <code>log()</code> method compiles,
          and fails only when something calls it. Extending or implementing the name you replace
          lets TypeScript catch it.
        </p>
      </section>

      <section>
        <h3>The last line wins</h3>
        <p>
          Two providers for one token in the same list are not an error: the later one replaces the
          earlier. That is how a test or an app config overrides a default.
        </p>
        <app-code-sample [code]="lastCode" />
      </section>

      <section>
        <h3>An alias needs a target</h3>
        <p>
          <code>useExisting</code> creates nothing. If no injector can provide the target, asking
          for the alias throws <code>NG0201</code>.
        </p>
      </section>

      <section>
        <h3>A value or a function instead of a class</h3>
        <p>
          <code>useValue</code> hands over an object you already made. <code>useFactory</code> runs
          a function that may call <code>inject()</code>, so it can choose which object to return.
        </p>
        <app-code-sample [code]="factoryCode" />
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
  protected readonly insideCode = `@Service()
export class AuditLogger extends Logger {
  // From a component's useClass line, this can find
  // what that component provides.
  private readonly source = inject(SOURCE);
}`;

  protected readonly lastCode = `providers: [
  { provide: Logger, useClass: AuditLogger },
  { provide: Logger, useClass: SilentLogger }, // this one
];`;

  protected readonly factoryCode = `{
  provide: Logger,
  useFactory: () =>
    inject(SETTINGS).audit
      ? inject(AuditLogger)
      : new SilentLogger(),
}`;
}
