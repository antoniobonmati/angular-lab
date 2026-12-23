import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What happens, in order</h3>
        <p>
          The router runs the guards and resolvers and loads the code. Only then does it call
          <code>document.startViewTransition()</code>. The browser photographs the old page, the
          router swaps the components, Angular renders, and the browser animates from the photograph
          to the new page. A slow download happens before all of it.
        </p>
      </section>

      <section>
        <h3>The whole document, not the outlet</h3>
        <p>
          The browser captures the entire page. Parts that did not change look still, but they are
          part of the animation. A <code>view-transition-name</code> moves one element on its own;
          give each name to one element at a time.
        </p>
      </section>

      <section>
        <h3>Reduced motion is yours to handle</h3>
        <p>
          The router does not look at the visitor’s setting. Turn the animations off yourself, in
          your global stylesheet.
        </p>
        <app-code-sample [code]="reducedCode" />
      </section>

      <section>
        <h3>A skip shows as an error in development</h3>
        <p>
          <code>skipTransition()</code> rejects the transition’s <code>ready</code> promise, and in
          development mode the router logs that. The page still changes, and a production build says
          nothing.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly reducedCode = `@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}`;
}
