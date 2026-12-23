import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>optional is a different question</h3>
        <p>
          The other options say where to look. <code>optional</code> says what happens when nothing
          is there: <code>null</code> instead of the error <code>NG0201</code>.
        </p>
      </section>

      <section>
        <h3>self means the element, not your class</h3>
        <p>
          Every directive and component on one element shares one injector. So
          <code>self: true</code> also finds what a neighbour on the same tag provides.
        </p>
      </section>

      <section>
        <h3>The host is who wrote the element</h3>
        <p>
          For projected content, <code>host: true</code> stops at the component whose template
          contains the element, not at the box that displays it. A block like <code>&#64;if</code>
          adds no host of its own.
        </p>
        <p>
          It never reaches an environment injector, so an app-wide provider is invisible to it.
          Without <code>optional</code>, that is an error even though the service exists.
        </p>
      </section>

      <section>
        <h3>skipSelf finds your parent</h3>
        <p>
          A menu inside a menu would find itself. <code>skipSelf</code> starts above, which gives
          the outer one.
        </p>
        <app-code-sample [code]="menuCode" />
      </section>

      <section>
        <h3>The same options in services</h3>
        <p>
          In a service created by an environment injector, <code>self</code> means that injector
          alone, and <code>skipSelf</code> starts at its parent.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly menuCode = `@Directive({ selector: '[appMenu]' })
export class Menu {
  readonly parent: Menu | null = inject(Menu, { skipSelf: true, optional: true });
  readonly depth: number = this.parent ? this.parent.depth + 1 : 0;
}`;
}
