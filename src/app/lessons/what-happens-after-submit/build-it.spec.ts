/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhatHappensAfterSubmit } from './what-happens-after-submit';
import { Guestbook, Guests } from './guestbook';

describe('What happens after Submit?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhatHappensAfterSubmit);
    fixture.componentRef.setInput('slug', 'what-happens-after-submit');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/what-happens-after-submit/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('guestbook.ts', '@Service()')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('submission:');
  });

  async function open() {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Guestbook);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    await settle();
    const input = () => host.querySelector<HTMLInputElement>('#guest-name')!;
    const button = () => host.querySelector<HTMLButtonElement>('button')!;
    return {
      settle,
      input,
      button: () => button().textContent?.trim(),
      sign: async (name: string) => {
        input().value = name;
        input().dispatchEvent(new Event('input'));
        button().click();
        await settle();
      },
      press: async () => {
        button().click();
        await settle();
      },
      error: () => host.querySelector('.error')?.textContent?.trim() ?? '',
      status: () => host.querySelector('[role="status"]')?.textContent?.trim(),
    };
  }

  it('sends once, however often Sign is pressed while it waits', async () => {
    const page = await open();

    await page.sign('Ada');
    expect(page.button()).toBe('Sending…');
    await page.press();
    await page.press();
    await page.settle(1000);

    expect(TestBed.inject(Guests).names).toEqual(['Ada']);
    expect(page.button()).toBe('Sign');
    expect(page.status()).toBe('Thank you for signing.');
  });

  it('shows the failure of the server and keeps the text', async () => {
    const page = await open();

    await page.sign('error');
    await page.settle(1000);

    expect(page.error()).toBe('The server could not save it. Change the name to send again.');
    expect(page.input().value).toBe('error');
    expect(page.status()).toBe('');
    expect(TestBed.inject(Guests).names).toEqual([]);
  });

  it('sends nothing more after a refusal, until the text changes', async () => {
    const page = await open();
    const sent = vi.spyOn(TestBed.inject(Guests), 'sign');
    await page.sign('error');
    await page.settle(1000);

    await page.press();
    await page.settle(1000);
    expect(sent).toHaveBeenCalledTimes(1);

    await page.sign('Ada');
    await page.settle(1000);
    expect(sent).toHaveBeenCalledTimes(2);
    expect(page.error()).toBe('');
    expect(TestBed.inject(Guests).names).toEqual(['Ada']);
  });

  it('sends nothing for an empty name, and focuses the field', async () => {
    const page = await open();

    await page.press();

    expect(page.error()).toBe('Enter your name.');
    expect(document.activeElement).toBe(page.input());
  });
});
