/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Delivery } from './delivery';
import { RendersWithoutZones } from './renders-without-zones';

describe('Renders without zones: the build-it solution', () => {
  afterEach(() => vi.useRealTimers());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(RendersWithoutZones);
    fixture.componentRef.setInput('slug', 'renders-without-zones');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync('src/app/lessons/renders-without-zones/delivery.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('signal(');
  });

  it('says the order is on its way, then delivered a second later, with nothing touched', async () => {
    const fixture = TestBed.createComponent(Delivery);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const status = () => host.querySelector('p')!.textContent;
    expect(status()).toBe('Nothing ordered');
    vi.useFakeTimers();

    host.querySelector('button')!.click();
    await vi.advanceTimersByTimeAsync(999);
    expect(status()).toBe('On its way');

    await vi.advanceTimersByTimeAsync(100);
    expect(status()).toBe('Delivered');
  });
});
