/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BehaviorWithoutInheritance } from './behavior-without-inheritance';
import { MuteButton, StarButton } from './toggle-buttons';

@Component({
  imports: [MuteButton, StarButton],
  template: '<app-star-button /><app-mute-button />',
})
class Page {}

describe('Add behavior without inheritance: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(BehaviorWithoutInheritance);
    fixture.componentRef.setInput('slug', 'behavior-without-inheritance');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/behavior-without-inheritance/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('toggle.ts', '@Directive({'),
      source('toggle-buttons.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'hostDirectives: [Toggle]',
    );
  });

  it('flips each button on its own, from a behavior neither one writes', async () => {
    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    const [star, mute] = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    const pressed = () => [star, mute].map((button) => button.getAttribute('aria-pressed'));
    const press = async (button: HTMLButtonElement) => {
      button.click();
      await fixture.whenStable();
    };
    expect(pressed()).toEqual(['false', 'false']);

    await press(star);
    expect(pressed()).toEqual(['true', 'false']);
    expect(star.textContent?.trim()).toBe('★');
    await press(mute);
    await press(star);
    expect(pressed()).toEqual(['false', 'true']);
    expect(star.textContent?.trim()).toBe('☆');
  });
});
