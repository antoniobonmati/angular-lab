/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ReplaceOneProvider } from './replace-one-provider';

const slug = 'replace-one-provider';

async function render() {
  const fixture = TestBed.createComponent(ReplaceOneProvider);
  fixture.componentRef.setInput('slug', slug);
  const settle = async () => {
    await fixture.whenStable();
  };
  await settle();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const all = (selector: string) =>
    [...host.querySelectorAll(selector)].map((found) => clean(found));
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    settle,
    clean,
    all,
    click,
    verdict,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Replace one provider at the right level', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.all('.demo [data-clock]')).toEqual([]);

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('a fake at the root reaches only the component with no provider on the way', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.done('You said 3. It was 1.');

    expect(lesson.all('.demo [data-clock]')).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the real clock',
    ]);
  });

  it('a fake at all three levels reaches all three', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.done('Right: 3.');

    expect(lesson.all('.demo [data-clock]').join()).not.toContain('real');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.done('Right: 1.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('shows the spec file exactly as it runs, and the names of its real output', async () => {
    const lesson = await render();
    const file = readFileSync('src/app/lessons/replace-one-provider/shop.spec.ts', 'utf8').trim();

    expect(lesson.host.querySelector('.spec code')?.textContent?.trim()).toBe(file);
    const names = [...file.matchAll(/\bit\('([^']+)'/g)].map((match) => match[1]);
    const output = lesson.host.querySelector('.output code')?.textContent ?? '';
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(output).toContain(name);
  });
});
