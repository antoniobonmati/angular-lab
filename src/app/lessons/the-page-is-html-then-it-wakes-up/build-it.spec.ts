/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { APP_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideClientHydration } from '@angular/platform-browser';
import { renderOnServer } from '../html-before-javascript/render-server';
import { runInsertedScripts } from './browser';
import { LikeButton } from './like-button';
import { showServerPage, wake } from './server-page';
import { ThePageIsHtmlThenItWakesUp } from './the-page-is-html-then-it-wakes-up';

describe('The page is HTML, then it wakes up: the build-it solution', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ThePageIsHtmlThenItWakesUp);
    fixture.componentRef.setInput('slug', 'the-page-is-html-then-it-wakes-up');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync(
      'src/app/lessons/the-page-is-html-then-it-wakes-up/like-button.ts',
      'utf8',
    );
    expect(shown[0]).toBe(text.slice(text.indexOf('@Component({')).trim());
    expect(shown[1]).toContain('provideClientHydration()');
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('(click)');
  });

  it('counts two presses made before the app started, once it has', async () => {
    const providers = [{ provide: APP_ID, useValue: 'liked' }, provideClientHydration()];
    const html = await renderOnServer(LikeButton, providers);
    const stopRunning = runInsertedScripts();
    const host = document.body.appendChild(document.createElement('div'));
    showServerPage(host, html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')));
    const button = host.querySelector('button')!;
    button.click();
    button.click();
    expect(button.textContent?.trim()).toBe('Like (0)');

    const app = await wake(host, LikeButton, providers);

    expect(host.querySelector('button')).toBe(button);
    expect(button.textContent?.trim()).toBe('Like (2)');
    app.destroy();
    stopRunning();
  });
});
