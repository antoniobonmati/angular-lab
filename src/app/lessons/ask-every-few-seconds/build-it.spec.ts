/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AskEveryFewSeconds } from './ask-every-few-seconds';
import { House, Sensor } from './poll';

const read = (file: string) =>
  readFileSync(`src/app/lessons/ask-every-few-seconds/${file}`, 'utf8');

/** A file from its first declaration: all of it but the imports. */
const declarations = (file: string) =>
  read(file)
    .split(/^import[\s\S]*?from '[^']+';\n/m)
    .at(-1)!
    .trim();

describe('Ask again every few seconds: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the whole solution file, as it is tested', async () => {
    const fixture = TestBed.createComponent(AskEveryFewSeconds);
    fixture.componentRef.setInput('slug', 'ask-every-few-seconds');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );

    expect(shown).toEqual([declarations('poll.ts')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('await pause(700)');
  });

  async function house() {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(House);
    const host: HTMLElement = fixture.nativeElement;
    const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
    const read = () => [...host.querySelectorAll('p')].map((p) => p.textContent?.trim());
    const press = async () => {
      host.querySelector('button')!.click();
      await wait(10);
    };
    return { fixture, host, wait, read, press };
  }

  it('shows each change about once a second, and stops asking when the room is left', async () => {
    const page = await house();

    await page.wait(400);
    expect(page.read()).toEqual(['The sensor says: cool', 'Asks so far: 1']);
    for (const [text, asks] of [
      ['warm', 2],
      ['hot', 3],
      ['cold', 4],
    ]) {
      await page.wait(1000);
      expect(page.read()).toEqual([`The sensor says: ${text}`, `Asks so far: ${asks}`]);
    }

    expect(page.host.querySelector('button')?.textContent?.trim()).toBe('Leave the room');
    await page.press();
    await page.wait(5000);
    expect(page.read()).toEqual(['Asks so far: 4']);

    await page.press();
    await page.wait(400);
    expect(page.read()).toEqual(['The sensor says: cold', 'Asks so far: 5']);
  });

  it('goes on asking after a failed ask', async () => {
    vi.spyOn(Sensor.prototype, 'ask').mockRejectedValueOnce(new Error('lost'));
    const page = await house();

    await page.wait(1100);

    expect(page.read()[0]).toBe('The sensor says: warm');
    page.fixture.destroy();
  });
});
