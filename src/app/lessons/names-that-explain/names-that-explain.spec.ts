/// <reference types="node" />
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { NamesThatExplain } from './names-that-explain';

const slug = 'names-that-explain';

async function render() {
  const fixture = TestBed.createComponent(NamesThatExplain);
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
    files: () => texts('.files code'),
    found: () => texts('.files li.found code'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Names that explain themselves', () => {
  afterEach(() => localStorage.clear());

  it('lists the vague names and asks for a prediction before it searches', async () => {
    const lesson = await render();

    expect(lesson.files()).toContain('data.ts');
    expect(lesson.files()).toContain('page/page.ts');
    expect([lesson.found(), lesson.runDisabled(), lesson.verdict()]).toEqual([[], true, '']);
  });

  it('finds no file for "cart" among the vague names', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 0.');
    expect(lesson.found()).toEqual([]);
  });

  it('finds three files once each is named for its job', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.found()).toEqual([
      'cart-page/cart-page.html',
      'cart-page/cart-page.ts',
      'cart-store.ts',
    ]);
  });

  it('finds what the real search printed', async () => {
    const lesson = await render();
    const listing = lesson.texts('.code code').find((code) => code?.includes('| sort'))!;
    const printed = listing
      .split('\n')
      .filter((line) => line.startsWith('src/app/'))
      .map((line) => line.slice('src/app/'.length));
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.found()).toEqual(printed);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.found()]).toEqual(['', 0, []]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What the lesson says the installed CLI names things. A dry run writes nothing.
describe('Names that explain themselves: the claims', () => {
  const created = async (...args: string[]) => {
    const { stdout } = await promisify(execFile)('node', [
      'node_modules/@angular/cli/bin/ng.js',
      'generate',
      ...args,
      '--dry-run',
    ]);
    return [...stdout.matchAll(/^CREATE (\S+)/gm)]
      .map((match) => match[1]!)
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'));
  };

  it('names a component and a service alike, and adds a word to other kinds', async () => {
    const files = await Promise.all([
      created('component', 'cart'),
      created('service', 'cart'),
      created('service', 'cart', '--type=service'),
      created('pipe', 'money'),
      created('guard', 'signed-in', '--implements=CanActivate'),
    ]);

    expect(files).toEqual([
      ['src/app/cart/cart.ts'],
      ['src/app/cart.ts'],
      ['src/app/cart.service.ts'],
      ['src/app/money-pipe.ts'],
      ['src/app/signed-in-guard.ts'],
    ]);
  }, 60_000);
});
