/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhatIsAStream } from './what-is-a-stream';
import { Upload } from './upload';

describe('What is a stream?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhatIsAStream);
    fixture.componentRef.setInput('slug', 'what-is-a-stream');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file from its class on, without the import lines.
    const text = readFileSync('src/app/lessons/what-is-a-stream/upload.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('interval(500)');
  });

  async function open() {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Upload);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    await settle();
    return {
      fixture,
      host,
      settle,
      press: async () => {
        host.querySelector('button')!.click();
        await settle();
      },
      text: (selector: string) => host.querySelector(selector)?.textContent?.trim(),
    };
  }

  it('counts to 100 in steps half a second apart, then says it is done', async () => {
    const page = await open();
    await page.settle(3000);
    expect(page.text('output')).toBe('0%');

    await page.press();
    const seen: (string | undefined)[] = [];
    for (let step = 0; step < 4; step++) {
      expect(page.text('[role="status"]')).toBe('Uploading…');
      await page.settle(500);
      seen.push(page.text('output'));
    }

    expect(seen).toEqual(['25%', '50%', '75%', '100%']);
    expect(page.text('[role="status"]')).toBe('Done');
  });

  it('does not start a second upload while one is running', async () => {
    const page = await open();

    await page.press();
    await page.settle(1000);
    await page.press();
    await page.settle(500);

    expect(page.text('output')).toBe('75%');
  });
});
