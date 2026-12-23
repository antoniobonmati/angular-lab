// jsdom has no View Transitions. This stand-in does what the router relies on: it runs the
// callback later and hands back the transition's promises.
export function fakeViewTransitions() {
  const transitions: { skipped: boolean }[] = [];
  const start = (update: () => Promise<void>) => {
    const done = Promise.resolve().then(update);
    const transition = {
      skipped: false,
      ready: done,
      finished: done,
      updateCallbackDone: done,
      skipTransition: () => (transition.skipped = true),
    };
    transitions.push(transition);
    return transition;
  };
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
  return {
    transitions,
    remove: () => delete (document as { startViewTransition?: unknown }).startViewTransition,
  };
}
