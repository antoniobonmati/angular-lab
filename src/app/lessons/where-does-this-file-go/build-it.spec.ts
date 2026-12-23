/// <reference types="node" />
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { TestBed } from '@angular/core/testing';
import { WhereDoesThisFileGo } from './where-does-this-file-go';

const commands = () =>
  readFileSync('src/app/lessons/where-does-this-file-go/solution/commands.sh', 'utf8').trim();

describe('Where does this file go?: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the commands of the solution file exactly', async () => {
    const fixture = TestBed.createComponent(WhereDoesThisFileGo);
    fixture.componentRef.setInput('slug', 'where-does-this-file-go');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([commands()]);
  });

  // The installed CLI says where each file would go. A dry run writes nothing.
  it('puts every file under src/app/orders', async () => {
    const run = promisify(execFile);
    const outputs = await Promise.all(
      commands()
        .split('\n')
        .map((line) =>
          run('node', [
            'node_modules/@angular/cli/bin/ng.js',
            ...line.split(' ').slice(1),
            '--dry-run',
          ]),
        ),
    );

    const created = outputs
      .flatMap(({ stdout }) => [...stdout.matchAll(/^CREATE (\S+)/gm)])
      .map((match) => match[1]!)
      .filter((file) => !file.endsWith('.spec.ts') && !file.endsWith('.css'))
      .sort();
    expect(created).toEqual([
      'src/app/orders/order-list/order-list.html',
      'src/app/orders/order-list/order-list.ts',
      'src/app/orders/order-store.ts',
      'src/app/orders/order.ts',
      'src/app/orders/orders-api.ts',
    ]);
  }, 60_000);
});
