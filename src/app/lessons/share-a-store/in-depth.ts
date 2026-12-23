import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Everything below the route shares it</h3>
        <p>
          Every route under <code>shop</code>, however deep, and lazily loaded children too, gets
          the same store. A route outside <code>shop</code> gets none, and injecting it there is
          <code>NG0201</code>.
        </p>
        <p>
          The parent route needs no component for this. <code>path</code>,
          <code>providers</code> and <code>children</code> are enough.
        </p>
      </section>

      <section>
        <h3>Sharing goes down, never up</h3>
        <p>
          A layout on the parent route cannot show the cart count if only a child route provides the
          store. Its <code>inject()</code> never looks into its children. Provide the store where
          the highest reader is.
        </p>
      </section>

      <section>
        <h3>To start fresh, provide it on the layout</h3>
        <p>
          A route’s store is normally still there when you come back to the shop. If each visit
          should start empty, list it in the <code>providers</code> of the component that holds
          <code>&lt;router-outlet&gt;</code>. The child pages still share it, and it goes away with
          that component.
        </p>
        <app-code-sample [code]="layoutCode" />
      </section>

      <section>
        <h3>Say that root must not provide it</h3>
        <p>
          With <code>autoProvided: false</code>, a route that forgets the provider fails at once.
          With a root service it would work, silently, with a second store.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly layoutCode = `@Component({
  selector: 'app-shop-layout',
  imports: [RouterOutlet],
  providers: [CartStore],
  template: '<router-outlet />',
})
export class ShopLayout {}`;
}
