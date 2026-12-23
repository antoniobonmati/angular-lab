/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { CreateEditDelete } from './create-edit-delete';
import { Notes } from './solution/notes';

describe('Create, edit, delete: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(CreateEditDelete);
    fixture.componentRef.setInput('slug', 'create-edit-delete');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync('src/app/lessons/create-edit-delete/solution/notes.ts', 'utf8');
    expect(shown).toEqual([text.trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('reload()');
  });

  it('shows each add, rename and delete in the list a moment later', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Notes);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async () => {
      await vi.advanceTimersByTimeAsync(1000);
      fixture.detectChanges();
    };
    const press = async (selector: string) => {
      host.querySelector<HTMLButtonElement>(selector)!.click();
      await settle();
    };
    const notes = () =>
      [...host.querySelectorAll<HTMLInputElement>('li input')].map((i) => i.value);
    await settle();
    expect(notes()).toEqual(['Buy milk']);

    host.querySelector<HTMLInputElement>('[aria-label="New note"]')!.value = 'Water the plants';
    await press('.add');
    expect(notes()).toEqual(['Buy milk', 'Water the plants']);

    host.querySelector<HTMLInputElement>('[aria-label="Note 1"]')!.value = 'Buy bread';
    await press('[aria-label="Save note 1"]');
    expect(notes()).toEqual(['Buy bread', 'Water the plants']);

    await press('[aria-label="Delete note 1"]');
    expect(notes()).toEqual(['Water the plants']);
  });
});
