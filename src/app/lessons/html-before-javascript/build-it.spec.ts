/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { HtmlBeforeJavascript } from './html-before-javascript';
import { renderOnServer } from './render-server';
import { Welcome } from './welcome';

describe('HTML before JavaScript: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    const fixture = TestBed.createComponent(HtmlBeforeJavascript);
    fixture.componentRef.setInput('slug', 'html-before-javascript');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync('src/app/lessons/html-before-javascript/welcome.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('afterNextRender');
  });

  it('writes the title into the HTML, and not what afterNextRender sets', async () => {
    const html = await renderOnServer(Welcome);

    expect(html).toContain('Welcome to the shop');
    expect(html).not.toContain('pixels wide');
  });

  it('shows both in the browser', async () => {
    const fixture = TestBed.createComponent(Welcome);
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Welcome to the shop');
    expect(text).toContain(`Your window is ${window.innerWidth} pixels wide`);
  });
});
