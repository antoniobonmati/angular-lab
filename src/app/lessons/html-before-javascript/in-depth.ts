import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Three ways to serve a page</h3>
        <p>
          Each server route chooses one. <code>RenderMode.Prerender</code> writes the HTML when you
          build: fast to serve, and as old as the build. <code>RenderMode.Server</code> writes it
          for each request. <code>RenderMode.Client</code> sends an empty page that the browser
          fills.
        </p>
        <app-code-sample [code]="routesCode" mark="RenderMode.Server" />
      </section>

      <section>
        <h3>There is no browser there</h3>
        <p>
          No <code>window</code>, no <code>localStorage</code>, no screen size. Code that needs them
          goes in <code>afterNextRender</code>. This site reads your saved progress there, which is
          why its HTML knows nothing about you.
        </p>
      </section>

      <section>
        <h3>Data is asked for once</h3>
        <p>
          With <code>provideClientHydration()</code>, the answer to an <code>HttpClient</code> GET
          made on the server travels inside the HTML. The browser uses it and does not ask again
          while the page starts.
        </p>
      </section>

      <section>
        <h3>The file is what arrives first</h3>
        <p>
          Put in the template what the reader needs to read. If something can only be known in the
          browser, keep room for it, so the page does not jump when it appears.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly routesCode = `export const serverRoutes: ServerRoute[] = [
  { path: 'account', renderMode: RenderMode.Client },
  { path: 'books/:id', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Prerender },
];`;
}
