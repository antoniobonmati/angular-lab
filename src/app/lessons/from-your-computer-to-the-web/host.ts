// The files `ng build` put in dist/web/browser for a new project with three pages, and the rule
// of a server that only sends files.
export const FILES: readonly string[] = [
  'chunk-6NH6ILRB.js',
  'chunk-JLLJAG5Y.js',
  'favicon.ico',
  'index.html',
  'main-LUWVPEPK.js',
  'styles-5INURTSO.css',
];

export interface Answer {
  readonly status: 200 | 404;
  /** The file that is sent, or nothing. */
  readonly file: string;
}

/** With the fallback, an address that is no file is answered with index.html. */
export function answer(path: string, fallback: boolean): Answer {
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (FILES.includes(file)) return { status: 200, file };
  return fallback ? { status: 200, file: 'index.html' } : { status: 404, file: '' };
}
