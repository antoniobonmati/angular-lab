import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What the harness is</h3>
        <p>
          <code>RouterTestingHarness</code> creates a component with a <code>router-outlet</code>.
          Your routes, guards, resolvers and lazy loads run as in the app.
          <code>routeNativeElement</code> is the page on screen. One harness per test.
        </p>
      </section>

      <section>
        <h3>Say which page you expect</h3>
        <p>
          <code>navigateByUrl(url, SignInPage)</code> fails when another component is activated, and
          returns that component, typed, when it is right.
        </p>
      </section>

      <section>
        <h3>Inputs need the feature</h3>
        <p>
          A test's router has only what you give it. Without
          <code>withComponentInputBinding()</code>, a route parameter does not reach an
          <code>input()</code>, even if your app has it.
        </p>
        <app-code-sample [code]="providersCode" mark="withComponentInputBinding()" />
      </section>

      <section>
        <h3>Test leaving too</h3>
        <p>
          <code>canDeactivate</code> runs only on the way out: start on the page, change something,
          navigate away, and check where you are.
        </p>
      </section>

      <section>
        <h3>A redirect is not a failure</h3>
        <p>
          A guard that redirects still ends in a successful navigation, to another address. Assert
          on <code>Router.url</code>. A guard that returns <code>false</code> leaves you where you
          were.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly providersCode = `TestBed.configureTestingModule({
  providers: [provideRouter(routes, withComponentInputBinding())],
});`;
}
