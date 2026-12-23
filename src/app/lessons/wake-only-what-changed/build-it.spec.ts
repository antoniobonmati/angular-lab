/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { APP_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideClientHydration } from '@angular/platform-browser';
import { renderOnServer } from '../html-before-javascript/render-server';
import { runInsertedScripts } from '../the-page-is-html-then-it-wakes-up/browser';
import { showServerPage, wake } from '../the-page-is-html-then-it-wakes-up/server-page';
import { ProductPage } from './product-page';
import { WakeOnlyWhatChanged } from './wake-only-what-changed';

describe('Wake only what changed: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WakeOnlyWhatChanged);
    fixture.componentRef.setInput('slug', 'wake-only-what-changed');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string) => {
      const text = readFileSync(`src/app/lessons/wake-only-what-changed/${file}`, 'utf8');
      return text.slice(text.indexOf('@Component({')).trim();
    };
    expect(shown).toEqual([source('reviews.ts'), source('product-page.ts')]);
    const marked = [...host.querySelectorAll('app-build-it mark')].map((mark) => mark.textContent);
    expect(marked).toContain('hydrate on interaction');
  });

  it('shows the reviews from the server, and wakes them with the first click, counted', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const woke = () => log.mock.calls.filter(([line]) => line === 'Reviews woke up').length;
    const providers = [{ provide: APP_ID, useValue: 'product' }, provideClientHydration()];
    const html = await renderOnServer(ProductPage, providers);
    const stopRunning = runInsertedScripts();
    const host = document.body.appendChild(document.createElement('div'));
    showServerPage(host, html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')));
    const button = () => host.querySelector('button')!;
    expect(button().textContent?.trim()).toBe('Helpful (0)');

    const app = await wake(host, ProductPage, providers);
    expect(woke()).toBe(0);

    button().click();

    await vi.waitFor(() => expect(button().textContent?.trim()).toBe('Helpful (1)'));
    expect(woke()).toBe(1);
    app.destroy();
    stopRunning();
  });
});
