import { Component, inject } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';
import { DraftStore } from './draft-store';

@Component({
  selector: 'app-write-page',
  imports: [RouterLink],
  template: `
    <label for="title">Title</label>
    <input #field id="title" [value]="draft.title()" (input)="draft.title.set(field.value)" />
    <a routerLink="../preview">Preview</a>
  `,
})
export class WritePage {
  protected readonly draft = inject(DraftStore);
}

@Component({
  selector: 'app-preview-page',
  imports: [RouterLink],
  template: `
    <p>Title: {{ draft.title() }}</p>
    <a routerLink="../write">Back to writing</a>
  `,
})
export class PreviewPage {
  protected readonly draft = inject(DraftStore);
}

export const draftRoutes: Routes = [
  {
    path: 'draft',
    providers: [DraftStore],
    children: [
      { path: 'write', component: WritePage },
      { path: 'preview', component: PreviewPage },
    ],
  },
];
