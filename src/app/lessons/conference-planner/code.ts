// The files each step writes, as the page shows them. They are those of solution/step-<n>/,
// which build-it.spec.ts compiles, runs and compares with these.
export interface SolutionFile {
  /** Where it goes in the visitor's project. */
  readonly path: string;
  readonly code: string;
  /** The piece of the code to mark. */
  readonly mark?: string;
  /** The code is only what changes in the file. */
  readonly part?: boolean;
}

export const SOLUTIONS: readonly (readonly SolutionFile[])[] = [
  [
    {
      path: 'src/app/talk.ts',
      code: `export interface Talk {
  id: number;
  day: number;
  start: string;
  minutes: number;
  title: string;
  speakers: { name: string }[];
}

/** For a talk at 09:00 that lasts 45 minutes: "09:00 to 09:45". */
export function timeSlot({ start, minutes }: Talk): string {
  const [hour, minute] = start.split(':').map(Number);
  const end = hour * 60 + minute + minutes;
  const two = (part: number) => String(part).padStart(2, '0');
  return \`\${start} to \${two(Math.floor(end / 60))}:\${two(end % 60)}\`;
}`,
      mark: 'export function timeSlot',
    },
    {
      path: 'src/app/practice-server.ts',
      code: `// Stands in for your server, in the browser's memory. It answers, it waits and it can fail: the
// talks of day 2 fail the first time you ask. Nothing is kept when the page is loaded again.
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { mergeMap, of, throwError, timer } from 'rxjs';
import { Talk } from './talk';

const talk = (
  id: number,
  day: number,
  start: string,
  minutes: number,
  title: string,
  ...names: string[]
): Talk => ({ id, day, start, minutes, title, speakers: names.map((name) => ({ name })) });

@Service()
class PracticeData {
  dayTwoHasFailed = false;
  readonly talks = [
    talk(1, 1, '09:00', 45, 'Signals in a large app', 'Mira Okafor'),
    talk(2, 1, '10:00', 30, 'Forms people can finish', 'Jonas Berg', 'Lea Sato'),
    talk(3, 1, '11:00', 60, 'What a router remembers', 'Priya Raman'),
    talk(4, 2, '09:00', 45, 'Testing the parts that move', 'Tomas Lind'),
    talk(5, 2, '10:00', 30, 'Pages that wake up', 'Ines Duarte'),
    talk(6, 2, '11:00', 45, 'Colour that works for everyone', 'Kofi Mensah', 'Aya Hoshino'),
  ];
}

export const practiceServer: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/talks')) return next(request);
  const data = inject(PracticeData);
  return timer(500).pipe(
    // The work happens after the wait, so a cancelled request changes nothing.
    mergeMap(() => {
      const answer = reply(data, request);
      return typeof answer === 'number'
        ? throwError(() => new HttpErrorResponse({ status: answer, url: request.url }))
        : of(new HttpResponse({ body: structuredClone(answer) }));
    }),
  );
};

/** What to send back, or the status of a failure. */
function reply(data: PracticeData, { method, urlWithParams, body }: HttpRequest<unknown>) {
  const { pathname, searchParams } = new URL(urlWithParams, 'http://practice');
  const id = Number(pathname.split('/')[3]);
  if (id) {
    // GET or PUT /api/talks/1
    const found = data.talks.find((talk) => talk.id === id);
    if (found && method === 'PUT') Object.assign(found, structuredClone(body));
    return found ?? 404;
  }
  // GET /api/talks, ?day=1 or ?title=text
  const day = searchParams.get('day');
  const title = searchParams.get('title')?.toLowerCase();
  if (day === '2' && !data.dayTwoHasFailed) {
    data.dayTwoHasFailed = true;
    return 500;
  }
  return data.talks.filter(
    (talk) =>
      (!day || talk.day === Number(day)) &&
      (title === undefined || talk.title.toLowerCase() === title),
  );
}`,
      mark: 'export const practiceServer',
    },
    {
      path: 'src/app/app.config.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { practiceServer } from './practice-server';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([practiceServer])),
  ],
};`,
      mark: 'withInterceptors([practiceServer])',
    },
    {
      path: 'src/app/day-page.ts',
      code: `import { httpResource } from '@angular/common/http';
import { Component, input, numberAttribute } from '@angular/core';
import { Talk, timeSlot } from './talk';

@Component({
  selector: 'app-day-page',
  template: \`
    <h4>Day {{ day() }}</h4>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <button type="button" (click)="talks.reload()">Load again</button>
    <ul>
      @for (talk of talks.hasValue() ? talks.value() : []; track talk.id) {
        <li>
          <h5>{{ talk.title }}</h5>
          <p>{{ timeSlot(talk) }}</p>
        </li>
      }
    </ul>
  \`,
  styles: 'button { font: inherit; min-height: 44px; } li { margin-block: 16px; }',
})
export class DayPage {
  readonly day = input.required({ transform: numberAttribute });
  // A new day makes a new request, and cancels the one before.
  protected readonly talks = httpResource<Talk[]>(() => \`/api/talks?day=\${this.day()}\`);
  protected readonly timeSlot = timeSlot;
}`,
      mark: 'httpResource<Talk[]>',
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component, signal } from '@angular/core';
import { DayPage } from './day-page';

@Component({
  selector: 'app-root',
  imports: [DayPage],
  template: \`
    <h3>Conference planner</h3>
    <button type="button" (click)="day.set(1)">Day 1</button>
    <button type="button" (click)="day.set(2)">Day 2</button>
    <app-day-page [day]="day()" />
  \`,
  styles: 'button { margin-right: 8px; font: inherit; min-height: 44px; }',
})
export class App {
  protected readonly day = signal(1);
}`,
      mark: '<app-day-page [day]="day()" />',
    },
  ],
  [
    {
      path: 'src/app/planner-store.ts',
      code: `import { computed, Service, signal } from '@angular/core';

/** The talks the visitor means to see. Nothing provides it unless you say where. */
@Service({ autoProvided: false })
export class PlannerStore {
  private readonly ids = signal<number[]>([]);
  readonly count = computed(() => this.ids().length);

  has(id: number) {
    return this.ids().includes(id);
  }

  toggle(id: number) {
    this.ids.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  clear() {
    this.ids.set([]);
  }
}`,
      mark: '@Service({ autoProvided: false })',
    },
    {
      path: 'src/app/talk-item.ts',
      code: `import { Component, computed, input } from '@angular/core';
import { Talk } from './talk';

/** One talk: its title and speakers, then whatever the parent puts inside. */
@Component({
  selector: 'app-talk',
  template: \`
    <h5>{{ talk().title }}</h5>
    <p>{{ speakers() }}</p>
    <ng-content />
  \`,
  styles: 'h5 { font-size: 1rem; }',
})
export class TalkItem {
  readonly talk = input.required<Talk>();
  protected readonly speakers = computed(() =>
    this.talk()
      .speakers.map((speaker) => speaker.name)
      .join(', '),
  );
}`,
      mark: '<ng-content />',
    },
    {
      path: 'src/app/day-page.ts',
      code: `import { httpResource } from '@angular/common/http';
import { Component, inject, input, numberAttribute } from '@angular/core';
import { PlannerStore } from './planner-store';
import { Talk, timeSlot } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-day-page',
  imports: [TalkItem],
  template: \`
    <h4>Day {{ day() }}</h4>
    <p class="count">In your plan: {{ store.count() }}</p>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <button type="button" (click)="talks.reload()">Load again</button>
    <ul>
      @for (talk of talks.hasValue() ? talks.value() : []; track talk.id) {
        <li>
          <app-talk [talk]="talk">
            <p>{{ timeSlot(talk) }}</p>
            <label>
              <input
                type="checkbox"
                [attr.aria-label]="'In my plan: ' + talk.title"
                [checked]="store.has(talk.id)"
                (change)="store.toggle(talk.id)"
              />
              In my plan
            </label>
          </app-talk>
        </li>
      }
    </ul>
  \`,
  styles: \`
    button {
      font: inherit;
      min-height: 44px;
    }

    li {
      margin-block: 16px;
    }

    label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
    }
  \`,
})
export class DayPage {
  readonly day = input.required({ transform: numberAttribute });
  protected readonly store = inject(PlannerStore);
  // A new day makes a new request, and cancels the one before.
  protected readonly talks = httpResource<Talk[]>(() => \`/api/talks?day=\${this.day()}\`);
  protected readonly timeSlot = timeSlot;
}`,
      mark: 'inject(PlannerStore)',
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component, signal } from '@angular/core';
import { DayPage } from './day-page';
import { PlannerStore } from './planner-store';

@Component({
  selector: 'app-root',
  imports: [DayPage],
  providers: [PlannerStore],
  template: \`
    <h3>Conference planner</h3>
    <button type="button" (click)="day.set(1)">Day 1</button>
    <button type="button" (click)="day.set(2)">Day 2</button>
    <app-day-page [day]="day()" />
  \`,
  styles: 'button { margin-right: 8px; font: inherit; min-height: 44px; }',
})
export class App {
  protected readonly day = signal(1);
}`,
      mark: 'providers: [PlannerStore],',
    },
  ],
  [
    {
      path: 'src/app/app.routes.ts',
      code: `import { Routes } from '@angular/router';
import { PlannerStore } from './planner-store';

export const routes: Routes = [
  {
    path: '',
    // One store for every page under here.
    providers: [PlannerStore],
    children: [
      { path: '', redirectTo: 'days/1', pathMatch: 'full' },
      { path: 'days/:day', loadComponent: () => import('./day-page').then((m) => m.DayPage) },
      { path: 'plan', loadComponent: () => import('./plan-page').then((m) => m.PlanPage) },
    ],
  },
];`,
      mark: 'providers: [PlannerStore],',
    },
    {
      path: 'src/app/app.config.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { practiceServer } from './practice-server';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([practiceServer])),
    provideRouter(routes, withComponentInputBinding()),
  ],
};`,
      mark: 'withComponentInputBinding()',
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: \`
    <h3>Conference planner</h3>
    <nav aria-label="Planner">
      <a routerLink="/days/1" routerLinkActive="current" ariaCurrentWhenActive="page">Day 1</a>
      <a routerLink="/days/2" routerLinkActive="current" ariaCurrentWhenActive="page">Day 2</a>
      <a routerLink="/plan" routerLinkActive="current" ariaCurrentWhenActive="page">My plan</a>
    </nav>
    <router-outlet />
  \`,
  styles: \`
    nav {
      display: flex;
      flex-wrap: wrap;
      column-gap: 20px;
    }

    a {
      display: inline-block;
      padding-block: 10px;
    }

    .current {
      font-weight: 700;
    }
  \`,
})
export class App {}`,
      mark: '<router-outlet />',
    },
    {
      path: 'src/app/plan-page.ts',
      code: `import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { PlannerStore } from './planner-store';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-plan-page',
  imports: [TalkItem],
  template: \`
    <h4>My plan</h4>
    <p role="status">
      @if (all.isLoading()) {
        Loading…
      } @else if (all.error()) {
        Could not load your plan.
      } @else if (talks().length === 0) {
        Your plan is empty.
      }
    </p>
    <ul>
      @for (talk of talks(); track talk.id) {
        <li>
          <app-talk [talk]="talk">
            <p>Day {{ talk.day }} at {{ talk.start }}</p>
          </app-talk>
        </li>
      }
    </ul>
  \`,
  styles: 'li { margin-block: 16px; }',
})
export class PlanPage {
  private readonly store = inject(PlannerStore);
  protected readonly all = httpResource<Talk[]>(() => '/api/talks');
  protected readonly talks = computed(() =>
    this.all.hasValue() ? this.all.value().filter((talk) => this.store.has(talk.id)) : [],
  );
}`,
      mark: 'inject(PlannerStore)',
    },
  ],
  [
    {
      path: 'src/app/organiser.ts',
      code: `import { inject, Service, signal } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';

@Service()
export class Organiser {
  // A switch stands in for signing in. A real app asks its server who you are.
  readonly signedIn = signal(false);
}

/** Sends everybody else away, before the organiser's code is even downloaded. */
export const organisersOnly: CanMatchFn = () =>
  inject(Organiser).signedIn() || inject(Router).parseUrl('/organisers-only');`,
      mark: 'CanMatchFn = () =>',
    },
    {
      path: 'src/app/app.routes.ts',
      code: `import { Routes } from '@angular/router';
import { organisersOnly } from './organiser';
import { PlannerStore } from './planner-store';

export const routes: Routes = [
  {
    path: '',
    // One store for every page under here.
    providers: [PlannerStore],
    children: [
      { path: '', redirectTo: 'days/1', pathMatch: 'full' },
      { path: 'days/:day', loadComponent: () => import('./day-page').then((m) => m.DayPage) },
      { path: 'plan', loadComponent: () => import('./plan-page').then((m) => m.PlanPage) },
    ],
  },
  {
    path: 'organiser',
    canMatch: [organisersOnly],
    loadChildren: () => import('./organiser.routes').then((m) => m.organiserRoutes),
  },
  {
    path: 'organisers-only',
    loadComponent: () => import('./closed-page').then((m) => m.ClosedPage),
  },
];`,
      mark: 'canMatch: [organisersOnly],',
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Organiser } from './organiser';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: \`
    <h3>Conference planner</h3>
    <nav aria-label="Planner">
      <a routerLink="/days/1" routerLinkActive="current" ariaCurrentWhenActive="page">Day 1</a>
      <a routerLink="/days/2" routerLinkActive="current" ariaCurrentWhenActive="page">Day 2</a>
      <a routerLink="/plan" routerLinkActive="current" ariaCurrentWhenActive="page">My plan</a>
      <a routerLink="/organiser" routerLinkActive="current" [ariaCurrentWhenActive]="true">
        Organiser area
      </a>
    </nav>
    <label>
      <input
        #box
        type="checkbox"
        [checked]="organiser.signedIn()"
        (change)="organiser.signedIn.set(box.checked)"
      />
      I am an organiser
    </label>
    <router-outlet />
  \`,
  styles: \`
    nav {
      display: flex;
      flex-wrap: wrap;
      column-gap: 20px;
    }

    a {
      display: inline-block;
      padding-block: 10px;
    }

    .current {
      font-weight: 700;
    }

    label {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
    }
  \`,
})
export class App {
  protected readonly organiser = inject(Organiser);
}`,
      mark: 'inject(Organiser)',
    },
    {
      path: 'src/app/organiser-page.ts',
      code: `import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-organiser-page',
  imports: [TalkItem],
  template: \`
    <h4>Organiser area</h4>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <ul>
      @for (talk of talks.hasValue() ? talks.value() : []; track talk.id) {
        <li><app-talk [talk]="talk" /></li>
      }
    </ul>
  \`,
  styles: 'li { margin-block: 16px; }',
})
export class OrganiserPage {
  protected readonly talks = httpResource<Talk[]>(() => '/api/talks');
}`,
    },
    {
      path: 'src/app/organiser.routes.ts',
      code: `import { Routes } from '@angular/router';
import { OrganiserPage } from './organiser-page';

export const organiserRoutes: Routes = [{ path: '', component: OrganiserPage }];`,
    },
    {
      path: 'src/app/closed-page.ts',
      code: `import { Component } from '@angular/core';

@Component({
  selector: 'app-closed-page',
  template: \`
    <h4>Organisers only</h4>
    <p>This area is for organisers. Tick “I am an organiser” and try again.</p>
  \`,
})
export class ClosedPage {}`,
    },
  ],
  [
    {
      path: 'src/app/talk-editor.ts',
      code: `import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { applyEach, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Talk } from './talk';

const NO_TALK: Talk = { id: 0, day: 1, start: '', minutes: 45, title: '', speakers: [] };

@Component({
  selector: 'app-talk-editor',
  imports: [FormField, FormRoot, RouterLink],
  template: \`
    <h4>Edit a talk</h4>
    <p role="status">
      @if (talk.isLoading()) {
        Loading…
      } @else if (talk.error()) {
        Could not load the talk.
      } @else {
        {{ saved() }}
      }
    </p>
    @if (talk.hasValue()) {
      <form [formRoot]="editor">
        <label for="title">Title</label>
        <input
          id="title"
          autocomplete="off"
          [formField]="editor.title"
          [attr.aria-invalid]="editor.title().touched() && editor.title().invalid()"
          aria-describedby="title-note"
        />
        <p id="title-note" class="note" role="status">{{ titleNote() }}</p>

        <fieldset>
          <legend>Speakers</legend>
          @for (speaker of editor.speakers; track speaker; let i = $index) {
            <label [for]="'speaker-' + i">Speaker {{ i + 1 }}</label>
            <input
              [id]="'speaker-' + i"
              autocomplete="off"
              [formField]="speaker.name"
              [attr.aria-invalid]="speaker.name().touched() && speaker.name().invalid()"
              [attr.aria-describedby]="
                speaker.name().touched() && speaker.name().invalid() ? 'speaker-error-' + i : null
              "
            />
            @if (speaker.name().touched() && speaker.name().invalid()) {
              <p [id]="'speaker-error-' + i">{{ speaker.name().errors()[0].message }}</p>
            }
            <button
              type="button"
              [attr.aria-label]="'Remove speaker ' + (i + 1)"
              (click)="remove(i, addButton)"
            >
              Remove
            </button>
          }
          <p role="status">{{ editor.speakers().errors()[0]?.message }}</p>
          <button #addButton type="button" (click)="add()">Add a speaker</button>
        </fieldset>

        <button type="submit">Save</button>
      </form>
    }
    <p><a routerLink="/organiser">All talks</a></p>
  \`,
  styles: \`
    label {
      display: block;
      margin-top: 8px;
    }

    input,
    button {
      max-width: 100%;
      min-height: 44px;
      font: inherit;
    }

    button {
      margin-block: 8px;
    }

    fieldset {
      min-width: 0;
      margin-block: 8px;
    }

    a {
      display: inline-block;
      padding-block: 10px;
    }
  \`,
})
export class TalkEditor {
  readonly id = input.required<string>();

  private readonly http = inject(HttpClient);
  protected readonly talk = httpResource<Talk>(() => \`/api/talks/\${this.id()}\`);
  // The form's own copy. It starts again when the talk arrives.
  private readonly model = linkedSignal(() => (this.talk.hasValue() ? this.talk.value() : NO_TALK));
  // What happened to the last save. The next change clears it.
  protected readonly saved = linkedSignal({ source: () => this.model(), computation: () => '' });

  protected readonly editor = form(
    this.model,
    (talk) => {
      required(talk.title, { message: 'Enter a title.' });
      minLength(talk.speakers, 1, { message: 'Add at least one speaker.' });
      applyEach(talk.speakers, (speaker) => {
        required(speaker.name, { message: 'Name every speaker.' });
      });
    },
    {
      submission: {
        action: async () => {
          try {
            await firstValueFrom(this.http.put(\`/api/talks/\${this.id()}\`, this.model()));
            this.saved.set('Saved.');
          } catch {
            this.saved.set('Could not save. Try again.');
          }
        },
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly titleNote = computed(() => {
    const title = this.editor.title();
    return title.touched() ? (title.errors()[0]?.message ?? '') : '';
  });

  protected add(): void {
    this.model.update((talk) => ({ ...talk, speakers: [...talk.speakers, { name: '' }] }));
  }

  protected remove(index: number, addButton: HTMLButtonElement): void {
    this.model.update((talk) => ({
      ...talk,
      speakers: talk.speakers.filter((_, i) => i !== index),
    }));
    // The button is gone with its line: put the keyboard on the next one.
    const next = this.editor.speakers[index];
    if (next) next.name().focusBoundControl();
    else addButton.focus();
  }
}`,
      mark: 'applyEach(talk.speakers',
    },
    {
      path: 'src/app/organiser.routes.ts',
      code: `import { Routes } from '@angular/router';
import { OrganiserPage } from './organiser-page';
import { TalkEditor } from './talk-editor';

export const organiserRoutes: Routes = [
  { path: '', component: OrganiserPage },
  { path: 'talks/:id', component: TalkEditor },
];`,
      mark: "path: 'talks/:id'",
    },
    {
      path: 'src/app/organiser-page.ts',
      code: `import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-organiser-page',
  imports: [RouterLink, TalkItem],
  template: \`
    <h4>Organiser area</h4>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <ul>
      @for (talk of talks.hasValue() ? talks.value() : []; track talk.id) {
        <li>
          <app-talk [talk]="talk">
            <a [routerLink]="['talks', talk.id]" [attr.aria-label]="'Edit: ' + talk.title">Edit</a>
          </app-talk>
        </li>
      }
    </ul>
  \`,
  styles: 'li { margin-block: 16px; } a { display: inline-block; padding-block: 10px; }',
})
export class OrganiserPage {
  protected readonly talks = httpResource<Talk[]>(() => '/api/talks');
}`,
      mark: '[routerLink]="[\'talks\', talk.id]"',
    },
  ],
  [
    {
      path: 'src/app/minutes-picker.ts',
      code: `import { Component, computed, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

/** How long a talk lasts, in steps of 15 minutes. A control of your own for [formField]. */
@Component({
  selector: 'app-minutes',
  template: \`
    <button
      type="button"
      aria-label="15 minutes less"
      [attr.aria-disabled]="atMin()"
      (click)="step(-15)"
    >
      −
    </button>
    <output>{{ value() }} minutes</output>
    <button
      type="button"
      aria-label="15 minutes more"
      [attr.aria-disabled]="atMax()"
      (click)="step(15)"
    >
      +
    </button>
  \`,
  styles: \`
    button {
      min-width: 44px;
      min-height: 44px;
      font: inherit;
    }

    [aria-disabled='true'] {
      opacity: 0.5;
    }

    output {
      display: inline-block;
      min-width: 8em;
      text-align: center;
    }
  \`,
})
export class MinutesPicker implements FormValueControl<number> {
  readonly value = model(0);
  // [formField] fills these two from the min() and max() rules.
  readonly min = input<number>();
  readonly max = input<number>();

  protected readonly atMin = computed(() => this.value() <= (this.min() ?? -Infinity));
  protected readonly atMax = computed(() => this.value() >= (this.max() ?? Infinity));

  protected step(by: number): void {
    // aria-disabled keeps the button focusable: stop here.
    if (by < 0 ? this.atMin() : this.atMax()) return;
    this.value.update((value) => value + by);
  }
}`,
      mark: 'implements FormValueControl<number>',
    },
    {
      path: 'src/app/talk-editor.ts',
      code: `import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import {
  applyEach,
  form,
  FormField,
  FormRoot,
  max,
  min,
  minLength,
  required,
  validateHttp,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MinutesPicker } from './minutes-picker';
  // …
  imports: [FormField, FormRoot, MinutesPicker, RouterLink],
        <!-- … -->
        <fieldset>
          <legend>Length</legend>
          <app-minutes [formField]="editor.minutes" />
        </fieldset>

        <button type="submit">Save</button>
  // …
  protected readonly editor = form(
    this.model,
    (talk) => {
      required(talk.title, { message: 'Enter a title.' });
      validateHttp<string, Talk[]>(talk.title, {
        request: ({ value }) => ({ url: '/api/talks', params: { title: value() } }),
        onSuccess: (sameTitle, { valueOf }) =>
          sameTitle.some((other) => other.id !== valueOf(talk.id))
            ? { kind: 'taken', message: 'Another talk has that title.' }
            : undefined,
        onError: () => ({ kind: 'unchecked', message: 'Could not check the title.' }),
      });
      min(talk.minutes, 15);
      max(talk.minutes, 90);
      minLength(talk.speakers, 1, { message: 'Add at least one speaker.' });
      applyEach(talk.speakers, (speaker) => {
        required(speaker.name, { message: 'Name every speaker.' });
      });
    },
    {
      submission: {
        // A title that is still being checked is not saved.
        ignoreValidators: 'none',
  // …
  protected readonly titleNote = computed(() => {
    const title = this.editor.title();
    if (title.pending()) return 'Checking the title…';
    return title.touched() ? (title.errors()[0]?.message ?? '') : '';
  });
  // …`,
      mark: 'validateHttp<string, Talk[]>',
      part: true,
    },
  ],
  [
    {
      path: 'src/app/confirm-dialog.ts',
      code: `import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: \`
    <dialog
      #dialog
      aria-labelledby="confirm-question"
      (close)="answered.emit(dialog.returnValue === 'yes')"
    >
      <p id="confirm-question">{{ question() }}</p>
      <form method="dialog">
        <button value="no">Keep them</button>
        <button value="yes">Remove all</button>
      </form>
    </dialog>
  \`,
  styles:
    'p { margin-bottom: 12px; } button { margin-right: 8px; font: inherit; min-height: 44px; }',
})
export class ConfirmDialog {
  readonly question = input.required<string>();
  /** True for “Remove all”. Escape closes without a button's value, which keeps them. */
  readonly answered = output<boolean>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}`,
      mark: 'showModal()',
    },
    {
      path: 'src/app/plan-page.ts',
      code: `import { httpResource } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  inputBinding,
  outputBinding,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { ConfirmDialog } from './confirm-dialog';
import { PlannerStore } from './planner-store';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-plan-page',
  imports: [TalkItem],
  template: \`
    <h4>My plan</h4>
    <p role="status">
      @if (all.isLoading()) {
        Loading…
      } @else if (all.error()) {
        Could not load your plan.
      } @else if (talks().length === 0) {
        Your plan is empty.
      }
    </p>
    <ul>
      @for (talk of talks(); track talk.id) {
        <li>
          <app-talk [talk]="talk">
            <p>Day {{ talk.day }} at {{ talk.start }}</p>
          </app-talk>
        </li>
      }
    </ul>
    <!-- Not the disabled attribute: the button must keep the focus when the dialog closes. -->
    <button type="button" [attr.aria-disabled]="store.count() === 0" (click)="clear()">
      Clear my plan
    </button>
    <ng-container #dialogs />
  \`,
  styles: \`
    li {
      margin-block: 16px;
    }

    button {
      font: inherit;
      min-height: 44px;
    }

    [aria-disabled='true'] {
      opacity: 0.5;
    }
  \`,
})
export class PlanPage {
  protected readonly store = inject(PlannerStore);
  protected readonly all = httpResource<Talk[]>(() => '/api/talks');
  protected readonly talks = computed(() =>
    this.all.hasValue() ? this.all.value().filter((talk) => this.store.has(talk.id)) : [],
  );

  private readonly dialogs = viewChild.required('dialogs', { read: ViewContainerRef });

  protected clear(): void {
    if (this.store.count() === 0) return;
    const dialog = this.dialogs().createComponent(ConfirmDialog, {
      bindings: [
        inputBinding('question', () => 'Remove every talk from your plan?'),
        outputBinding<boolean>('answered', (yes) => {
          dialog.destroy();
          if (yes) this.store.clear();
        }),
      ],
    });
  }
}`,
      mark: 'createComponent(ConfirmDialog',
    },
  ],
  [
    {
      path: 'src/app/talk.ts',
      code: `// …
export function timeSlot({ start, minutes }: Talk): string {
  console.count('timeSlot');
  const [hour, minute] = start.split(':').map(Number);
  const end = hour * 60 + minute + minutes;
  const two = (part: number) => String(part).padStart(2, '0');
  return \`\${start} to \${two(Math.floor(end / 60))}:\${two(end % 60)}\`;
}`,
      mark: "console.count('timeSlot');",
      part: true,
    },
    {
      path: 'src/app/day-page.ts',
      code: `// …
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
      <!-- … -->
      @for (row of rows(); track row.talk.id) {
        <li>
          <app-talk [talk]="row.talk">
            <p>{{ row.time }}</p>
                <!-- … -->
                [attr.aria-label]="'In my plan: ' + row.talk.title"
                [checked]="store.has(row.talk.id)"
                (change)="store.toggle(row.talk.id)"
  // …
  // Built when the talks arrive. The plan can change without writing any of it again.
  protected readonly rows = computed(() => {
    const talks = this.talks.hasValue() ? this.talks.value() : [];
    return talks.map((talk) => ({ talk, time: timeSlot(talk) }));
  });
  // …`,
      mark: 'protected readonly rows = computed(',
      part: true,
    },
  ],
  [
    {
      path: 'src/app/organiser-guard.spec.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Organiser } from './organiser';
import { practiceServer } from './practice-server';

describe('the organiser area', () => {
  async function visit(signedIn: boolean): Promise<string> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([practiceServer])),
      ],
    });
    TestBed.inject(Organiser).signedIn.set(signedIn);
    await RouterTestingHarness.create('/organiser');
    return TestBed.inject(Router).url;
  }

  it('sends a visitor away', async () => {
    expect(await visit(false)).toBe('/organisers-only');
  });

  it('lets an organiser in', async () => {
    expect(await visit(true)).toBe('/organiser');
  });
});`,
      mark: 'TestBed.inject(Organiser).signedIn.set(signedIn);',
    },
    {
      path: 'src/app/plan-page.spec.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { PlannerStore } from './planner-store';
import { practiceServer } from './practice-server';

describe('My plan', () => {
  it('lists what the store of its route holds', async () => {
    const store = new PlannerStore();
    store.toggle(2);
    // The route provides the store, so the test gives its own there. One given at the root
    // would never be asked: the route answers first.
    const [planner, ...others] = routes;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { ...planner, providers: [{ provide: PlannerStore, useValue: store }] },
          ...others,
        ]),
        provideHttpClient(withInterceptors([practiceServer])),
      ],
    });

    const harness = await RouterTestingHarness.create('/plan');
    await harness.fixture.whenStable();

    const titles = [...harness.routeNativeElement!.querySelectorAll('h5')];
    expect(titles.map((title) => title.textContent)).toEqual(['Forms people can finish']);
  });
});`,
      mark: '{ ...planner, providers: [{ provide: PlannerStore, useValue: store }] }',
    },
  ],
];
