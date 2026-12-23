/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AFormInSeveralSteps } from './a-form-in-several-steps';
import { Booking } from './booking';

describe('A form in several steps: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AFormInSeveralSteps);
    fixture.componentRef.setInput('slug', 'a-form-in-several-steps');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/a-form-in-several-steps/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('booking.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('form(');
  });

  async function open() {
    const fixture = TestBed.createComponent(Booking);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const field = (id: string) => host.querySelector<HTMLInputElement>(`#${id}`)!;
    return {
      field,
      step: () => host.querySelector('h2')?.textContent?.trim(),
      errors: () => [...host.querySelectorAll('.error')].map((e) => e.textContent?.trim()),
      type: async (id: string, value: string) => {
        field(id).value = value;
        field(id).dispatchEvent(new Event('input'));
        await fixture.whenStable();
      },
      press: async (selector = 'button[type="submit"]') => {
        host.querySelector<HTMLButtonElement>(selector)!.click();
        await fixture.whenStable();
      },
      done: () => host.querySelector('[role="status"]')?.textContent?.trim(),
    };
  }

  it('stays on step 1 and says why when the name is empty', async () => {
    const page = await open();

    await page.press();

    expect(page.step()).toBe('Step 1 of 2');
    expect(page.errors()).toEqual(['Enter your name.']);
    expect(document.activeElement).toBe(page.field('booking-name'));
  });

  it.each(['0', ''])('says why, and books nothing, when the guests are “%s”', async (guests) => {
    const page = await open();
    await page.type('booking-name', 'Ada');
    await page.press();
    await page.type('booking-guests', guests);

    await page.press();

    expect(page.errors()).toEqual(['Book for at least 1 guest.']);
    expect(page.field('booking-guests').getAttribute('aria-describedby')).toBe(
      'booking-guests-error',
    );
    expect(document.activeElement).toBe(page.field('booking-guests'));
    expect(page.done()).toBe('');
  });

  it('asks for a number when the guests are half a number, such as “1e”', async () => {
    const page = await open();
    await page.type('booking-name', 'Ada');
    await page.press();
    // The browser gives no value for it, only this flag.
    vi.spyOn(page.field('booking-guests'), 'validity', 'get').mockReturnValue({
      badInput: true,
    } as ValidityState);
    await page.type('booking-guests', '');

    await page.press();

    expect(page.errors()).toEqual(['Write a number.']);
    expect(document.activeElement).toBe(page.field('booking-guests'));
    expect(page.done()).toBe('');
  });

  it('keeps the name after step 2 and Back, and books at the end', async () => {
    const page = await open();
    await page.type('booking-name', 'Ada');
    await page.press();
    expect(page.step()).toBe('Step 2 of 2');

    await page.press('.back');
    expect([page.step(), page.field('booking-name').value]).toEqual(['Step 1 of 2', 'Ada']);

    await page.press();
    await page.type('booking-guests', '4');
    await page.press();
    expect(page.done()).toBe('A table for 4, for Ada.');
  });
});
