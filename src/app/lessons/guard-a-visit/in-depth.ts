import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Guards of one route run together</h3>
        <p>
          All the guards in one <code>canActivate</code> array start, without waiting for each
          other. The array order decides, not the speed: if the first says “sign in” late and the
          second says “upgrade” at once, you go to sign in.
        </p>
      </section>

      <section>
        <h3>A parent’s guard runs once</h3>
        <p>
          Moving between two children of <code>admin</code> does not run its
          <code>canActivate</code> again. Use <code>canActivateChild</code> for a check on every
          child.
        </p>
      </section>

      <section>
        <h3>A new parameter runs guards again</h3>
        <p>
          From <code>users/1</code> to <code>users/2</code> the component stays, yet
          <code>canDeactivate</code> and <code>canActivate</code> both run. A “Leave?” question
          appears there too.
        </p>
      </section>

      <section>
        <h3>False, or somewhere else</h3>
        <p>
          <code>false</code> cancels and you stay. A <code>UrlTree</code> or a
          <code>RedirectCommand</code> starts a new navigation; the command also carries options,
          such as <code>replaceUrl</code>. With <code>canMatch</code>, <code>false</code> only means
          “not this route”, so a later one with the same path can answer.
        </p>
        <app-code-sample [code]="redirectCode" />
      </section>

      <section>
        <h3>A guard is not security</h3>
        <p>
          It runs in the visitor’s browser, where the code and the requests can be changed. It keeps
          honest people out of pages that would not work for them. Your server must check every
          request.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly redirectCode = `return new RedirectCommand(router.parseUrl('/sign-in'), {
  replaceUrl: true,
});`;
}
