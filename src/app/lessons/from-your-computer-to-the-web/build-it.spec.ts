/// <reference types="node" />
import { ChildProcess, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { FromYourComputerToTheWeb } from './from-your-computer-to-the-web';

const solution = 'src/app/lessons/from-your-computer-to-the-web/solution/serve.mjs';

async function render() {
  const fixture = TestBed.createComponent(FromYourComputerToTheWeb);
  fixture.componentRef.setInput('slug', 'from-your-computer-to-the-web');
  await fixture.whenStable();
  return fixture;
}

describe('From your computer to the web: the build-it solution', () => {
  let folder: string;
  let server: ChildProcess;
  let origin: string;

  // The solution, run as the visitor runs it, on a folder with an index.html and a script.
  beforeAll(async () => {
    folder = mkdtempSync(join(tmpdir(), 'serve-'));
    writeFileSync(join(folder, 'index.html'), '<app-root></app-root>');
    writeFileSync(join(folder, 'main.js'), 'start();');
    server = spawn('node', [resolve(solution), folder, '0']);
    origin = await new Promise((found) =>
      server.stdout!.once('data', (line: Buffer) => found(line.toString().trim())),
    );
  }, 30_000);

  afterAll(() => {
    server.kill();
    rmSync(folder, { recursive: true, force: true });
  });
  afterEach(() => localStorage.clear());

  const ask = (path: string) =>
    new Promise<[number, string, string]>((done, fail) => {
      get(origin + path, (response) => {
        let body = '';
        response.on('data', (chunk) => (body += chunk));
        response.on('end', () =>
          done([response.statusCode!, response.headers['content-type'] ?? '', body]),
        );
      }).on('error', fail);
    });

  it('shows the server exactly as it runs', async () => {
    const host: HTMLElement = (await render()).nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([readFileSync(solution, 'utf8').trim()]);
  });

  it('answers every page address with the app', async () => {
    for (const path of ['/', '/orders', '/about', '/about?from=mail']) {
      expect(await ask(path)).toEqual([200, 'text/html', '<app-root></app-root>']);
    }
  });

  it('sends a file that is there, and 404 for a file that is not', async () => {
    expect(await ask('/main.js')).toEqual([200, 'text/javascript', 'start();']);
    expect(await ask('/old-main.js')).toEqual([404, '', '']);
  });

  it('stays inside its folder', async () => {
    const [status, , body] = await ask('/%2e%2e/%2e%2e/etc/hosts');

    expect([status, body]).toEqual([200, '<app-root></app-root>']);
  });
});
