import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Attach, do not build again</h3>
        <p>
          Hydration reads notes the server left in the HTML, finds the elements that are there and
          attaches to them. Without <code>provideClientHydration()</code>, the app throws the
          server’s elements away and makes new ones: focus and scroll inside them are lost.
        </p>
      </section>

      <section>
        <h3>The page must be what the server wrote</h3>
        <p>
          Code that changes the DOM by hand before hydration breaks the match, and so does invalid
          HTML that the browser repairs, such as a <code>div</code> inside a <code>p</code>. Angular
          reports <code>NG0500</code>. A component that cannot be hydrated can opt out, and is built
          again.
        </p>
        <app-code-sample [code]="skipCode" mark="ngSkipHydration" />
      </section>

      <section>
        <h3>What is replayed</h3>
        <p>
          Events for listeners written in a template, or in the <code>host</code> of a component
          inside it (not of the root component). A listener your code adds with
          <code>addEventListener</code> is unknown to the server. What the browser does by itself,
          such as typing in a field or following a link, needs no replay.
        </p>
      </section>

      <section>
        <h3>It is on already</h3>
        <p>
          Since Angular 22, <code>provideClientHydration()</code> turns on incremental hydration,
          and event replay with it. <code>withEventReplay()</code> is for an app that turns
          incremental hydration off and still wants the replay.
        </p>
      </section>

      <section>
        <h3>Ready to read is not ready to use</h3>
        <p>
          Hydration shows the page early. It does not make the code arrive sooner: until it has, the
          page only looks alive. The less there is to download, the shorter that time.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly skipCode = `@Component({
  selector: 'app-old-chart',
  host: { ngSkipHydration: 'true' },
  template: '…',
})
export class OldChart {}`;
}
