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
import { Shelf } from './shelf';
import { Recipes } from './solution';

@Component({
  selector: 'app-one-layout-every-screen',
  imports: [BuildIt, CodeSample, Experiment, Recipes, Shelf],
  templateUrl: './one-layout-every-screen.html',
  styleUrls: ['../../lesson/lesson.css', './one-layout-every-screen.css'],
})
export class OneLayoutEveryScreen {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly flexible = signal(false);
  protected readonly narrow = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  protected setFlexible(flexible: boolean): void {
    this.flexible.set(flexible);
    this.narrow.set(false);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // Narrow the box, draw it, and ask the browser where it put the cards.
    this.narrow.set(true);
    this.view.detectChanges();
    const tops = [...this.stage().nativeElement.querySelectorAll('li')].map(
      (card) => card.getBoundingClientRect().top,
    );
    this.result.set({ guess, count: tops.filter((top) => top === tops[0]).length });
    this.progress.complete(this.slug());
  }

  protected readonly fixedCode = `ul {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}`;

  protected readonly flexibleCode = `ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
}`;

  protected readonly containerCode = `:host {
  display: block;
  container-type: inline-size;
}

@container (min-width: 30rem) {
  li {
    display: flex;
    gap: 1rem;
  }
}`;

  protected readonly mediaCode = `protected readonly wide = signal(false);

constructor() {
  const destroyRef = inject(DestroyRef);
  // Runs only in the browser: a server has no window to measure.
  afterNextRender(() => {
    const query = matchMedia('(min-width: 40rem)');
    const update = () => this.wide.set(query.matches);
    update();
    query.addEventListener('change', update);
    destroyRef.onDestroy(() => query.removeEventListener('change', update));
  });
}`;

  // The "Now build it" solution: the source of solution.ts, which also runs beside it.
  protected readonly solutionCode = `@Component({
  selector: 'app-recipes',
  template: \`
    <ul>
      @for (recipe of recipes; track recipe) {
        <li>{{ recipe }}</li>
      }
    </ul>
  \`,
  styles: \`
    :host {
      display: block;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      gap: 1rem;
      padding: 0;
      list-style: none;
    }

    li {
      padding: 1rem;
      border: 1px solid;
      border-radius: 0.5rem;
    }
  \`,
})
export class Recipes {
  protected readonly recipes = ['Pancakes', 'Tomato soup', 'Apple pie'];
}`;
}
