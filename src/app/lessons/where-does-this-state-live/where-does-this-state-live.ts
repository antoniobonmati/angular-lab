import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DraftPage } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-where-does-this-state-live',
  imports: [BuildIt, CodeSample, DraftPage, Experiment, InDepth],
  templateUrl: './where-does-this-state-live.html',
  styleUrls: ['../../lesson/lesson.css', './where-does-this-state-live.css'],
})
export class WhereDoesThisStateLive {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly leavePage = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; kept: number; page: boolean } | null>(null);
  protected readonly pageShown = signal(true);

  protected setLeavePage(leavePage: boolean): void {
    this.leavePage.set(leavePage);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Types in the three real boxes, takes them away, brings them back and reads them. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const demo = this.demo().nativeElement;
    const boxes = () => [...demo.querySelectorAll('input')];
    const press = (selector: string) => {
      demo.querySelector<HTMLButtonElement>(selector)!.click();
      this.view.detectChanges();
    };
    const showPage = (shown: boolean) => {
      this.pageShown.set(shown);
      this.view.detectChanges();
    };
    // A new page, with its panel open.
    showPage(false);
    showPage(true);
    for (const box of boxes()) {
      box.value = 'tea';
      box.dispatchEvent(new Event('input'));
    }
    this.view.detectChanges();

    const page = this.leavePage();
    if (page) {
      showPage(false);
      showPage(true);
    } else {
      press('.panel');
      press('.panel');
    }
    const kept = boxes().filter((box) => box.value === 'tea').length;
    this.result.set({ guess, kept, page });
    this.progress.complete(this.slug());
  }

  protected readonly panelCode = `@Component({ selector: 'app-draft-panel', /* … */ })
export class DraftPanel {
  readonly own = signal('');           // as long as the panel
  readonly page = inject(PageDraft);   // as long as the page
  readonly app = inject(AppDraft);     // as long as the app
}`;

  protected readonly ownersCode = `@Service({ autoProvided: false })
export class PageDraft {
  readonly text = signal('');
}

@Service() // provided by the application
export class AppDraft {
  readonly text = signal('');
}

@Component({
  selector: 'app-draft-page',
  providers: [PageDraft],
  template: \`@if (open()) { <app-draft-panel /> }\`,
})
export class DraftPage {}`;

  // The "Now build it" solution: the source of tabs.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly tabsCode = `@Service({ autoProvided: false })
export class NoteDraft {
  readonly text = signal('');
}

@Component({
  selector: 'app-note-tab',
  template: \`
    <label for="note">Note</label>
    <input id="note" [value]="draft.text()" (input)="write($event)" />
  \`,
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
  template: \`
    <button type="button" class="note" (click)="tab.set('note')">Note</button>
    <button type="button" class="help" (click)="tab.set('help')">Help</button>
    @if (tab() === 'note') {
      <app-note-tab />
    } @else {
      <p>Write your note in the first tab.</p>
    }
  \`,
})
export class Tabs {
  protected readonly tab = signal<'note' | 'help'>('note');
}`;
}
