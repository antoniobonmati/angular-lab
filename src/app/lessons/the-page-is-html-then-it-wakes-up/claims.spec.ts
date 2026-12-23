// What the lesson says about hydration, checked against the installed version.
import { APP_ID, Component, ElementRef, ErrorHandler, inject, signal } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { renderOnServer } from '../html-before-javascript/render-server';
import { runInsertedScripts } from './browser';
import { showServerPage, wake } from './server-page';

const body = (html: string) => html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));

@Component({ selector: 'app-child', template: '<button type="button">child</button>' })
class Child {}

@Component({
  selector: 'app-skipped',
  host: { ngSkipHydration: 'true' },
  template: '<button type="button">skipped</button>',
})
class Skipped {}

@Component({
  selector: 'app-parent',
  imports: [Child, Skipped],
  template: '<app-child /><app-skipped /><p>{{ text() }}</p>',
})
class Parent {
  readonly text = signal('text');
}

/** Puts the server's HTML of `page` on the page, ready to be woken. */
async function serve(page: typeof Parent, providers = [provideClientHydration()]) {
  const all = [{ provide: APP_ID, useValue: 'claims' }, ...providers];
  const host = document.body.appendChild(document.createElement('div'));
  showServerPage(host, body(await renderOnServer(page, all)));
  return { host, all };
}

describe('The page is HTML, then it wakes up: claims', () => {
  let stopRunning: () => void;
  beforeEach(() => (stopRunning = runInsertedScripts()));

  afterEach(() => {
    stopRunning();
    document.body.innerHTML = '';
  });

  it('throws the server elements away without provideClientHydration', async () => {
    // Neither the server nor the browser has it.
    const { host, all } = await serve(Parent, []);
    const button = host.querySelector('app-child button');

    const app = await wake(host, Parent, all);

    expect(host.querySelector('app-child button')).not.toBe(button);
    app.destroy();
  });

  it('keeps the elements with it, except inside ngSkipHydration', async () => {
    const { host, all } = await serve(Parent);
    const kept = host.querySelector('app-child button');
    const skipped = host.querySelector('app-skipped button');

    const app = await wake(host, Parent, all);

    expect(host.querySelector('app-child button')).toBe(kept);
    expect(host.querySelector('app-skipped button')).not.toBe(skipped);
    app.destroy();
  });

  it('reports NG0500 when the page no longer matches what the server wrote', async () => {
    const errors: string[] = [];
    const { host, all } = await serve(Parent);
    host.querySelector('p')!.replaceWith(document.createElement('div'));
    const handler = { handleError: (error: Error) => errors.push(error.message) };

    await wake(host, Parent, [...all, { provide: ErrorHandler, useValue: handler }]).catch(
      (error: Error) => errors.push(error.message),
    );

    expect(errors.join()).toContain('NG0500');
  });

  it('notes a listener from a template or host binding, not one added in code', async () => {
    @Component({ selector: 'app-listeners', host: { '(click)': 'seen()' }, template: '' })
    class Listeners {
      protected seen(): void {
        // Nothing: the listener is what is looked at.
      }
      constructor() {
        inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener('keydown', () =>
          this.seen(),
        );
      }
    }

    @Component({ selector: 'app-around', imports: [Listeners], template: '<app-listeners />' })
    class Around {}

    const html = await renderOnServer(Around);

    expect(html).toContain('jsaction="click:;"');
    expect(html).not.toContain('keydown:;');
    // The same host listener on the root component of the page is not noted.
    expect(await renderOnServer(Listeners)).not.toContain('jsaction="click:;"');
  });
});
