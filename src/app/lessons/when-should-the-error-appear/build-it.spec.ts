/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhenShouldTheErrorAppear } from './when-should-the-error-appear';
import { Type } from '@angular/core';
import { JoinForm } from './join-form';

describe('When should the error appear?: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  async function open<T>(component: Type<T>) {
    const fixture = TestBed.createComponent(component);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const field = (id: string) => host.querySelector<HTMLInputElement>(`#${id}`)!;
    return {
      host,
      field,
      type: async (id: string, value: string) => {
        field(id).value = value;
        field(id).dispatchEvent(new Event('input'));
        await fixture.whenStable();
      },
      leave: async (id: string) => {
        field(id).dispatchEvent(new Event('blur'));
        await fixture.whenStable();
      },
      press: async (selector: string) => {
        host.querySelector<HTMLButtonElement>(selector)!.click();
        await fixture.whenStable();
      },
      errors: () => [...host.querySelectorAll('.error')].map((e) => e.textContent?.trim()),
    };
  }

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhenShouldTheErrorAppear);
    fixture.componentRef.setInput('slug', 'when-should-the-error-appear');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/when-should-the-error-appear/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('join-form.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('touched()');
  });

  it('says nothing while the person types, and speaks once they leave the field', async () => {
    const page = await open(JoinForm);

    await page.type('join-email', 'a');
    expect(page.errors()).toEqual([]);
    await page.leave('join-email');

    expect(page.errors()).toEqual(['Enter an email such as ada@example.com.']);
    expect(page.field('join-email').getAttribute('aria-describedby')).toBe('join-email-error');
  });

  it('shows both errors and focuses the email on Sign up with empty fields', async () => {
    const page = await open(JoinForm);

    await page.press('button[type="submit"]');

    expect(page.errors()).toEqual(['Enter your email.', 'Choose a password.']);
    expect(document.activeElement).toBe(page.field('join-email'));
  });
});
