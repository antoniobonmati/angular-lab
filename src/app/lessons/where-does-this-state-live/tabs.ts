import { Component, inject, Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class NoteDraft {
  readonly text = signal('');
}

@Component({
  selector: 'app-note-tab',
  template: `
    <label for="note">Note</label>
    <input id="note" [value]="draft.text()" (input)="write($event)" />
  `,
})
export class NoteTab {
  protected readonly draft = inject(NoteDraft);

  protected write(event: Event): void {
    this.draft.text.set((event.target as HTMLInputElement).value);
  }
}

@Component({
  selector: 'app-tabs',
  imports: [NoteTab],
  // Lives as long as the tabs: longer than one tab, shorter than the app.
  providers: [NoteDraft],
  template: `
    <button type="button" class="note" (click)="tab.set('note')">Note</button>
    <button type="button" class="help" (click)="tab.set('help')">Help</button>
    @if (tab() === 'note') {
      <app-note-tab />
    } @else {
      <p>Write your note in the first tab.</p>
    }
  `,
})
export class Tabs {
  protected readonly tab = signal<'note' | 'help'>('note');
}
