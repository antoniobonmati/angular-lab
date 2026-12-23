import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>The old page waits</h3>
        <p>
          On a slow network the click seems to do nothing: the address and the old page stay until
          the code has arrived. <code>router.currentNavigation()</code> is not <code>null</code>
          during that time, so you can show that something is happening.
        </p>
        <app-code-sample [code]="pendingCode" />
      </section>

      <section>
        <h3>A download can fail</h3>
        <p>
          Then the navigation fails and you stay where you were. Angular keeps nothing from the
          failed attempt, so the next visit calls your loader again. Handle it: after a new deploy,
          an old tab may ask for a file that is gone.
        </p>
        <app-code-sample [code]="errorCode" />
      </section>

      <section>
        <h3>Preloading is a choice about data</h3>
        <p>
          <code>PreloadAllModules</code> fetches every lazy route after the first page. To fetch
          only some, write your own <code>PreloadingStrategy</code> and decide from the route’s
          <code>data</code>.
        </p>
        <app-code-sample [code]="strategyCode" />
      </section>

      <section>
        <h3>A shorter loader</h3>
        <p>
          When the component is the file’s default export,
          <code>() =&gt; import('./help-page')</code>
          is enough. The loader also runs in an injection context, so it may call
          <code>inject()</code>, as this demo does to write its list.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly pendingCode = `private readonly router = inject(Router);
protected readonly loading = computed(() => !!this.router.currentNavigation());`;

  protected readonly errorCode = `provideRouter(
  routes,
  withNavigationErrorHandler((error) => console.error(error.url, error.error)),
);`;

  protected readonly strategyCode = `@Service()
export class PreloadMarked implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>) {
    return route.data?.['preload'] ? load() : of(null);
  }
}`;
}
