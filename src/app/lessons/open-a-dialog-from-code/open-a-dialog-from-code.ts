import {
  afterNextRender,
  ApplicationRef,
  Component,
  ComponentRef,
  computed,
  createComponent,
  DestroyRef,
  DOCUMENT,
  EnvironmentInjector,
  inject,
  Injector,
  input,
  inputBinding,
  outputBinding,
  signal,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { InDepth } from './in-depth';
import { NoteDialog } from './note-dialog';

@Component({
  selector: 'app-open-a-dialog-from-code',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './open-a-dialog-from-code.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class OpenADialogFromCode {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly environment = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private opened?: ComponentRef<NoteDialog>;

  protected readonly attach = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; shown: number; attach: boolean } | null>(
    null,
  );
  /** How many dialog components exist. */
  protected readonly alive = signal(0);

  constructor() {
    // A dialog lives outside this component: take it along when the lesson is left.
    inject(DestroyRef).onDestroy(() => this.destroyDialog());
  }

  protected setAttach(attach: boolean): void {
    this.attach.set(attach);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Opens a dialog from code and, once the page is updated, reads which lines have text. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const attach = this.attach();
    const dialog = this.openDialog();

    afterNextRender(
      () => {
        const lines = [...dialog.location.nativeElement.querySelectorAll('[data-line]')];
        const shown = lines.filter((line: Element) => line.textContent !== '').length;
        this.result.set({ guess, shown, attach });
        this.progress.complete(this.slug());
      },
      { injector: this.injector },
    );
  }

  protected openDialog(): ComponentRef<NoteDialog> {
    this.destroyDialog();
    const dialog = createComponent(NoteDialog, {
      environmentInjector: this.environment,
      bindings: [
        inputBinding('title', () => 'Your parcel'),
        outputBinding('closed', () => this.destroyDialog()),
      ],
    });
    this.opened = dialog;
    this.alive.update((alive) => alive + 1);
    dialog.onDestroy(() => this.alive.update((alive) => alive - 1));

    const element: HTMLElement = dialog.location.nativeElement;
    this.document.body.append(element);
    if (this.attach()) this.app.attachView(dialog.hostView);
    element.querySelector('dialog')!.showModal();
    return dialog;
  }

  private destroyDialog(): void {
    const dialog = this.opened;
    if (!dialog) return;
    this.opened = undefined;
    dialog.destroy();
    dialog.location.nativeElement.remove();
  }

  protected readonly openCode = computed(
    () => `const dialog = createComponent(NoteDialog, {
  environmentInjector: this.environment,
  bindings: [
    inputBinding('title', () => 'Your parcel'),
    outputBinding('closed', () => this.destroyDialog()),
  ],
});
const element = dialog.location.nativeElement;
document.body.append(element);
${
  this.attach()
    ? 'this.appRef.attachView(dialog.hostView);'
    : '// The app is not told about the dialog.'
}
element.querySelector('dialog').showModal();`,
  );

  protected readonly openMark = computed(() =>
    this.attach()
      ? 'this.appRef.attachView(dialog.hostView);'
      : '// The app is not told about the dialog.',
  );

  protected readonly dialogCode = `<dialog (close)="closed.emit()">
  <p>A line written in the template.</p>
  <p>{{ title() }}</p>
  <p>{{ detail }}</p>
  <form method="dialog">
    <button>Close</button>
  </form>
</dialog>`;

  // The "Now build it" solution: the source of confirm.ts, confirm-dialog.ts and
  // delete-button.ts. build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly confirmCode = `@Service()
export class Confirm {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  ask(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      const ref = createComponent(ConfirmDialog, {
        environmentInjector: this.injector,
        bindings: [
          inputBinding('message', () => message),
          outputBinding<boolean>('answered', (yes) => {
            ref.destroy();
            ref.location.nativeElement.remove();
            resolve(yes);
          }),
        ],
      });
      this.appRef.attachView(ref.hostView);
      document.body.append(ref.location.nativeElement);
      // Draw it now, so that the dialog opens with its text.
      ref.changeDetectorRef.detectChanges();
      ref.location.nativeElement.querySelector('dialog').showModal();
    });
  }
}`;

  protected readonly confirmDialogCode = `@Component({
  selector: 'app-confirm-dialog',
  template: \`
    <dialog aria-labelledby="confirm-message" (close)="answer($event)">
      <p id="confirm-message">{{ message() }}</p>
      <form method="dialog">
        <button value="no">No</button>
        <button value="yes">Yes</button>
      </form>
    </dialog>
  \`,
})
export class ConfirmDialog {
  readonly message = input.required<string>();
  readonly answered = output<boolean>();

  protected answer(event: Event): void {
    // Escape closes without the value of a button, which is a No too.
    this.answered.emit((event.target as HTMLDialogElement).returnValue === 'yes');
  }
}`;

  protected readonly deleteCode = `@Component({
  selector: 'app-delete-button',
  template: \`
    <button type="button" (click)="remove()">Delete</button>
    <p role="status">{{ outcome() }}</p>
  \`,
})
export class DeleteButton {
  private readonly confirm = inject(Confirm);
  protected readonly outcome = signal('');

  protected async remove(): Promise<void> {
    const yes = await this.confirm.ask('Delete it?');
    this.outcome.set(yes ? 'Deleted' : 'Kept');
  }
}`;
}
