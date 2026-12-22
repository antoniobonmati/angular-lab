import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div>
      <section>
        <h3>Why a component wants a private provider</h3>
        <p>
          A reusable component cannot know what people will project into it. With
          <code>viewProviders</code>, its working state stays its own: projected components cannot
          read it, and cannot pick it up by accident when they ask for the same token.
        </p>
      </section>

      <section>
        <h3>A directive on its tag does not see it either</h3>
        <p>
          A directive written on <code>&lt;app-card&gt;</code> sits on the same element, but it
          belongs to whoever wrote that tag. It gets what the page would get. The component itself
          does see its own <code>viewProviders</code>.
        </p>
      </section>

      <section>
        <h3>One token in both lists</h3>
        <p>
          You can have both. The component and its template get the one from
          <code>viewProviders</code>; projected content gets the one from <code>providers</code>.
        </p>
        <app-code-sample [code]="bothCode" />
      </section>

      <section>
        <h3>The hole: blocks and templates between the tags</h3>
        <p>
          Put the projected element inside <code>&#64;if</code>, <code>&#64;for</code> or
          <code>ng-template</code>, still between the card’s tags, and in Angular 22.3 it
          <em>does</em> see the <code>viewProviders</code>. A block has a view of its own, so
          climbing from it to the card looks like climbing from inside. Do not treat
          <code>viewProviders</code> as a security wall.
        </p>
        <app-code-sample [code]="holeCode" />
      </section>

      <section>
        <h3>Stamped here, written there</h3>
        <p>
          A template the page writes elsewhere and the card renders with
          <code>ngTemplateOutlet</code> still searches from the page. With
          <code>ngTemplateOutletInjector: 'outlet'</code> it searches from where it is rendered, so
          it can see what the card’s template sees.
        </p>
        <app-code-sample [code]="outletCode" />
      </section>

      <section>
        <h3>When private is the bug</h3>
        <p>
          A tabs component provides a service that its projected tabs must talk to. In
          <code>viewProviders</code> they cannot find it: if nothing else provides it, Angular
          throws <code>NG0201</code>. What the children you project need goes in
          <code>providers</code>.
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
  protected readonly bothCode = `@Component({
  selector: 'app-card',
  providers: [{ provide: THEME, useValue: 'for content' }],
  viewProviders: [{ provide: THEME, useValue: 'for my view' }],
})`;

  protected readonly holeCode = `<app-card>
  <app-badge />   <!-- root’s store -->

  @if (ready()) {
    <app-badge /> <!-- the card’s private store -->
  }
</app-card>`;

  protected readonly outletCode = `<!-- in the card's template -->
<ng-container
  *ngTemplateOutlet="rowTemplate(); injector: 'outlet'"
/>`;
}
