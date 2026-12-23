/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Light } from './solution/light';
import { TestWhatTheVisitorSees } from './test-what-the-visitor-sees';

const folder = 'src/app/lessons/test-what-the-visitor-sees/solution';

describe('Test what the visitor sees: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the solution and its test exactly as they run', async () => {
    const fixture = TestBed.createComponent(TestWhatTheVisitorSees);
    fixture.componentRef.setInput('slug', 'test-what-the-visitor-sees');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string) => readFileSync(`${folder}/${file}`, 'utf8').trim();
    expect(shown).toEqual([source('light.ts'), source('light.spec.ts')]);
    const marked = [...host.querySelectorAll('app-build-it mark')].map((mark) => mark.textContent);
    expect(marked).toEqual(['(click)', '.click()']);
  });

  // light.spec.ts passes on the real Light. Without its (click), what it expects never happens.
  it('has a test that would fail without the (click)', async () => {
    TestBed.overrideTemplate(
      Light,
      `<button type="button">Switch</button><p>The light is {{ on() ? 'on' : 'off' }}.</p>`,
    );
    const fixture = TestBed.createComponent(Light);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelector('p')?.textContent).toBe('The light is off.');
  });
});
