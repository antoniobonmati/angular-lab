// Renders one component the way a server does, for the tests of what arrives as HTML. Only
// tests import this file, so it is not part of the site.
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import {
  EnvironmentProviders,
  Provider,
  reflectComponentType,
  Type,
  ɵsetDocument as setAngularDocument,
} from '@angular/core';
import {
  bootstrapApplication,
  provideClientHydration,
  ɵBrowserDomAdapter as BrowserDomAdapter,
} from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

export async function renderOnServer(
  page: Type<unknown>,
  providers: (Provider | EnvironmentProviders)[] = [provideClientHydration()],
): Promise<string> {
  const { selector } = reflectComponentType(page)!;
  // The build puts this script in index.html; Angular adds what it must listen for after it.
  const contract = readFileSync(
    'node_modules/@angular/core/event-dispatch-contract.min.js',
    'utf8',
  );
  // Spec files share their globals, and the server platform leaves three things of its own there:
  // the DOM adapter, unless the browser's came first, Angular's document, and the DOM classes.
  BrowserDomAdapter.makeCurrent();
  const browserDocument = document;
  const globals = globalThis as unknown as Record<string, unknown>;
  const classes = Object.getOwnPropertyNames(globals)
    .filter((name) => /^[A-Z]/.test(name))
    .map((name) => [name, globals[name]] as const);
  const build = globalThis as { ngServerMode?: boolean };
  // The build sets this for a server bundle; Angular reads it to take its server paths.
  build.ngServerMode = true;
  try {
    return await renderApplication(
      (context) =>
        bootstrapApplication(
          page,
          { providers: [provideServerRendering(), ...providers] },
          context,
        ),
      {
        document: `<html><head></head><body><script id="ng-event-dispatch-contract">${contract}</script><${selector}></${selector}></body></html>`,
      },
    );
  } finally {
    // What the server application queued for later still belongs to the server.
    await new Promise((resolve) => setTimeout(resolve));
    delete build.ngServerMode;
    setAngularDocument(browserDocument);
    for (const [name, value] of classes) {
      // Object.is: NaN is one of these names, and cannot be assigned.
      if (!Object.is(globals[name], value)) globals[name] = value;
    }
  }
}
