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
import { BookServer, OldBooks, OldBooksModule, OldBooksWithSignal } from './old-books';

@Component({
  selector: 'app-old-angular-new-angular',
  imports: [BuildIt, CodeSample, Experiment, OldBooksModule],
  templateUrl: './old-angular-new-angular.html',
  styleUrls: ['../../lesson/lesson.css', './old-angular-new-angular.css'],
})
export class OldAngularNewAngular {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly server = inject(BookServer);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');
  private readonly plain = viewChild(OldBooks);
  private readonly withSignal = viewChild(OldBooksWithSignal);

  protected readonly signals = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; held: number } | null>(null);
  /** 0 draws no list. Every other number draws a new one. */
  protected readonly round = signal(0);
  private rounds = 0;

  protected setSignals(signals: boolean): void {
    this.signals.set(signals);
    this.guess.set(null);
    this.result.set(null);
    this.round.set(0);
  }

  protected run(): void {
    if (this.guess() === null) return;
    this.result.set(null);
    const round = ++this.rounds;
    this.round.set(round);
    // Draws the list at once, so that it asks the server for its books now.
    this.view.detectChanges();
    // The same request again, only to know when the list has had its answer. Listening to the
    // list's output instead would make Angular draw it, and that is what this lesson is about.
    this.server.load(() => this.answered(round));
    this.progress.complete(this.slug());
  }

  private answered(round: number): void {
    const guess = this.guess();
    // The switch, or a newer run, has drawn something else since.
    if (guess === null || round !== this.round()) return;
    this.view.detectChanges();
    const count = this.demo().nativeElement.querySelectorAll('.book').length;
    const held = this.signals() ? this.withSignal()!.books().length : this.plain()!.books.length;
    this.result.set({ guess, count, held });
  }

  // From old-books.ts, which the demo runs.
  protected readonly oldCode = `export class OldBooks implements OnInit {
  @Input() shop = '';
  @Output() loaded = new EventEmitter<void>();
  books: string[] = [];
  likes = 0;

  constructor(private server: BookServer) {}

  ngOnInit(): void {
    this.server.load((books) => {
      this.books = books;
      this.loaded.emit();
    });
  }
}`;

  // From today-books.ts, which the test runs.
  protected readonly todayCode = `export class TodayBooks implements OnInit {
  private readonly server = inject(BookServer);

  readonly shop = input('');
  readonly loaded = output();
  protected readonly books = signal<readonly string[]>([]);
  protected readonly likes = signal(0);

  ngOnInit(): void {
    this.server.load((books) => {
      this.books.set(books);
      this.loaded.emit();
    });
  }
}`;

  protected readonly templateCode = `// Written years ago
<p *ngIf="shop">{{ shop }}</p>
<li *ngFor="let book of books">{{ book }}</li>

// Today
@if (shop()) {
  <p>{{ shop() }}</p>
}
@for (book of books(); track book) {
  <li>{{ book }}</li>
}`;

  protected readonly moduleCode = `// Written years ago: a module says what the component can use.
@NgModule({
  declarations: [OldBooks],
  imports: [CommonModule],
  exports: [OldBooks],
})
export class OldBooksModule {}

// Today: the component imports what its template uses. No module.
@Component({ selector: 'app-books', imports: [UpperCasePipe], /* … */ })

// Written years ago
@Injectable({ providedIn: 'root' })
export class BookServer {}

// Today
@Service()
export class BookServer {}`;

  // Each command was run on a small old project made with this version of the CLI.
  protected readonly commandsCode = `# NgModules → standalone
ng generate @angular/core:standalone
# *ngIf, *ngFor → @if, @for
ng generate @angular/core:control-flow
# CommonModule → only what is used
ng generate @angular/core:common-to-standalone
# constructor → inject()
ng generate @angular/core:inject
# @Input() → input()
ng generate @angular/core:signal-input-migration
# @Output() → output()
ng generate @angular/core:output-migration
# @ViewChild → viewChild()
ng generate @angular/core:signal-queries-migration
# @Injectable → @Service()
ng generate @angular/core:service
# ngClass → class
ng generate @angular/core:ngclass-to-class-migration
# ngStyle → style
ng generate @angular/core:ngstyle-to-style-migration
# component → loadComponent
ng generate @angular/core:route-lazy-loading-migration`;

  // Copied from a real run of signal-input-migration --insert-todos on the old component.
  protected readonly skippedCode = `// TODO: Skipped for migration because:
//  This input is used in a control flow expression (e.g. \`@if\` or \`*ngIf\`)
//  and migrating would break narrowing currently.
@Input() title = '';`;

  // The "Now build it" solution: solution/save-status.ts, which build-it.spec.ts runs.
  protected readonly solutionCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-save-status',
  template: \`<p>{{ status() }}</p>\`,
})
export class SaveStatus {
  protected readonly status = signal('Saving…');

  constructor() {
    // Stands for the server's answer, one second later.
    setTimeout(() => this.status.set('Saved'), 1000);
  }
}`;
}
