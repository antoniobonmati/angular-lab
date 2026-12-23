// A second, small Angular application inside the lesson's page, with a real Router of its own.
// Its addresses are kept in memory, so running it never leaves the page or changes the
// visitor's address.
import { LocationStrategy } from '@angular/common';
import {
  ApplicationRef,
  DestroyRef,
  EnvironmentProviders,
  inject,
  Provider,
  Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { MemoryLocation } from './memory-location';

interface DemoSetup {
  readonly root: Type<unknown>;
  /** They include the demo's `provideRouter`. */
  readonly providers: (Provider | EnvironmentProviders)[];
  /** The first address of the demo. */
  readonly url: string;
}

/**
 * One demo application at a time, for the component that creates it, which must do so while it
 * is being built: the demo ends when that component goes.
 */
export class DemoApp {
  private app?: ApplicationRef;
  private element?: HTMLElement;
  private starts = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /**
   * Ends the demo before and starts a new one in `host`. Answers once its first page is shown,
   * or with nothing if another start or a stop came first.
   */
  async start(host: HTMLElement, { root, providers, url }: DemoSetup) {
    this.stop();
    const start = this.starts;
    const document = host.ownerDocument;
    const location = new MemoryLocation(url, document.location.pathname);
    const app = await createApplication({
      providers: [...providers, { provide: LocationStrategy, useValue: location }],
    });
    if (start !== this.starts) {
      app.destroy();
      return undefined;
    }
    this.app = app;
    this.keepFocus(app.injector.get(Router), host);
    this.element = host.appendChild(document.createElement('div'));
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

  /** A new page may remove what the keyboard was on: the focus then stays on the demo. */
  private keepFocus(router: Router, host: HTMLElement): void {
    const document = host.ownerDocument;
    host.tabIndex = -1;
    let hadFocus = false;
    router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        hadFocus = host.contains(document.activeElement);
      } else if (event instanceof NavigationEnd) {
        if (hadFocus && !host.contains(document.activeElement)) host.focus();
      }
    });
  }
}
