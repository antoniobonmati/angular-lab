import { Component, computed, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { answer, FILES } from './host';

/** The app's three pages, and one address that is none of them. */
const ADDRESSES = [
  { path: '/', page: true },
  { path: '/orders', page: true },
  { path: '/about', page: true },
  { path: '/nope', page: false },
];

@Component({
  selector: 'app-from-your-computer-to-the-web',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './from-your-computer-to-the-web.html',
  styleUrls: ['../../lesson/lesson.css', './from-your-computer-to-the-web.css'],
})
export class FromYourComputerToTheWeb {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly fallback = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  protected readonly files = FILES;
  protected readonly addresses = computed(() =>
    ADDRESSES.map((address) => ({ ...address, ...answer(address.path, this.fallback()) })),
  );

  protected setFallback(fallback: boolean): void {
    this.fallback.set(fallback);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const count = this.addresses().filter((a) => a.page && a.status === 200).length;
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  // Copied from a real build and a real static server, `python3 -m http.server`.
  protected readonly serverLog = `$ ng build
$ python3 -m http.server -d dist/web/browser

GET /       → 200
GET /orders → 404
GET /about  → 404
GET /nope   → 404`;

  // Copied from a build of the same pages with prerendering, and the same server.
  protected readonly prerenderLog = `$ ng build
Prerendered 3 static routes.

dist/pre/browser/index.html
dist/pre/browser/about/index.html
dist/pre/browser/orders/index.html
dist/pre/browser/index.csr.html
…

GET /       → 200
GET /orders → 301 to /orders/, then 200
GET /about  → 301 to /about/, then 200
GET /nope   → 404`;

  // Copied from the files of a real build.
  protected readonly outputCode = `$ ng build
Output location: …/dist/web

dist/web/3rdpartylicenses.txt
dist/web/browser/chunk-6NH6ILRB.js
dist/web/browser/chunk-JLLJAG5Y.js
dist/web/browser/favicon.ico
dist/web/browser/index.html
dist/web/browser/main-LUWVPEPK.js
dist/web/browser/styles-5INURTSO.css`;

  // Copied from two builds, each put in a folder called shop/ on the same server.
  protected readonly baseCode = `$ ng build
<base href="/">
GET /shop/                  200
GET /main-LUWVPEPK.js       404   ← blank page

$ ng build --base-href /shop/
<base href="/shop/">
GET /shop/                  200
GET /shop/main-LUWVPEPK.js  200`;

  // The "Now build it" solution: solution/serve.mjs, which build-it.spec.ts runs.
  protected readonly solutionCode = `// node serve.mjs dist/shop/browser 8080
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const [folder, port = '8080'] = process.argv.slice(2);
const types = { '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript' };

const server = createServer(async (request, response) => {
  // Reading it as a URL removes "..", so nobody can walk out of the folder.
  let { pathname } = new URL(request.url, 'http://localhost');
  let body = await readFile(join(folder, pathname)).catch(() => null);
  if (body === null && !extname(pathname)) {
    // A page address: hand over the app, and let its router read the address.
    pathname = '/index.html';
    body = await readFile(join(folder, pathname));
  }
  if (body === null) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'content-type': types[extname(pathname)] ?? 'application/octet-stream',
  });
  response.end(body);
});

server.listen(Number(port), () => console.log(\`http://localhost:\${server.address().port}\`));`;
}
