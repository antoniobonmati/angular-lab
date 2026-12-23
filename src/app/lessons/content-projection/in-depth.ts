import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>The page owns it</h3>
        <p>
          A binding in projected content reads the fields of the page, not of the panel, and is
          checked when the page is. The panel cannot pass it an input. For that, the panel stamps a
          template and hands it data.
        </p>
      </section>

      <section>
        <h3>No slot takes it, and it still runs</h3>
        <p>
          Give a component with only <code>&lt;ng-content select="[title]" /&gt;</code> a child that
          matches nothing. You will not see it, but it is created: its constructor runs and it can
          call your server.
        </p>
      </section>

      <section>
        <h3>Slots and their fallback</h3>
        <p>
          What matches no <code>select</code> goes to the plain <code>&lt;ng-content /&gt;</code>.
          Text between the tags of a slot shows when nothing lands there. An <code>&#64;if</code>
          that drew nothing still counts as something, so the fallback stays hidden.
        </p>
        <app-code-sample [code]="slotsCode" />
      </section>

      <section>
        <h3>One content, one place</h3>
        <p>
          Two plain slots do not give two copies: the content goes to the last one. To draw
          something twice, take it as an <code>&lt;ng-template&gt;</code> and stamp it with
          <code>ngTemplateOutlet</code>.
        </p>
      </section>

      <section>
        <h3>Into a slot it does not match</h3>
        <p>
          <code>ngProjectAs</code> tells Angular which selector an element should be matched as. The
          element itself does not change.
        </p>
        <app-code-sample [code]="asCode" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly slotsCode = `<header>
  <ng-content select="[title]">No title</ng-content>
</header>
<ng-content />`;

  protected readonly asCode = `<app-card>
  <b ngProjectAs="[title]">Hello</b>
</app-card>`;
}
