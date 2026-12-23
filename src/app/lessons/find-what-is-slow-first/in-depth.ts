import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Slow to arrive, or slow to answer?</h3>
        <p>
          They are different problems. A page that appears late is about what has to be downloaded
          and drawn first; the browser calls the moment LCP. A click that is answered late is about
          work on the page; that is INP. Name yours before you change anything.
        </p>
      </section>

      <section>
        <h3>Measure the production build</h3>
        <p>
          A development build is not optimised and does extra work. One part is a second pass that
          looks for a value that changed while it was being shown, and it can run a template method
          again. Times and counts taken there mislead. Use
          <code>ng serve --configuration production</code>.
        </p>
      </section>

      <section>
        <h3>Angular’s own timeline</h3>
        <p>
          <code>enableProfiling()</code> adds Angular’s work to a recording in the browser’s
          Performance panel: which component rendered, and for how long. It works in development
          builds only. Use it to find the place, and a production build to find the time.
        </p>
        <app-code-sample [code]="profilingCode" mark="enableProfiling();" />
      </section>

      <section>
        <h3>A count is a fact, a time is a hint</h3>
        <p>
          “This runs 200 times for nothing” is true on every machine. Whether it matters depends on
          the slowest device you serve, so slow the processor down in the browser’s tools and look
          again. A function that runs 200 times in a millisecond may not be worth a line of change.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly profilingCode = `// main.ts
import { enableProfiling } from '@angular/core';

enableProfiling();
bootstrapApplication(App, appConfig);`;
}
