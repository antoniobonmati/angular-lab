import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>inject() is gone after await</h3>
        <p>
          The injection context lasts only while Angular builds your class. After an
          <code>await</code> you are in a later turn: <code>inject()</code> throws NG0203. So does
          <code>takeUntilDestroyed()</code> with no argument. Take what you need first.
        </p>
        <app-code-sample [code]="injectCode" mark="private readonly http = inject(HttpClient);" />
      </section>

      <section>
        <h3>Signals read later are not tracked</h3>
        <p>
          An <code>effect</code> or <code>computed</code> notes the signals read while its function
          runs. After an <code>await</code> nobody is listening: read them before.
        </p>
      </section>

      <section>
        <h3>catch needs await</h3>
        <p>
          <code>try</code> around <code>save()</code> catches nothing when the promise fails later.
          Write <code>await save()</code>, or add <code>.catch()</code>.
        </p>
      </section>

      <section>
        <h3>One after another, or together</h3>
        <p>
          Two <code>await</code>s in a row start the second request when the first has answered.
          Start both and wait once:
        </p>
        <app-code-sample [code]="allCode" mark="Promise.all" />
      </section>

      <section>
        <h3>Only signals redraw after it</h3>
        <p>
          Angular without zones does not watch promises. A signal set after <code>await</code> is
          rendered. A plain property changed there is not, until something else marks this
          component.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly injectCode = `private readonly http = inject(HttpClient);

async load() {
  await this.ready;
  // inject(HttpClient) here would throw
  this.http.get('/books').subscribe();
}`;

  protected readonly allCode = `const [books, users] = await Promise.all([
  loadBooks(),
  loadUsers(),
]);`;
}
