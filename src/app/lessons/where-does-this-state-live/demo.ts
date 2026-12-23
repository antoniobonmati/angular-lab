// One panel with three boxes. They look the same; what differs is who owns the text.
import { Component, inject, Service, signal, WritableSignal } from '@angular/core';

/** Provided by the page. */
@Service({ autoProvided: false })
export class PageDraft {
  readonly text = signal('');
}

/** Provided by the application. */
@Service()
export class AppDraft {
  readonly text = signal('');
}

@Component({
  selector: 'app-draft-panel',
  template: `
    <label for="own-draft">In the panel component</label>
    <input id="own-draft" [value]="own()" (input)="write(own, $event)" />
    <label for="page-draft">In a service the page provides</label>
    <input id="page-draft" [value]="page.text()" (input)="write(page.text, $event)" />
    <label for="app-draft">In a root service</label>
    <input id="app-draft" [value]="app.text()" (input)="write(app.text, $event)" />
  `,
  styleUrl: './draft.css',
})
export class DraftPanel {
  protected readonly own = signal('');
  protected readonly page = inject(PageDraft);
  protected readonly app = inject(AppDraft);

  protected write(text: WritableSignal<string>, event: Event): void {
    text.set((event.target as HTMLInputElement).value);
  }
}

@Component({
  selector: 'app-draft-page',
  imports: [DraftPanel],
  providers: [PageDraft],
  template: `
    <button type="button" class="btn panel" (click)="open.set(!open())">
      {{ open() ? 'Close the panel' : 'Open the panel' }}
    </button>
    @if (open()) {
      <app-draft-panel />
    }
  `,
  styleUrl: './draft.css',
})
export class DraftPage {
  protected readonly open = signal(true);
}
