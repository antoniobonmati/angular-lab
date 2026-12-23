import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Empty until the view is built</h3>
        <p>
          In the constructor, <code>viewChild()</code> is <code>undefined</code> and
          <code>viewChild.required()</code> has nothing to give: the compiler refuses the read
          (<code>NG8118</code>), and through a method it throws <code>NG0951</code>. Read a query in
          a <code>computed()</code>, an effect, a render hook or an event handler.
        </p>
      </section>

      <section>
        <h3>A signal changes before the page does</h3>
        <p>
          Right after <code>open.set(true)</code> there is no box yet: not in the DOM, not in the
          query. To touch the element, wait for the render with <code>afterNextRender()</code> or
          <code>afterRenderEffect()</code>. Neither runs on the server.
        </p>
      </section>

      <section>
        <h3>Ask for what you need</h3>
        <p>
          On a component, <code>#name</code> gives the component; on an element, an
          <code>ElementRef</code>. <code>read</code> asks for something else at the same place.
        </p>
        <app-code-sample [code]="readCode" />
      </section>

      <section>
        <h3>Projected content, one level down only</h3>
        <p>
          For what the page wrote between your tags there are <code>contentChild()</code> and
          <code>contentChildren()</code>. <code>contentChild</code> searches all the way down.
          <code>contentChildren</code> sees only direct children, unless you say
          <code>descendants: true</code>.
        </p>
        <app-code-sample [code]="deepCode" />
      </section>

      <section>
        <h3>A component is a wall</h3>
        <p>
          No query looks into the template of a child. Ask the child instead: give it an input, or a
          method that does the job. You can also query a class,
          <code>viewChildren(Item)</code>, and get the components themselves.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly readCode = `box = viewChild('name');
element = viewChild('name', { read: ElementRef });
place = viewChild('name', { read: ViewContainerRef });`;

  protected readonly deepCode = `items = contentChildren('item', {
  descendants: true,
});`;
}
