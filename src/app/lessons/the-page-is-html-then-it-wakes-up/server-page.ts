// What a browser does with a page a server sends, done inside the lesson's own page.
import {
  ApplicationRef,
  EnvironmentProviders,
  Provider,
  reflectComponentType,
  Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';

const keepInside = (event: Event) => event.stopPropagation();

/**
 * Puts a server's HTML in `host` and runs its scripts, as a browser does while it reads a page.
 * `host` stands for the body of that page.
 */
export function showServerPage(host: HTMLElement, html: string): void {
  host.id ||= 'server-page';
  // Only for HTML you trust: this is Angular's own server output, kept with the lesson.
  host.innerHTML = html;
  // A script added with innerHTML does not run; a new script element does.
  for (const inert of host.querySelectorAll('script:not([type])')) {
    const script = host.ownerDocument.createElement('script');
    // The server's page listens for events on its body: here, on the box.
    script.textContent = inert.textContent!.replace(
      '(document.body,',
      `(document.getElementById('${host.id}'),`,
    );
    inert.replaceWith(script);
  }
  // This site replays events too, from its own body. Both handling one event fails.
  for (const type of ['click', 'keydown']) host.addEventListener(type, keepInside);
}

/** Waits until an application has nothing left to do, replayed events included. */
export async function settle(app: ApplicationRef): Promise<void> {
  await app.whenStable();
  // Kept events are replayed right after it is stable. This waits for what they change.
  await new Promise((resolve) => setTimeout(resolve));
  await app.whenStable();
}

/** Starts an application on the HTML in `host`, and waits until it has settled. */
export async function wake(
  host: HTMLElement,
  root: Type<unknown>,
  providers: (Provider | EnvironmentProviders)[],
): Promise<ApplicationRef> {
  // Found now: what `host` holds may have changed once the application has been created.
  const element = host.querySelector(reflectComponentType(root)!.selector)!;
  const app = await createApplication({ providers });
  app.bootstrap(root, element);
  await settle(app);
  return app;
}
