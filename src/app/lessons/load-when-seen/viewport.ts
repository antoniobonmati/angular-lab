// jsdom has no layout and no IntersectionObserver. Tests stand in for the browser with this one.

/**
 * Replaces IntersectionObserver. `inView` says what is visible when it is first observed, and
 * `scrollToAll` brings everything else into view.
 */
export function fakeViewport(inView: (element: Element) => boolean) {
  const observed = new Map<Element, IntersectionObserverCallback>();
  const margins: string[] = [];
  const see = (element: Element) =>
    observed.get(element)?.(
      [{ target: element, isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );

  class FakeIntersectionObserver {
    constructor(
      private readonly callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit,
    ) {
      margins.push(options?.rootMargin ?? '');
    }
    observe(element: Element): void {
      observed.set(element, this.callback);
      queueMicrotask(() => inView(element) && see(element));
    }
    unobserve(element: Element): void {
      observed.delete(element);
    }
    disconnect(): void {
      // Nothing is held here.
    }
  }

  return {
    Observer: FakeIntersectionObserver,
    /** The rootMargin each observer was made with. */
    margins,
    scrollToAll: () => [...observed.keys()].forEach(see),
  };
}
