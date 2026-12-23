/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { OldAngularNewAngular } from './old-angular-new-angular';
import { SaveStatus } from './solution/save-status';

const file = 'src/app/lessons/old-angular-new-angular/solution/save-status.ts';

describe('Old Angular, new Angular: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(OldAngularNewAngular);
    fixture.componentRef.setInput('slug', 'old-angular-new-angular');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([readFileSync(file, 'utf8').trim()]);
  });

  it('goes from Saving to Saved by itself', async () => {
    const fixture = TestBed.createComponent(SaveStatus);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.textContent?.trim()).toBe('Saving…');

    await vi.waitFor(() => expect(page.textContent?.trim()).toBe('Saved'), 3000);
  });
});
