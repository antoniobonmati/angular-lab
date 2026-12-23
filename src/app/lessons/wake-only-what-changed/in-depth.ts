import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What can wake a block</h3>
        <p>
          <code>hydrate on idle</code>, <code>viewport</code>, <code>interaction</code> (a click or
          a key press), <code>hover</code>, <code>timer</code> and <code>immediate</code>, or
          <code>hydrate when</code> with your own condition.
        </p>
      </section>

      <section>
        <h3>Wake it when its data changes</h3>
        <p>
          If a sleeping block can become wrong, say so: <code>hydrate when</code> wakes it as soon
          as the condition is true. Otherwise keep what changes outside the block.
        </p>
        <app-code-sample [code]="whenCode" mark="hydrate when price() !== 3" />
      </section>

      <section>
        <h3>From the outside in</h3>
        <p>
          A block inside a sleeping block cannot wake alone. Angular wakes the outer ones first, so
          one click deep inside may fetch the code of several.
        </p>
      </section>

      <section>
        <h3>Never</h3>
        <p>
          <code>hydrate never</code> keeps the server’s HTML for good: nothing inside is created in
          the browser, so no listener there works. It suits text that only has to be read.
        </p>
      </section>

      <section>
        <h3>Only for what the server sent</h3>
        <p>
          <code>hydrate</code> triggers count on the first load of a server-rendered page. When the
          same view is created in the browser, as after following a link inside the app, the block
          loads by its <code>on</code> trigger instead, which is <code>idle</code> if you named
          none.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly whenCode = `@defer (hydrate on interaction; hydrate when price() !== 3) {
  <app-price-card name="Tea" [price]="price()" />
}`;
}
