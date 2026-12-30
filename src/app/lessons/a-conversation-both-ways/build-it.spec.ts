/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AConversationBothWays } from './a-conversation-both-ways';
import { Try } from './reconnect';

describe('A conversation both ways: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AConversationBothWays);
    fixture.componentRef.setInput('slug', 'a-conversation-both-ways');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the solution without its import lines.
    const source = readFileSync('src/app/lessons/a-conversation-both-ways/reconnect.ts', 'utf8');
    expect(shown).toEqual([source.slice(source.indexOf('@Component')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('2 ** (this.tries - 1)');
  });

  it('fails against the closed port, reports 1006, and keeps trying with growing waits', async () => {
    // ws://localhost:4301 is in the solution: it is closed in the test, which is the point.
    const fixture = TestBed.createComponent(Try);
    const host: HTMLElement = fixture.nativeElement;
    const read = () => [...host.querySelectorAll('p')].map((p) => p.textContent?.trim());
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    await wait(200); // the first try fails at once
    expect(read()[0]).toContain('closed');

    await wait(1100); // the first retry, after 1 second
    expect(read()).toEqual(['readyState: closed', 'Closes: 2. Last code: 1006.']);

    fixture.destroy();
    const closes = read();
    await wait(2500); // the second retry would fire here, but the page is gone

    expect(read()).toEqual(closes);
    expect(read()[1]).toContain('Closes: 2.');
  }, 8000);
});
