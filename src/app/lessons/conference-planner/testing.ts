// What the tests of the planner, the finished app and each step's solution, share.

const text = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim();

export { text };

/** Reads and uses a planner that is running in `screen()`. */
export function planner(screen: () => Element) {
  const find = <E extends Element = HTMLElement>(selector: string) =>
    screen().querySelector<E & HTMLElement>(selector)!;
  const all = (selector: string) => [...screen().querySelectorAll(selector)].map(text);
  /** The button, link or box with this name. */
  const control = (name: string) =>
    [...screen().querySelectorAll<HTMLElement>('button, a, input')].find(
      (element) =>
        (element.getAttribute('aria-label') ??
          text(element.tagName === 'INPUT' ? element.closest('label') : element)) === name,
    );
  return {
    find,
    all,
    control,
    titles: () => all('app-talk h5'),
    count: () => text(find('app-day-page .count')),
    /** Writes in a box and leaves it. */
    type: (selector: string, value: string) => {
      const box = find<HTMLInputElement>(selector);
      box.value = value;
      box.dispatchEvent(new Event('input'));
      box.dispatchEvent(new Event('blur'));
    },
  };
}

/** jsdom has no modal dialogs: enough of one to open it, and to close it as a browser does. */
export function fakeModalDialogs(): () => void {
  const proto = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  return () => delete proto.showModal;
}

export function closeDialog(dialog: HTMLDialogElement, value: string): void {
  dialog.removeAttribute('open');
  dialog.returnValue = value;
  dialog.dispatchEvent(new Event('close'));
}

export const DAY_ONE = [
  'Signals in a large app',
  'Forms people can finish',
  'What a router remembers',
];
export const DAY_TWO = [
  'Testing the parts that move',
  'Pages that wake up',
  'Colour that works for everyone',
];
