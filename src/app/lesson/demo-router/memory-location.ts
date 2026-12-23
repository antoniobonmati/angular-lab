// A demo's own browser history, kept in memory. Angular's real Location and Router work on top
// of it, so nothing they do reaches the visitor's address bar or history.
import { LocationChangeListener, LocationStrategy } from '@angular/common';

export class MemoryLocation extends LocationStrategy {
  private readonly entries: { url: string; state: unknown }[];
  private index = 0;
  private readonly listeners: LocationChangeListener[] = [];

  constructor(
    url: string,
    private readonly page: string,
  ) {
    super();
    this.entries = [{ url, state: null }];
  }

  path(): string {
    return this.entries[this.index].url;
  }

  // What links show: a modified click opens this page again, never an address that is missing.
  prepareExternalUrl(internal: string): string {
    return `${this.page}#${internal}`;
  }

  getState(): unknown {
    return this.entries[this.index].state;
  }

  getBaseHref(): string {
    return '';
  }

  pushState(state: unknown, _title: string, url: string, query: string): void {
    // As in a browser, a new entry drops the ones ahead.
    this.entries.splice(this.index + 1, Infinity, { url: url + query, state });
    this.index++;
  }

  replaceState(state: unknown, _title: string, url: string, query: string): void {
    this.entries[this.index] = { url: url + query, state };
  }

  onPopState(listener: LocationChangeListener): void {
    this.listeners.push(listener);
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
