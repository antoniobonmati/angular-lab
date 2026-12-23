/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { GuideFocusAnnounceChanges } from './guide-focus-announce-changes';
import { ShoppingList } from './shopping-list';

describe('Guide focus, announce changes: the build-it solution', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.replaceChildren();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(GuideFocusAnnounceChanges);
    fixture.componentRef.setInput('slug', 'guide-focus-announce-changes');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync(
      'src/app/lessons/guide-focus-announce-changes/shopping-list.ts',
      'utf8',
    );
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('afterNextRender(');
  });

  it('keeps the focus on a delete button, then on the heading, and says what went', async () => {
    const fixture = TestBed.createComponent(ShoppingList);
    const host: HTMLElement = fixture.nativeElement;
    document.body.append(host);
    await fixture.whenStable();
    const press = async (item: string) => {
      const button = host.querySelector<HTMLButtonElement>(`[aria-label="Delete ${item}"]`)!;
      button.focus();
      button.click();
      await fixture.whenStable();
    };
    const state = () => [
      document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent,
      host.querySelector('[role="status"]')?.textContent,
    ];

    // The middle one: the next takes its place.
    await press('Rice');
    expect(state()).toEqual(['Delete Soap', 'Deleted Rice.']);
    // The last one: the one before.
    await press('Soap');
    expect(state()).toEqual(['Delete Milk', 'Deleted Soap.']);
    // Nothing left: the heading.
    await press('Milk');
    expect(state()).toEqual(['Shopping', 'Deleted Milk.']);
    expect(document.activeElement).toBe(host.querySelector('h3'));
  });
});
