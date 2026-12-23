import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What is cleaned, by where it goes</h3>
        <p>
          <b>HTML</b> (<code>innerHTML</code>, <code>outerHTML</code>, an iframe’s
          <code>srcdoc</code>): formatting stays, scripts and handlers are removed.
          <b>Links and forms</b> (<code>href</code>, <code>action</code>, <code>formaction</code>):
          a <code>javascript:</code> address gets <code>unsafe:</code> in front. The
          <code>src</code> of an image is left alone, because a browser runs nothing from it.
        </p>
      </section>

      <section>
        <h3>Where a string is refused</h3>
        <p>
          The address of an <code>iframe</code>, <code>embed</code>, <code>object</code>,
          <code>base</code> or <code>link</code> can load code, which cannot be cleaned. A plain
          string there throws <code>NG0904</code>. Binding to <code>onclick</code> or any other
          event attribute does not even build.
        </p>
      </section>

      <section>
        <h3><code>bypassSecurityTrust…</code> is your promise</h3>
        <p>
          There is one for HTML, style, script, URL and resource URL. Angular stops checking that
          value. Use it for a value you built from parts you control, never for one that a person
          typed or a server sent. HTML you trusted is refused in a link: the kinds do not mix.
        </p>
      </section>

      <section>
        <h3>Around Angular</h3>
        <p>
          <code>nativeElement</code> and <code>Renderer2.setProperty()</code> write what they are
          given. Clean it yourself with <code>sanitize()</code>, or better, bind it.
        </p>
      </section>

      <section>
        <h3>A template is code</h3>
        <p>
          Sanitizing covers values. Never build a template from a person’s text: whoever writes a
          template writes your program.
        </p>
      </section>

      <section>
        <h3>A second lock</h3>
        <p>
          With the Trusted Types rule in your Content Security Policy, the browser itself refuses a
          plain string written to <code>innerHTML</code>. Angular passes its strings through two
          policies that the rule must allow.
        </p>
        <app-code-sample [code]="policyCode" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly policyCode = `Content-Security-Policy:
  require-trusted-types-for 'script';
  trusted-types angular angular#unsafe-bypass;`;
}
