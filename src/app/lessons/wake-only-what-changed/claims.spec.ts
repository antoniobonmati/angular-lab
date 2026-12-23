// What the lesson says about incremental hydration, checked against the installed version.
import { APP_ID, Component, signal, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideClientHydration } from '@angular/platform-browser';
import { renderOnServer } from '../html-before-javascript/render-server';
import { runInsertedScripts } from '../the-page-is-html-then-it-wakes-up/browser';
import { settle, showServerPage, wake } from '../the-page-is-html-then-it-wakes-up/server-page';

const body = (html: string) => html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));

/** The names of the components created in the browser. */
const created: string[] = [];

@Component({ selector: 'app-inner', template: '<button type="button" class="inner">in</button>' })
class Inner {
  constructor() {
    created.push('inner');
  }
}

@Component({
  selector: 'app-outer',
  imports: [Inner],
  template: '<p>outer</p> @defer (hydrate on interaction) { <app-inner /> }',
})
class Outer {
  constructor() {
    created.push('outer');
  }
}

@Component({
  selector: 'app-nested',
  imports: [Outer],
  template: '@defer (hydrate on interaction) { <app-outer /> }',
})
class Nested {}

@Component({
  selector: 'app-when',
  imports: [Inner],
  template: `<button type="button" class="raise" (click)="price.set(4)">raise</button>
    @defer (hydrate when price() !== 3) {
      <app-inner />
    }`,
})
class When {
  readonly price = signal(3);
}

@Component({
  selector: 'app-never',
  imports: [Inner],
  template: '@defer (hydrate never) { <app-inner /> }',
})
class Never {}

/** Renders `page` on the server, puts it on the page and starts an application on it. */
async function load(page: Type<unknown>) {
  const providers = [{ provide: APP_ID, useValue: 'claims' }, provideClientHydration()];
  const html = body(await renderOnServer(page, providers));
  const host = document.body.appendChild(document.createElement('div'));
  created.length = 0;
  showServerPage(host, html);
  const app = await wake(host, page, providers);
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)!.click();
    await settle(app);
  };
  return { app, host, click };
}

describe('Wake only what changed: claims', () => {
  let stopRunning: () => void;
  beforeEach(() => (stopRunning = runInsertedScripts()));

  afterEach(() => {
    stopRunning();
    document.body.innerHTML = '';
  });

  it('wakes the outer blocks before an inner one', async () => {
    const page = await load(Nested);
    expect(created).toEqual([]);

    await page.click('.inner');

    await vi.waitFor(() => expect(created).toEqual(['outer', 'inner']));
    page.app.destroy();
  });

  it('wakes a block when its hydrate when condition becomes true', async () => {
    const page = await load(When);
    expect(created).toEqual([]);

    await page.click('.raise');

    await vi.waitFor(() => expect(created).toEqual(['inner']));
    page.app.destroy();
  });

  it('never wakes a hydrate never block', async () => {
    const page = await load(Never);

    await page.click('.inner');

    expect(created).toEqual([]);
    expect(page.host.querySelector('.inner')).not.toBeNull();
    page.app.destroy();
  });

  it('ignores a hydrate trigger for a view created in the browser', async () => {
    created.length = 0;

    const fixture = TestBed.createComponent(Nested);
    await fixture.whenStable();

    // No interaction: the block loads by its regular trigger, idle.
    await vi.waitFor(() => expect(created).toContain('outer'));
  });
});
