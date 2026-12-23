/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { DeleteButton } from './delete-button';
import { close, fakeModalDialogs } from './fake-dialog';
import { OpenADialogFromCode } from './open-a-dialog-from-code';

describe('Open a dialog from code: the build-it solution', () => {
  let restore: () => void;
  beforeEach(() => (restore = fakeModalDialogs()));
  afterEach(() => {
    restore();
    localStorage.clear();
    document.body.replaceChildren();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(OpenADialogFromCode);
    fixture.componentRef.setInput('slug', 'open-a-dialog-from-code');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/open-a-dialog-from-code/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('confirm.ts', '@Service()'),
      source('confirm-dialog.ts', '@Component({'),
      source('delete-button.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('ref.destroy();');
  });

  it('answers true for Yes and false for No or Escape, and leaves no dialog behind', async () => {
    const fixture = TestBed.createComponent(DeleteButton);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const ask = async (value: string) => {
      host.querySelector('button')!.click();
      await fixture.whenStable();
      const dialog = document.querySelector<HTMLDialogElement>('app-confirm-dialog dialog')!;
      expect(dialog.open).toBe(true);
      expect(dialog.querySelector('p')?.textContent).toBe('Delete it?');
      close(dialog, value);
      await fixture.whenStable();
      expect(document.querySelector('app-confirm-dialog')).toBeNull();
      return host.querySelector('[role="status"]')?.textContent;
    };

    expect(await ask('yes')).toBe('Deleted');
    expect(await ask('no')).toBe('Kept');
    // Escape closes without the value of a button.
    expect(await ask('')).toBe('Kept');
  });
});
