import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { demoSetup } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-replace-one-provider',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './replace-one-provider.html',
  styleUrls: ['../../lesson/lesson.css', './replace-one-provider.css'],
})
export class ReplaceOneProvider {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly everywhere = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<{
    guess: number;
    count: number;
    everywhere: boolean;
  } | null>(null);

  protected setEverywhere(everywhere: boolean): void {
    this.demo.stop();
    this.everywhere.set(everywhere);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const everywhere = this.everywhere();
    this.running.set(true);
    this.result.set(null);
    this.progress.complete(this.slug());

    const stage = this.stage().nativeElement;
    const app = await this.demo.start(stage, demoSetup(everywhere));
    if (!app) return;
    await app.injector.get(Router).navigateByUrl('/');
    await app.whenStable();
    if (app.destroyed) return;
    const clocks = [...stage.querySelectorAll('[data-clock]')];
    const count = clocks.filter((clock) => clock.textContent!.includes('fake')).length;
    this.result.set({ guess, count, everywhere });
  }

  protected readonly appCode = `// The header: no provider above it
class HeaderClock {
  clock = inject(Clock);
}

@Component({ providers: [Clock], ... })
class CardClock {
  clock = inject(Clock);
}

const shopRoutes: Routes = [
  {
    path: '',
    providers: [Clock],
    component: ShopPage,
  },
];`;

  // shop.spec.ts as it is, and what it printed. replace-one-provider.spec.ts checks the first.
  protected readonly specCode = `import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { CardClock, Clock, Shell, ShopPage, shopRoutes } from './shop';

const fake: Clock = { says: 'the fake clock' };
const provideFake = { provide: Clock, useValue: fake };

/** Starts the app with a fake Clock at the root, and reads the three clocks. */
async function clocks(routes: Routes = shopRoutes): Promise<(string | null)[]> {
  // Only the routes know ShopPage, so the test names it, for its overrides to reach the card:
  // in imports for overrideProvider(), and here so that it is compiled again for each test.
  TestBed.overrideComponent(ShopPage, {});
  TestBed.configureTestingModule({
    imports: [ShopPage],
    providers: [provideRouter(routes), provideFake],
  });
  const app = TestBed.createComponent(Shell);
  await TestBed.inject(Router).navigateByUrl('/');
  await app.whenStable();
  const page: HTMLElement = app.nativeElement;
  return [...page.querySelectorAll('[data-clock]')].map((clock) => clock.textContent);
}

describe('where a fake Clock reaches', () => {
  it('from the root, only where no nearer provider answers', async () => {
    expect(await clocks()).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the real clock',
    ]);
  });

  it('with overrideComponent(), into the card that provides its own', async () => {
    TestBed.overrideComponent(CardClock, { set: { providers: [provideFake] } });

    expect(await clocks()).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the fake clock',
    ]);
  });

  it('with overrideProvider(), into components but not into a route', async () => {
    TestBed.overrideProvider(Clock, { useValue: fake });

    expect(await clocks()).toEqual([
      'Header: the fake clock',
      'Page: the real clock',
      'Card: the fake clock',
    ]);
  });

  it('with the fake in the route of the test, everywhere', async () => {
    TestBed.overrideComponent(CardClock, { set: { providers: [provideFake] } });
    const [shop] = shopRoutes;

    expect(
      await clocks([{ path: '', providers: [provideFake], component: shop.component }]),
    ).toEqual(['Header: the fake clock', 'Page: the fake clock', 'Card: the fake clock']);
  });
});`;

  protected readonly outputCode = `$ ng test --include="src/app/lessons/replace-one-provider/shop.spec.ts" --reporters=verbose

✓ angular-lab where a fake Clock reaches > from the root, only where no nearer provider answers 51ms
✓ angular-lab where a fake Clock reaches > with overrideComponent(), into the card that provides its own 10ms
✓ angular-lab where a fake Clock reaches > with overrideProvider(), into components but not into a route 18ms
✓ angular-lab where a fake Clock reaches > with the fake in the route of the test, everywhere 7ms
Test Files  1 passed (1)
     Tests  4 passed (4)`;

  // The "Now build it" solution: greeting.ts and greeting.spec.ts, which runs with the other
  // tests. build-it.spec.ts checks that this is the same code.
  protected readonly greetingCode = `@Service()
export class Names {
  current(): string {
    return 'Ada';
  }
}

@Component({
  selector: 'app-greeting',
  providers: [Names],
  template: '<p>Hello, {{ name }}</p>',
})
export class Greeting {
  protected readonly name = inject(Names).current();
}`;

  protected readonly greetingSpecCode = `describe('Greeting', () => {
  it('greets the name the test gives', async () => {
    const names: Names = { current: () => 'Test' };
    TestBed.overrideComponent(Greeting, {
      set: { providers: [{ provide: Names, useValue: names }] },
    });
    const fixture = TestBed.createComponent(Greeting);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toBe('Hello, Test');
  });
});`;
}
