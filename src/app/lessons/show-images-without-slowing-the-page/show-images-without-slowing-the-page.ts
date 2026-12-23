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
import { ShopPage } from './demo';
import { InDepth } from './in-depth';

/** What Angular wrote on one image element. */
interface Written {
  readonly name: string;
  readonly width: string;
  readonly height: string;
  readonly loading: string;
  readonly fetchpriority: string;
}

interface Result {
  readonly guess: number;
  readonly priority: boolean;
  readonly images: readonly Written[];
  readonly lazy: number;
}

@Component({
  selector: 'app-show-images-without-slowing-the-page',
  imports: [BuildIt, CodeSample, Experiment, InDepth, ShopPage],
  templateUrl: './show-images-without-slowing-the-page.html',
  styleUrls: ['../../lesson/lesson.css', './show-images-without-slowing-the-page.css'],
})
export class ShowImagesWithoutSlowingThePage {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly priority = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly shown = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected setPriority(priority: boolean): void {
    this.priority.set(priority);
    this.guess.set(null);
    this.shown.set(false);
    this.result.set(null);
  }

  /** Puts the page's images on the page and reads what Angular wrote on each element. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // New elements every time: priority cannot change on an image that already exists.
    this.shown.set(false);
    this.view.detectChanges();
    this.shown.set(true);
    this.view.detectChanges();

    const images = [...this.stage().nativeElement.querySelectorAll('img')].map((image) => ({
      name: image.getAttribute('src')!.split('/').pop()!,
      width: image.getAttribute('width')!,
      height: image.getAttribute('height')!,
      loading: image.getAttribute('loading')!,
      fetchpriority: image.getAttribute('fetchpriority')!,
    }));
    const lazy = images.filter((image) => image.loading === 'lazy').length;
    this.result.set({ guess, priority: this.priority(), images, lazy });
    this.progress.complete(this.slug());
  }

  protected readonly templateCode = `<img ngSrc="banner.png" width="600" height="200" alt="…" />

<img ngSrc="cover-1.png" width="120" height="160" alt="…" />`;

  protected readonly priorityCode = `<!-- The largest thing on the first screen. -->
<img ngSrc="banner.png" width="600" height="200" priority alt="…" />

<img ngSrc="cover-1.png" width="120" height="160" alt="…" />`;

  // The "Now build it" solution: the source of gallery.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly galleryCode = `@Component({
  selector: 'app-gallery',
  imports: [NgOptimizedImage],
  template: \`
    <img ngSrc="header.png" width="800" height="300" priority alt="The shop front" />
    <p class="text">Everything we sell, one below the other.</p>
    <img ngSrc="photo.png" width="400" height="300" alt="A shelf inside the shop" />
  \`,
  styles: 'img { display: block; max-width: 100%; height: auto; } .text { min-height: 120vh; }',
})
export class Gallery {}`;
}
