import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, DOCUMENT, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { FourLines, PARTS } from './demo';
import { InDepth } from './in-depth';

interface Line {
  readonly inFile: boolean;
  /** What the file has in that line. */
  readonly says: string;
}

interface Result {
  readonly guess: number;
  readonly lines: readonly Line[];
  readonly count: number;
  readonly kilobytes: string;
}

@Component({
  selector: 'app-html-before-javascript',
  imports: [BuildIt, CodeSample, Experiment, FourLines, InDepth],
  templateUrl: './html-before-javascript.html',
  styleUrls: ['../../lesson/lesson.css', './html-before-javascript.css'],
})
export class HtmlBeforeJavascript {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly guess = signal<number | null>(null);
  protected readonly failed = signal(false);
  protected readonly result = signal<Result | null>(null);

  /** Fetches this page's own HTML file and looks for each line's text in it. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.failed.set(false);
    this.result.set(null);
    this.progress.complete(this.slug());

    this.http
      .get(this.document.location.pathname, { responseType: 'text' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (html) => this.result.set(this.read(guess, html)),
        error: () => this.failed.set(true),
      });
  }

  /** Reads the file as text only: nothing in it runs. */
  private read(guess: number, html: string): Result {
    const file = new DOMParser().parseFromString(html, 'text/html');
    const lines = PARTS.map(({ id, text }) => {
      const says = file.querySelector(`[data-part="${id}"]`)?.textContent?.trim() ?? '';
      return { inFile: says === text, says };
    });
    return {
      guess,
      lines,
      count: lines.filter((line) => line.inFile).length,
      kilobytes: (new Blob([html]).size / 1000).toFixed(1),
    };
  }

  protected readonly templateCode = `<span>{{ drink() }}</span>

<span>{{ later() }}</span>
<!-- later.set() is called in afterNextRender() -->

@defer (on idle) {
  Text of the plain block
} @placeholder {
  …
}

@defer (on idle; hydrate on idle) {
  Text of the hydrate block
} @placeholder {
  …
}`;

  protected readonly serverCode = `// app.config.ts
providers: [provideClientHydration()];

// app.routes.server.ts: make this page's HTML when the site is built.
export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Prerender },
];`;

  // The "Now build it" solution: the source of welcome.ts. build-it.spec.ts renders that file on
  // the server and in the browser, and checks that this is the same code.
  protected readonly welcomeCode = `@Component({
  selector: 'app-welcome',
  template: '<h1>{{ title() }}</h1> <p>{{ screen() }}</p>',
})
export class Welcome {
  protected readonly title = signal('Welcome to the shop');
  protected readonly screen = signal('');

  constructor() {
    // Never runs on the server, where there is no window.
    afterNextRender(() => this.screen.set(\`Your window is \${window.innerWidth} pixels wide\`));
  }
}`;
}
