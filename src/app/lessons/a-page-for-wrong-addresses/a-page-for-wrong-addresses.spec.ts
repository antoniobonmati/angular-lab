/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Progress } from '../../progress';
import { APageForWrongAddresses } from './a-page-for-wrong-addresses';

const slug = 'a-page-for-wrong-addresses';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

async function render() {
  const fixture = TestBed.createComponent(APageForWrongAddresses);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why h2')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    fixture,
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    done: () => TestBed.inject(Progress).isDone(slug),
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((el) =>
        el.textContent?.trim(),
      ),
  };
}

@Component({ template: 'home' })
class Home {}

@Component({ template: 'not found' })
class Lost {}

async function start(routes: Routes) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const harness = await RouterTestingHarness.create('/');
  return { harness, router: TestBed.inject(Router) };
}

describe('A page for wrong addresses', () => {
  afterEach(() => localStorage.clear());

  it('shows the not-found page for the typo only, and saves progress', async () => {
    const lesson = await render();
    const address = location.href;

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(3);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. 1 of the three shows it.');
    expect(lesson.text('[stage] .results li')).toEqual([
      '/ shows Home',
      '/books shows Books',
      '/boks shows Page not found',
    ]);
    expect(lesson.done()).toBe(true);
    expect(location.href).toBe(address);
  });

  it('shows it for all three when ** is first, after a new prediction', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 1.');

    await lesson.click('.switch input');
    expect(lesson.verdict()).toBe('');
    expect(lesson.host.querySelector('[stage] app-not-found')).toBeNull();
    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('Right: 3.');
    expect(lesson.text('[stage] .results li')).toEqual([
      '/ shows Page not found',
      '/books shows Page not found',
      '/boks shows Page not found',
    ]);
  });

  it('shows the routes the demo runs', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([source('routes-last.ts')]);

    await lesson.click('.switch input');

    expect(lesson.code('[setup]')).toEqual([source('routes-first.ts')]);
  });

  it('without a ** route, fails with NG04002 and stays where it was', async () => {
    const { harness, router } = await start([{ path: '', component: Home }]);

    await expect(router.navigateByUrl('/boks')).rejects.toThrowError(/NG04002/);

    expect(router.url).toBe('/');
    expect(harness.routeNativeElement?.textContent).toBe('home');
  });

  it('keeps the wrong address on the not-found page, and can name the tab', async () => {
    const { harness, router } = await start([
      { path: '', component: Home },
      { path: '**', component: Lost, title: 'Page not found' },
    ]);

    await harness.navigateByUrl('/boks');

    expect([router.url, document.title]).toEqual(['/boks', 'Page not found']);
  });

  it('can send a wrong address home instead', async () => {
    const { harness, router } = await start([
      { path: '', component: Home },
      { path: '**', redirectTo: '' },
    ]);

    await harness.navigateByUrl('/boks');

    expect(router.url).toBe('/');
  });
});
