/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { HowManyInstances } from './how-many-instances';
import { Notes } from './notes';

/** Two Notes on one page; `add` presses the first one's button, `lists` reads both. */
async function twoNotes() {
  const all = [TestBed.createComponent(Notes), TestBed.createComponent(Notes)];
  await Promise.all(all.map((notes) => notes.whenStable()));
  const lists = () =>
    all.map(({ nativeElement }) =>
      [...(nativeElement as HTMLElement).querySelectorAll('li')].map((item) => item.textContent),
    );
  const add = async () => {
    (all[0].nativeElement as HTMLElement).querySelector('button')?.click();
    await Promise.all(all.map((notes) => notes.whenStable()));
  };
  return { lists, add };
}

describe('How many instances: the build-it solution', () => {
  beforeEach(() => {
    // jsdom does not lay anything out, so it has no ResizeObserver.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(HowManyInstances);
    fixture.componentRef.setInput('slug', 'how-many-instances');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/how-many-instances/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('notes-store.ts', '@Service()'),
      source('notes.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe('providers: [NotesStore],');
  });

  it('step 1, without the marked line: a note added in one shows in both', async () => {
    TestBed.overrideComponent(Notes, { set: { providers: [] } });
    const { lists, add } = await twoNotes();

    await add();

    expect(lists()).toEqual([
      ['Water the plants', 'Note 2'],
      ['Water the plants', 'Note 2'],
    ]);
  });

  it('step 2, with the marked line: a note added in one stays there', async () => {
    const { lists, add } = await twoNotes();

    await add();

    expect(lists()).toEqual([['Water the plants', 'Note 2'], ['Water the plants']]);
  });
});
