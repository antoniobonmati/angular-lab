import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What can start a load</h3>
        <p>
          With no trigger, <code>&#64;defer</code> waits until the browser is idle. The others are
          <code>on viewport</code>, <code>interaction</code>, <code>hover</code>,
          <code>timer</code> and <code>immediate</code>, and <code>when</code> with your own
          condition. <code>prefetch on</code> downloads early and shows later.
        </p>
        <app-code-sample [code]="prefetchCode" mark="prefetch on idle" />
      </section>

      <section>
        <h3>Start a little before</h3>
        <p>
          <code>on viewport</code> takes the options of the browser’s IntersectionObserver, except
          <code>root</code>. A <code>rootMargin</code> starts the load before the place is reached,
          so the visitor seldom sees the placeholder.
        </p>
        <app-code-sample [code]="marginCode" mark="rootMargin: '200px'" />
      </section>

      <section>
        <h3>What really leaves the first download</h3>
        <p>
          A standalone component, directive or pipe that the file uses only inside deferred blocks.
          If anything from the same <code>import</code> line is used elsewhere in the file, the code
          stays where it was, and nothing tells you. Check the list of files the build prints.
        </p>
      </section>

      <section>
        <h3>The blocks around it</h3>
        <p>
          <code>&#64;loading</code> shows while the file travels:
          <code>(after 100ms; minimum 500ms)</code> keeps it from flashing.
          <code>&#64;error</code> shows if the download fails. Angular does not try again: that
          block shows the error until the page is reloaded.
        </p>
      </section>

      <section>
        <h3>On a server-rendered page</h3>
        <p>
          Without a <code>hydrate</code> trigger, the server writes the placeholder, not the block.
          What the reader and the search engine get first is whatever you put there.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly prefetchCode = `@defer (on interaction; prefetch on idle) {
  <app-editor />
} @placeholder {
  <button type="button">Write a comment</button>
}`;

  protected readonly marginCode = `@defer (on viewport({ rootMargin: '200px' })) {
  <app-comments />
} @placeholder {
  <div class="wait"></div>
}`;
}
