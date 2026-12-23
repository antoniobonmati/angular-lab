// The demo's own browser history, kept in memory. Angular's real Location and Router work on
// top of it, so nothing they do reaches the visitor's address bar or history.
import { LocationChangeListener, PlatformLocation } from '@angular/common';
import { Injectable } from '@angular/core';

// The decorator is needed: without its own, Angular would inherit PlatformLocation's, and
// build the browser's history instead of this class.
@Injectable()
export class MemoryHistory extends PlatformLocation {
  private readonly entries = [{ url: new URL('http://demo.invalid/'), state: null as unknown }];
  private index = 0;
  private readonly listeners = new Set<LocationChangeListener>();

  private get url(): URL {
    return this.entries[this.index].url;
  }

  get href(): string {
    return this.url.href;
  }
  get protocol(): string {
    return this.url.protocol;
  }
  get hostname(): string {
    return this.url.hostname;
  }
  get port(): string {
    return this.url.port;
  }
  get pathname(): string {
    return this.url.pathname;
  }
  get search(): string {
    return this.url.search;
  }
  get hash(): string {
    return this.url.hash;
  }

  getBaseHrefFromDOM(): string {
    return '/';
  }

  getState(): unknown {
    return this.entries[this.index].state;
  }

  onPopState(listener: LocationChangeListener): VoidFunction {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  onHashChange(): VoidFunction {
    return () => undefined;
  }

  pushState(state: unknown, _title: string, url: string): void {
    // As in a browser, a new entry drops the ones ahead.
    this.entries.splice(this.index + 1, Infinity, { url: new URL(url, this.url), state });
    this.index++;
  }

  replaceState(state: unknown, _title: string, url: string): void {
    this.entries[this.index] = { url: new URL(url, this.url), state };
  }

  back(): void {
    this.historyGo(-1);
  }

  forward(): void {
    this.historyGo(1);
  }

  override historyGo(steps = 0): void {
    if (!this.entries[this.index + steps]) return;
    this.index += steps;
    for (const listener of this.listeners) listener({ type: 'popstate', state: this.getState() });
  }
}
