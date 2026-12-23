// jsdom does not run the scripts that are put in a page. Tests of server-rendered HTML use this to
// do what a browser does. Only tests import this file.

/**
 * Makes a script element that replaces another one run, as it would in a browser. Call what it
 * returns to undo it.
 */
export function runInsertedScripts(): () => void {
  // Taken now: the server platform may put its own classes in the globals while a test runs.
  const { prototype } = Element;
  const Script = HTMLScriptElement;
  const replaceWith = prototype.replaceWith;
  prototype.replaceWith = function (this: Element, ...nodes: (Node | string)[]) {
    replaceWith.apply(this, nodes);
    for (const node of nodes) {
      if (node instanceof Script) (0, eval)(node.textContent!);
    }
  };
  // Angular looks for the server's mark in the body before it reuses a page.
  document.body.prepend(document.createComment('nghm'));
  return () => void (prototype.replaceWith = replaceWith);
}
