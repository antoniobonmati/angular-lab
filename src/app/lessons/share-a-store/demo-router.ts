// The routing demos: a second Angular application inside the page, with a real Router of its
// own. Its addresses are kept in memory, so the visitor's address bar never changes.
import { LocationStrategy } from '@angular/common';
import { ApplicationRef, EnvironmentProviders, Provider, Type } from '@angular/core';
import { createApplication } from '@angular/platform-browser';

/** Where the demo's router reads and writes its address, instead of the browser's history. */
class MemoryLocationStrategy extends LocationStrategy {
  constructor(
    private url: string,
    private readonly page: string,
  ) {
    super();
  }

  path(): string {
    return this.url;
  }

  // What links show: a modified click opens this page again, never an address that is missing.
  prepareExternalUrl(internal: string): string {
    return `${this.page}#${internal}`;
  }

  pushState(_state: unknown, _title: string, url: string, query: string): void {
    this.url = url + query;
  }

  replaceState(state: unknown, title: string, url: string, query: string): void {
    this.pushState(state, title, url, query);
  }

  getState(): unknown {
    return null;
  }

  getBaseHref(): string {
    return '';
  }

  onPopState(): void {
    // Nothing pops: the demo has no back button.
  }

  forward(): void {
    // No history to move through.
  }

  back(): void {
    // No history to move through.
  }
}

export interface DemoSetup {
  readonly root: Type<unknown>;
  readonly providers: (Provider | EnvironmentProviders)[];
  /** The first address of the demo. */
  readonly url: string;
}

/** One demo application at a time, for one lesson. */
export class DemoApp {
  private app?: ApplicationRef;
  private element?: HTMLElement;
  private starts = 0;

  /**
   * Ends the demo before and starts a new one in `host`. Answers once its first page is shown,
   * or with nothing if another start or a stop came first.
   */
  async start(host: HTMLElement, { root, providers, url }: DemoSetup) {
    this.stop();
    const start = this.starts;
    const location = new MemoryLocationStrategy(url, host.ownerDocument.location.pathname);
    const app = await createApplication({
      providers: [...providers, { provide: LocationStrategy, useValue: location }],
    });
    if (start !== this.starts) {
      app.destroy();
      return undefined;
    }
    this.app = app;
    this.element = host.appendChild(host.ownerDocument.createElement('div'));
    app.bootstrap(root, this.element);
    await app.whenStable();
    return app.destroyed ? undefined : app;
  }

  stop(): void {
    this.starts++;
    this.app?.destroy();
    this.element?.remove();
    this.app = this.element = undefined;
  }
}
