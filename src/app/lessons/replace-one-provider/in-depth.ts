import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A page only a route knows</h3>
        <p>
          TestBed applies overrides to what the test names. A routed page is named by the route
          only, so list it in <code>imports</code>, or <code>overrideProvider()</code> never looks
          inside it.
        </p>
        <p>
          Angular also compiles a page once and keeps what it found for its children. After an
          earlier test, even in another spec file (<code>ng test</code> does not isolate them), an
          override of a child can do nothing. An empty override compiles the page again.
        </p>
        <app-code-sample [code]="pageCode" mark="TestBed.overrideComponent(ShopPage, {});" />
      </section>

      <section>
        <h3>Ask the injector that answers</h3>
        <p>
          <code>TestBed.inject()</code> asks the root. A component with its own provider has another
          instance: get it from <code>fixture.debugElement.injector</code>, or your assertion looks
          at an object nobody uses.
        </p>
      </section>

      <section>
        <h3>Override first</h3>
        <p>
          Once anything is created or injected, TestBed is built. An override after that throws.
        </p>
      </section>

      <section>
        <h3>A fake is not checked</h3>
        <p>
          <code>useValue</code> accepts anything. Give the fake a type, as <code>fake: Clock</code>
          above, so the compiler tells you when the service changes and your test still passes.
        </p>
      </section>

      <section>
        <h3>Replace less</h3>
        <p>
          For HTTP, do not fake your service: keep it, and answer its requests with
          <code>provideHttpClientTesting()</code>. You then test the service too.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly pageCode = `TestBed.overrideComponent(ShopPage, {});
TestBed.configureTestingModule({ imports: [ShopPage] });`;
}
