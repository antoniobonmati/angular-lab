import { PlatformLocation } from '@angular/common';
import { createApplication } from '@angular/platform-browser';
import { MemoryHistory } from './memory-history';

describe("The demo's history", () => {
  it('takes the place of the real one in a second application', async () => {
    const before = window.location.href;
    const app = await createApplication({
      providers: [{ provide: PlatformLocation, useClass: MemoryHistory }],
    });

    const history = app.injector.get(PlatformLocation);

    expect(history).toBeInstanceOf(MemoryHistory);
    history.pushState(null, '', '/books');
    expect([history.pathname, window.location.href]).toEqual(['/books', before]);
    app.destroy();
  });

  it('drops the entries ahead when a new one is added, as a browser does', () => {
    const history = new MemoryHistory();
    history.pushState(null, '', '/one');
    history.back();
    history.pushState(null, '', '/two');
    history.pushState(null, '', '/three?q=1');

    history.back();
    expect(history.pathname).toBe('/two');
    history.back();
    expect(history.pathname).toBe('/');
    history.back();
    expect(history.pathname).toBe('/');
    history.historyGo(2);
    expect([history.pathname, history.search]).toEqual(['/three', '?q=1']);
  });
});
