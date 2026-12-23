/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ReviewCard } from './review-card';
import { StopXssAtTheTemplate } from './stop-xss-at-the-template';

describe('Stop XSS at the template: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(StopXssAtTheTemplate);
    fixture.componentRef.setInput('slug', 'stop-xss-at-the-template');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync('src/app/lessons/stop-xss-at-the-template/review-card.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'sanitize(SecurityContext.HTML',
    );
  });

  it('keeps the bold word and drops the handler, bound or written by hand', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => void 0);
    const fixture = TestBed.createComponent(ReviewCard);
    fixture.componentRef.setInput('review', '<b>Nice</b> <img src="data:," onerror="alert(1)">');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const boxes = [...host.querySelectorAll('div')];
    expect(boxes.map((box) => box.querySelector('b')?.textContent)).toEqual(['Nice', 'Nice']);
    expect(host.querySelector('[onerror]')).toBeNull();
  });
});
