import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideClientHydration } from '@angular/platform-browser';
import { Progress } from '../../progress';
import { HtmlBeforeJavascript } from './html-before-javascript';
import { renderOnServer } from './render-server';

const slug = 'html-before-javascript';

@Component({
  selector: 'app-host',
  imports: [HtmlBeforeJavascript],
  template: '<app-html-before-javascript slug="html-before-javascript" />',
})
class Host {}

// What the server really writes for this lesson.
let serverHtml: string;
beforeAll(async () => {
  serverHtml = await renderOnServer(Host, [provideClientHydration(), provideHttpClient()]);
});

async function render() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(HtmlBeforeJavascript);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const server = TestBed.inject(HttpTestingController);
  const onScreen = () => [...host.querySelectorAll('[data-part]')].map((part) => clean(part));
  // The deferred lines are on screen once the browser has been idle.
  await vi.waitFor(() => expect(onScreen()).not.toContain('…'));
  return {
    host,
    server,
    onScreen,
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    run: () => click('.run'),
    answer: async (body = serverHtml, status = 200) => {
      server.expectOne(location.pathname).flush(body, { status, statusText: 'x' });
      await fixture.whenStable();
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    found: () => [...host.querySelectorAll('[data-found]')].map((row) => clean(row)),
  };
}

describe('HTML before JavaScript', () => {
  afterEach(() => localStorage.clear());

  it('shows all four lines, and asks for a prediction before it fetches anything', async () => {
    const lesson = await render();

    expect(lesson.onScreen()).toEqual([
      'Tea is ready',
      'Added by the browser',
      'Text of the plain block',
      'Text of the hydrate block',
    ]);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    lesson.server.expectNone(location.pathname);

    await lesson.predict(4);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('finds two of the four texts in the HTML the server wrote', async () => {
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();
    await lesson.answer();

    expect(lesson.verdict()).toContain('You said 4. It was 2.');
    expect(lesson.found()).toEqual([
      '1. In the HTML',
      '2. Not in the HTML. It says “Nothing yet” there.',
      '3. Not in the HTML. It says “…” there.',
      '4. In the HTML',
    ]);
  });

  it('says so when the file cannot be fetched, and can run again', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();
    await lesson.answer('gone', 500);

    expect(lesson.verdict()).toContain('could not be fetched');
    await lesson.run();
    await lesson.answer();
    expect(lesson.verdict()).toContain('Right: 2.');
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.answer();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
    lesson.server.verify();
  });
});
