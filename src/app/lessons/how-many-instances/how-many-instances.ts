import {
  Component,
  computed,
  DestroyRef,
  EnvironmentInjector,
  inject,
  input,
  inputBinding,
  signal,
  Type,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Edge, InjectorTree, Lookup } from '../../lesson/injector-tree';
import { Progress } from '../../progress';
import { CartStore } from './cart-store';
import { CartPanel, CartPanelWithOwnStore, DemoHeader } from './cart-users';
import { createDemoInjectors } from './demo-injectors';
import { DemoPlace } from './demo-place';
import { InDepth } from './in-depth';
import { ProviderSlot } from './provider-slot';

type User = 'header' | 'a' | 'b';

/** What one part of the page really received. */
interface Received {
  readonly instance: number;
  readonly from: 'root' | 'route' | 'own';
}

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly explanation: string;
  readonly users: Record<User, Received>;
}

// The provider line as the code samples show it, and what stands there without one.
const PROVIDERS = 'providers: [CartStore],';
const NO_PROVIDERS = '// no providers here';

@Component({
  selector: 'app-how-many-instances',
  imports: [BuildIt, CodeSample, DemoPlace, Experiment, InDepth, InjectorTree, ProviderSlot],
  templateUrl: './how-many-instances.html',
  styleUrls: ['../../lesson/lesson.css', './how-many-instances.css'],
})
export class HowManyInstances {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly appInjector = inject(EnvironmentInjector);
  private demo?: ReturnType<typeof createDemoInjectors>;

  // The empty places in the diagram where the demo components are created.
  private readonly headerPlace = viewChild.required('headerPlace', { read: DemoPlace });
  private readonly aPlace = viewChild.required('aPlace', { read: DemoPlace });
  private readonly bPlace = viewChild.required('bPlace', { read: DemoPlace });

  protected readonly onRoute = signal(true);
  protected readonly onPanel = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);

  // The tree itself: the header sits outside the route, the panels inside it.
  protected readonly edges: readonly Edge[] = [
    { from: 'header', to: 'root' },
    { from: 'route', to: 'root' },
    { from: 'a', to: 'route' },
    { from: 'b', to: 'route' },
  ];

  protected readonly lookups = computed(() => {
    const users = this.result()?.users;
    return users
      ? (['header', 'a', 'b'] as const).flatMap((user) => lookupPath(user, users[user]))
      : [];
  });

  /** The store each shared provider created, if anything asked it. */
  protected readonly created = computed(() => {
    const users = Object.values(this.result()?.users ?? {});
    return {
      root: users.find((user) => user.from === 'root')?.instance,
      route: users.find((user) => user.from === 'route')?.instance,
    };
  });

  protected readonly providersLine = PROVIDERS;

  protected readonly storeCode = `@Service()
export class CartStore {
  readonly count = signal(0);

  add(): void {
    this.count.update((n) => n + 1);
  }
}`;

  protected readonly routeCode = computed(
    () => `export const routes: Routes = [
  {
    path: 'shop',
    component: Shop,
    ${this.onRoute() ? PROVIDERS : NO_PROVIDERS}
  },
];`,
  );

  protected readonly panelCode = computed(
    () => `@Component({
  selector: 'app-cart-panel',
  ${this.onPanel() ? PROVIDERS : NO_PROVIDERS}
  templateUrl: './cart-panel.html',
})
export class CartPanel {
  readonly cart = inject(CartStore);
}`,
  );

  // The "Now build it" solution: the source of notes-store.ts and notes.ts. build-it.spec.ts
  // runs those files and checks that this is the same code.
  protected readonly notesStoreCode = `@Service()
export class NotesStore {
  readonly notes = signal(['Water the plants']);

  add(): void {
    this.notes.update((notes) => [...notes, \`Note \${notes.length + 1}\`]);
  }
}`;

  protected readonly notesComponentCode = `@Component({
  selector: 'app-notes',
  providers: [NotesStore],
  template: \`
    <ul>
      @for (note of store.notes(); track note) {
        <li>{{ note }}</li>
      }
    </ul>
    <button type="button" (click)="store.add()">Add note</button>
  \`,
})
export class Notes {
  readonly store = inject(NotesStore);
}`;

  protected readonly notesMark = 'providers: [NotesStore],';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo?.destroy());
  }

  protected setProviders(onRoute: boolean, onPanel: boolean): void {
    this.onRoute.set(onRoute);
    this.onPanel.set(onPanel);
    this.guess.set(null);
    this.clear();
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.clear();
    const demo = createDemoInjectors(this.appInjector, this.onRoute());
    this.demo = demo;

    // Creates a real component under one of the demo's injectors, then asks what it got.
    const create = (
      place: ViewContainerRef,
      component: Type<{ cart: CartStore }>,
      environmentInjector: EnvironmentInjector,
      name: string,
    ): Received => {
      const { cart } = place.createComponent(component, {
        environmentInjector,
        bindings: [inputBinding('name', () => name)],
      }).instance;
      const from =
        cart.madeBy === demo.root ? 'root' : cart.madeBy === demo.route ? 'route' : 'own';
      return { instance: cart.instance, from };
    };
    const panel = this.onPanel() ? CartPanelWithOwnStore : CartPanel;
    const users = {
      header: create(this.headerPlace().container, DemoHeader, demo.root, 'Header'),
      a: create(this.aPlace().container, panel, demo.route, 'CartPanel A'),
      b: create(this.bPlace().container, panel, demo.route, 'CartPanel B'),
    };

    this.result.set({
      guess,
      users,
      count: new Set(Object.values(users).map((user) => user.instance)).size,
      explanation: explain(this.onRoute(), this.onPanel()),
    });
    this.progress.complete(this.slug());
  }

  private clear(): void {
    for (const place of [this.headerPlace(), this.aPlace(), this.bPlace()]) place.container.clear();
    this.demo?.destroy();
    this.demo = undefined;
    this.result.set(null);
  }
}

/** The boxes a lookup passes, from the component up to the provider that answered. */
function lookupPath(user: User, { instance, from }: Received): Lookup[] {
  const up = user === 'header' ? ['header', 'root'] : [user, 'route', 'root'];
  const end = up.indexOf(from === 'own' ? user : from);
  return up.slice(0, end).map((box, i) => ({ from: box, to: up[i + 1]!, instance }));
}

function explain(onRoute: boolean, onPanel: boolean): string {
  if (onRoute && onPanel)
    return 'Each panel finds its own provider first, so nothing ever asks the route for a CartStore. Angular creates an instance only when something asks for it.';
  if (onPanel)
    return 'Each CartPanel brings its own provider, so each panel gets a private store. The header has none, so it reaches root.';
  if (onRoute)
    return 'Both panels stop at the provider on the /shop route and share that store. The header sits outside the route, so it still reaches root.';
  return 'Only root provides CartStore, so every inject() call walks up to root and gets the same object.';
}
