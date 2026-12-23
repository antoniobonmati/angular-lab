/** jsdom has no modal dialogs: enough of one for a test to open and close it. */
export function fakeModalDialogs(): () => void {
  const proto = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  return () => delete proto.showModal;
}

/** What the browser does when a dialog closes, with the value of the button that closed it. */
export function close(dialog: HTMLDialogElement, value = ''): void {
  dialog.removeAttribute('open');
  dialog.returnValue = value;
  dialog.dispatchEvent(new Event('close'));
}
