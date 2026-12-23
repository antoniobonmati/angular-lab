import { HttpClient, httpResource } from '@angular/common/http';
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
import { Talk } from './talk';

const NO_TALK: Talk = { id: 0, day: 1, start: '', minutes: 45, title: '', speakers: [] };

@Component({
  selector: 'app-talk-editor',
  imports: [FormField, FormRoot, MinutesPicker, RouterLink],
  template: `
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

        <fieldset>
          <legend>Length</legend>
          <app-minutes [formField]="editor.minutes" />
        </fieldset>

        <button type="submit">Save</button>
      </form>
    }
    <p><a routerLink="/organiser">All talks</a></p>
  `,
  styles: `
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
  `,
})
export class TalkEditor {
  readonly id = input.required<string>();

  private readonly http = inject(HttpClient);
  protected readonly talk = httpResource<Talk>(() => `/api/talks/${this.id()}`);
  // The form's own copy. It starts again when the talk arrives.
  private readonly model = linkedSignal(() => (this.talk.hasValue() ? this.talk.value() : NO_TALK));
  // What happened to the last save. The next change clears it.
  protected readonly saved = linkedSignal({ source: () => this.model(), computation: () => '' });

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
        action: async () => {
          try {
            await firstValueFrom(this.http.put(`/api/talks/${this.id()}`, this.model()));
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
    if (title.pending()) return 'Checking the title…';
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
}
