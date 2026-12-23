import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>There and back</h3>
        <p>
          A request passes the interceptors in the order of the list. The answer passes them in
          reverse: the first to see the request is the last to see the response.
        </p>
      </section>

      <section>
        <h3>Nothing until you subscribe</h3>
        <p>
          <code>http.get()</code> sends nothing by itself. Each subscription is a new request, and
          runs the whole chain again: two subscriptions, two requests.
        </p>
      </section>

      <section>
        <h3>inject() works, at the top</h3>
        <p>
          An interceptor runs in an injection context, so it can <code>inject()</code> a service. A
          callback later, in <code>map</code> or <code>tap</code>, is no longer in one.
        </p>
        <app-code-sample [code]="injectCode" mark="const session = inject(Session);" />
      </section>

      <section>
        <h3>Angular adds one of its own</h3>
        <p>
          With a cookie named <code>XSRF-TOKEN</code>, Angular sends its value as
          <code>X-XSRF-TOKEN</code> on requests that can change data (not GET or HEAD), and only to
          your own origin.
        </p>
      </section>

      <section>
        <h3>A second HttpClient starts empty</h3>
        <p>
          <code>provideHttpClient()</code> lower in the tree, in a route for example, makes a new
          chain. The interceptors above are skipped unless you add
          <code>withRequestsMadeViaParent()</code>. This demo does that.
        </p>
      </section>

      <section>
        <h3>Say who gets the token</h3>
        <p>
          An interceptor sees every request, also one to another company's address. Add the token
          only for your own API, or you hand it out.
        </p>
        <app-code-sample [code]="ownCode" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly injectCode = `(request, next) => {
  const session = inject(Session);
  return next(withToken(request, session.token()));
};`;

  protected readonly ownCode = `if (!request.url.startsWith('/api/')) return next(request);`;
}
