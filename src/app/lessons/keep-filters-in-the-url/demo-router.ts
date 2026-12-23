// A second, small Angular application inside the lesson's page, with its own real Router.
// Its history is kept in memory, so running it never leaves the page or changes the visitor's
// address. The Navigation lessons share it.
import { Location, PlatformLocation } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  EnvironmentProviders,
  inject,
  input,
  Provider,
  signal,
  viewChild,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationStart,
  provideRouter,
  Router,
  RouterOutlet,
  Routes,
  withComponentInputBinding,
} from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { MemoryHistory } from './memory-history';

@Component({
  selector: 'app-demo-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  styles: ':host { display: block; }',
})
class DemoRoot {}

@Component({
  selector: 'app-demo-router',
  template: `
    <div class="chrome">
      <button type="button" class="back" aria-label="Back, in the demo" (click)="back()">←</button>
      <p>
        Demo address <code>{{ address() }}</code>
      </p>
    </div>
    <div class="screen" tabindex="-1" #screen></div>
  `,
  styleUrl: './demo-router.css',
})
export class DemoRouter {
  readonly routes = input.required<Routes>();
  readonly providers = input<(Provider | EnvironmentProviders)[]>([]);

  protected readonly address = signal('/');
  private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');
  private readonly document = inject(DOCUMENT);
  private app?: ApplicationRef;
  private destroyed = false;
  private opened!: () => void;
  /** Resolves when the demo's first page is open. */
  readonly ready = new Promise<void>((resolve) => (this.opened = resolve));

  constructor() {
    // Only in the browser: the prerendered page has an empty screen.
    afterNextRender(() => void this.start());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.app?.destroy();
    });
  }

  /** What the demo shows. */
  get element(): HTMLElement {
    return this.screen().nativeElement;
  }

  /** Clicks something in the demo, without waiting. */
  click(selector: string): void {
    this.element.querySelector<HTMLElement>(selector)!.click();
  }

  /** Clicks something in the demo and waits until the demo is quiet again. */
  press(selector: string): Promise<void> {
    this.click(selector);
    return this.settled();
  }

  settled(): Promise<void> {
    return this.whileHere(this.app!.whenStable());
  }

  /** Waits for the demo's work that is already queued, such as a guard being asked. */
  pause(): Promise<void> {
    return this.whileHere(new Promise((resolve) => setTimeout(resolve)));
  }

  /** Draws the demo now. */
  render(): void {
    this.app!.tick();
  }

  /** Resolves when the next navigation ends or is cancelled. */
  navigation(): Promise<void> {
    const events = this.app!.injector.get(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd || event instanceof NavigationCancel),
    );
    return this.whileHere(firstValueFrom(events));
  }

  /** The browser's Back button, for the demo's history. */
  back(): Promise<void> {
    const done = this.navigation();
    this.app!.injector.get(Location).back();
    return done;
  }

  /** Never settles once the demo is gone, so an interrupted run simply stops. */
  private whileHere(work: Promise<unknown>): Promise<void> {
    return new Promise((resolve) => void work.then(() => this.destroyed || resolve()));
  }

  private async start(): Promise<void> {
    const app = await createApplication({
      providers: [
        provideRouter(this.routes(), withComponentInputBinding()),
        { provide: PlatformLocation, useClass: MemoryHistory },
        ...this.providers(),
      ],
    });
    if (this.destroyed) {
      app.destroy();
      return;
    }
    this.app = app;
    const router = app.injector.get(Router);
    let hadFocus = false;
    router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        hadFocus = this.element.contains(this.document.activeElement);
      } else if (event instanceof NavigationEnd) {
        this.address.set(router.url);
        // The new page may have removed what the keyboard was on.
        if (hadFocus && !this.element.contains(this.document.activeElement)) this.element.focus();
      }
    });
    app.bootstrap(DemoRoot, this.element.appendChild(this.document.createElement('app-demo-root')));
    await app.whenStable();
    this.opened();
  }
}
