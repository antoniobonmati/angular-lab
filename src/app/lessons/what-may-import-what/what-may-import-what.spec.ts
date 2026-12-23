/// <reference types="node" />
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhatMayImportWhat } from './what-may-import-what';

const slug = 'what-may-import-what';

async function render() {
  const fixture = TestBed.createComponent(WhatMayImportWhat);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const texts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((element) => element.textContent?.trim());
  return {
    host,
    texts,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    files: () => texts('.files > li > code'),
    broken: () => texts('.files > li.broken > code'),
    against: () => texts('.files li.against code'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

/** The files a shown build output blames, under src/app. */
const blamed = (output: string) =>
  [...output.matchAll(/src\/app\/(\S+?\.ts):\d+/g)].map((match) => match[1]!).sort();

describe('What may import what?', () => {
  afterEach(() => localStorage.clear());

  it('lists the files with their imports and asks for a prediction', async () => {
    const lesson = await render();

    expect(lesson.files()).toContain('shared/header/header.ts');
    expect(lesson.files()).toContain('cart/price.ts');
    expect([lesson.broken(), lesson.against()]).toEqual([[], []]);
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it('breaks four files outside cart/ when everybody imports from it', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 4.');
    expect(lesson.broken()).toEqual([
      'app.routes.ts',
      'catalogue/book-list/book-list.ts',
      'orders/order-list/order-list.ts',
      'shared/header/header.ts',
    ]);
    // The routes are allowed to name a feature; the other three break the rule.
    expect(lesson.against()).toEqual(['cart/cart-store', 'cart/price', 'cart/cart-store']);
  });

  it('breaks only the routes once what others use lives in shared/', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.broken()).toEqual(['app.routes.ts']);
    expect(lesson.against()).toEqual([]);
  });

  it('breaks the files the real build blamed, in both projects', async () => {
    const lesson = await render();
    const [tangled, ruled] = lesson.texts('.code .pair app-code-sample code');
    await lesson.predict(4);
    await lesson.run();
    expect(lesson.broken()).toEqual(blamed(tangled!));

    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.broken()).toEqual(blamed(ruled!));
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.broken()]).toEqual(['', 0, []]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  // The lint rule the lesson shows, run by the installed ESLint on two import lines.
  it('shows a lint rule that stops shared/ from importing a feature', async () => {
    const config = 'src/app/lessons/what-may-import-what/shared-rule.cjs';
    const lesson = await render();
    expect(lesson.texts('.code .grid code')).toContain(readFileSync(config, 'utf8').trim());

    const lint = (line: string) =>
      new Promise<string>((resolve) => {
        const child = execFile(
          'node',
          [
            'node_modules/eslint/bin/eslint.js',
            '--config',
            config,
            '--stdin',
            '--stdin-filename',
            'src/app/shared/header/header.ts',
          ],
          (_error, stdout) => resolve(stdout),
        );
        child.stdin!.end(line);
      });

    expect(await lint("import { CartStore } from '../../cart/cart-store';\n")).toContain(
      "'../../cart/cart-store' import is restricted from being used by a pattern. shared/ must not import a feature",
    );
    expect(await lint("import { CartStore } from '../cart-store';\n")).toBe('');
  }, 60_000);
});
