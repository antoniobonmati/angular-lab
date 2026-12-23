import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Where the two trees come from</h3>
        <p>
          An element injector belongs to one element with a component or a directive. It follows
          your templates. An environment injector belongs to the app, to a route with
          <code>providers</code>, or to a call of <code>createEnvironmentInjector()</code>. It knows
          nothing about templates.
        </p>
      </section>

      <section>
        <h3>A service cannot look back at the elements</h3>
        <p>
          A root service is created in root, so its own <code>inject()</code> calls start there. A
          card that provides <code>SIZE</code> changes nothing for it, even when a component inside
          the card was the first to ask for the service.
        </p>
        <app-code-sample [code]="serviceCode" />
      </section>

      <section>
        <h3>Two functions called createComponent</h3>
        <p>
          The method on <code>ViewContainerRef</code> starts in the element tree around the
          container. The plain function has no element parent: nothing from the page is visible
          unless you pass <code>elementInjector</code>.
        </p>
        <app-code-sample [code]="functionCode" />
      </section>

      <section>
        <h3>The end of the line</h3>
        <p>
          Above the app’s root sits the platform injector, and above that the null injector. There
          the lookup fails with <code>NG0201</code>, unless you asked with
          <code>optional: true</code>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly serviceCode = `@Service()
export class Ruler {
  // Always root's answer, never a card's.
  readonly size = inject(SIZE, { optional: true });
}`;

  protected readonly functionCode = `createComponent(Toast, {
  environmentInjector,
  elementInjector: this.injector,
});`;
}
