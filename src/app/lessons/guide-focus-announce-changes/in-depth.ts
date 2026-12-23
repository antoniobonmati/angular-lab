import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Waiting for the render</h3>
        <p>
          <code>afterNextRender()</code> runs once, after the page is updated, and only in the
          browser. In a field or a constructor it needs nothing. Inside an event handler, give it an
          <code>injector</code>, or it throws <code>NG0203</code>.
        </p>
      </section>

      <section>
        <h3><code>track</code> can hide the mistake</h3>
        <p>
          With <code>track $index</code> Angular keeps the rows in place and moves the texts. A
          focus moved too early then stays on the second button, which now shows the third task. It
          looks right by luck: track by the item and the mistake appears.
        </p>
      </section>

      <section>
        <h3>A status line has to be there first</h3>
        <p>
          Screen readers listen for changes in a live region that already exists. Keep the
          <code>role="status"</code> element in the template and change only its text: one inside an
          <code>&#64;if</code> that appears with its message is often not read.
          <code>&#64;angular/core</code>
          has no announcer; a signal in a live region is enough.
        </p>
      </section>

      <section>
        <h3>ARIA in templates</h3>
        <p>
          <code>[aria-label]</code> and <code>[attr.aria-label]</code> both write the attribute. But
          on a component with an input called <code>aria-label</code>, the first one goes to the
          input and no attribute is written.
        </p>
        <app-code-sample [code]="ariaCode" />
      </section>

      <section>
        <h3>A new page does not move the focus</h3>
        <p>
          The router changes what is on screen and leaves the focus alone. Move it yourself after
          each navigation, to the new heading, which needs <code>tabindex="-1"</code>. This site
          does that.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly ariaCode = `<button [aria-label]="name()">×</button>
<app-toggle [aria-label]="name()" />`;
}
