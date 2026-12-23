import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Why an interface is not enough</h3>
        <p>
          Interfaces and types are erased when the code is compiled, so there is nothing to ask for
          when it runs. An <code>InjectionToken</code> is a real object, and its type argument gives
          <code>inject()</code> the right type.
        </p>
        <app-code-sample [code]="interfaceCode" />
      </section>

      <section>
        <h3>The name is only for error messages</h3>
        <p>
          The object is the key, not the text. Two tokens described as <code>'API_URL'</code> are
          two tokens: providing one does not answer the other. Create a token once and export it.
        </p>
      </section>

      <section>
        <h3>The default costs nothing until used</h3>
        <p>
          A token with a <code>factory</code> needs no entry in your app’s providers. The factory
          runs on the first injection, once, and root keeps the result. A provider lower down
          replaces it for that part of the page only.
        </p>
      </section>

      <section>
        <h3>A token with no default</h3>
        <p>
          Without a <code>factory</code>, somebody must provide it, or <code>inject()</code> fails
          with <code>NG0201</code>. That is the right choice for a value the app has to set.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly interfaceCode = `interface Config {
  url: string;
}

// inject(Config);  does not compile
export const CONFIG = new InjectionToken<Config>('CONFIG');`;
}
