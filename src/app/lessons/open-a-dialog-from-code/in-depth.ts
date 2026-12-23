import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Three jobs that are yours</h3>
        <p>
          Create it, attach it to the app, put it in the page. <code>destroy()</code> takes it out
          of the app again, but leaves the element you appended: remove that too.
        </p>
      </section>

      <section>
        <h3>Closed is not destroyed</h3>
        <p>
          <code>close()</code> only hides a dialog. Its component, effects and subscriptions live on
          until you destroy it, so a service that only closes leaves one more behind each time.
          Destroy in the <code>close</code> listener: every way of closing passes there.
        </p>
      </section>

      <section>
        <h3>Inputs and outputs from code</h3>
        <p>
          <code>inputBinding()</code> reads its function at every check, so a signal stays up to
          date. <code>outputBinding()</code> listens. A component made with bindings refuses
          <code>setInput()</code>: in development it throws <code>NG0317</code>.
        </p>
      </section>

      <section>
        <h3>Or let a container do it</h3>
        <p>
          <code>ViewContainerRef.createComponent()</code> attaches the component and destroys it
          with the component that owns the container. A modal dialog is drawn above the whole page,
          so its place in your template rarely matters. A hidden ancestor still hides it.
        </p>
        <app-code-sample [code]="containerCode" />
      </section>

      <section>
        <h3>What the browser does for you</h3>
        <p>
          <code>showModal()</code> blocks the rest of the page and moves the focus into the dialog.
          Escape closes it, and closing sends the focus back where it was. A
          <code>&lt;form method="dialog"&gt;</code> closes without code and keeps the button’s value
          in <code>returnValue</code>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly containerCode = `this.slot().createComponent(NoteDialog, {
  bindings: [inputBinding('title', () => 'Parcel')],
});`;
}
