import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A field, then its state</h3>
        <p>
          <code>profile.name</code> is the field: you pass it to <code>[formField]</code>. Call it,
          <code>profile.name()</code>, to get its state. Every part of the state is a signal:
          <code>value</code>, <code>errors</code>, <code>touched</code>, <code>dirty</code> and
          more.
        </p>
      </section>

      <section>
        <h3>Writing makes a new object</h3>
        <p>
          <code>value.set()</code> on a field updates your signal with a new object. A copy you took
          before still has the old values, so you can compare or go back.
        </p>
        <app-code-sample [code]="writeCode" />
      </section>

      <section>
        <h3>Dirty and touched are about people</h3>
        <p>
          <code>dirty</code> turns true when the visitor changes the value in a control, not when
          code calls <code>set()</code>. <code>touched</code> turns true when they leave it. Show
          errors on <code>touched</code>.
        </p>
      </section>

      <section>
        <h3>reset() keeps the value</h3>
        <p>
          <code>reset()</code> clears touched and dirty, and leaves the data as it is. Pass a value,
          <code>reset(START)</code>, to set it too.
        </p>
      </section>

      <section>
        <h3>Give every property a value</h3>
        <p>
          A property that is <code>undefined</code> has no field. Start a text with
          <code>''</code> and a number with <code>null</code>: an emptied number box writes
          <code>null</code>.
        </p>
      </section>

      <section>
        <h3>Rules reach the input</h3>
        <p>
          <code>[formField]</code> also puts the field’s <code>name</code> and rules such as
          <code>required</code>, <code>maxlength</code> and <code>disabled</code> on the native
          element. You do not bind them yourself.
        </p>
      </section>

      <section>
        <h3>Where to call form()</h3>
        <p>
          In a field initializer or constructor. Anywhere else it throws
          <code>NG0203</code>, unless you pass <code>&#123; injector &#125;</code>.
        </p>
      </section>

      <section>
        <h3>How settled is it?</h3>
        <p>
          <code>&#64;angular/forms/signals</code> is public, stable API since Angular 22.0. Only the
          option that offers a form to AI agents, <code>experimentalWebMcpTool</code>, is
          experimental.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly writeCode = `const before = this.model();
this.profile.name().value.set('Grace');

before.name;       // 'Ada'
this.model().name; // 'Grace'`;
}
