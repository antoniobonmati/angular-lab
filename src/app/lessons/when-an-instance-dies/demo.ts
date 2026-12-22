// The stores of the demo and the two panels that inject them. Every goodbye is written down.
import {
  Component,
  DestroyRef,
  inject,
  Injectable,
  OnDestroy,
  Provider,
  Service,
} from '@angular/core';

/** What Angular called, in the order it called it. Each run of the demo has its own. */
@Service({ autoProvided: false })
export class LifeLog {
  readonly lines: string[] = [];
}

@Injectable()
export abstract class DemoStore implements OnDestroy {
  private readonly log = inject(LifeLog);
  private readonly name: string;

  protected constructor(name: string) {
    this.name = name;
    inject(DestroyRef).onDestroy(() => this.log.lines.push(`${name}: DestroyRef callback`));
  }

  ngOnDestroy(): void {
    this.log.lines.push(`${this.name}: ngOnDestroy`);
  }
}

@Service({ autoProvided: false })
export class DraftStore extends DemoStore {
  constructor() {
    super('DraftStore');
  }
}

@Service({ autoProvided: false })
export class HistoryStore extends DemoStore {
  constructor() {
    super('HistoryStore');
  }
}

@Service({ autoProvided: false })
export class ClockStore extends DemoStore {
  constructor() {
    super('ClockStore');
  }
}

export const STORE_PROVIDERS: Provider[] = [
  DraftStore,
  { provide: HistoryStore, useClass: HistoryStore },
  { provide: ClockStore, useFactory: () => new ClockStore() },
];

/** A panel that injects the three stores. Something above it has to provide them. */
@Component({ selector: 'app-editor-panel', template: '' })
export class EditorPanel {
  readonly draft = inject(DraftStore);
  readonly history = inject(HistoryStore);
  readonly clock = inject(ClockStore);
}

/** The same panel, providing the three stores itself. */
@Component({ selector: 'app-editor-panel-own', providers: STORE_PROVIDERS, template: '' })
export class EditorPanelWithStores extends EditorPanel {}
