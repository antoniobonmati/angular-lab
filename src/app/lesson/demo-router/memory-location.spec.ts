import { MemoryLocation } from './memory-location';

describe("The demo's history", () => {
  function history() {
    const location = new MemoryLocation('/', '/learn/topic/lesson');
    const popped: unknown[] = [];
    location.onPopState((event) => popped.push([location.path(), event.state]));
    return { location, popped };
  }

  it('goes back and forward, telling its listeners as a browser does', () => {
    const { location, popped } = history();
    location.pushState({ page: 1 }, '', '/one', '');
    location.pushState({ page: 2 }, '', '/two?q=1', '');
    expect([location.path(), popped]).toEqual(['/two?q=1', []]);

    location.back();
    location.forward();
    location.historyGo(-2);

    expect(popped).toEqual([
      ['/one', { page: 1 }],
      ['/two?q=1', { page: 2 }],
      ['/', null],
    ]);
    location.back();
    expect([location.path(), popped.length]).toEqual(['/', 3]);
  });

  it('drops the entries ahead when a new one is added', () => {
    const { location } = history();
    location.pushState(null, '', '/one', '');
    location.back();
    location.pushState(null, '', '/two', '');
    location.replaceState(null, '', '/three', '');

    location.forward();
    expect(location.path()).toBe('/three');
    location.back();
    expect(location.path()).toBe('/');
  });
});
