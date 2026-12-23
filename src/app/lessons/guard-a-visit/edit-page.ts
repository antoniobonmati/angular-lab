import { Component, signal } from '@angular/core';
import { CanDeactivateFn, RouterLink, Routes } from '@angular/router';

@Component({
  selector: 'app-edit-page',
  imports: [RouterLink],
  template: `
    <input aria-label="Text" (input)="dirty.set(true)" />
    <button type="button" (click)="dirty.set(false)">Save</button>
    <a routerLink="/">Home</a>
  `,
})
export class EditPage {
  readonly dirty = signal(false);
}

export const unsavedChanges: CanDeactivateFn<EditPage> = (page) =>
  !page.dirty() || confirm('Leave without saving?');

@Component({ selector: 'app-start-page', template: '<h1>Home</h1>' })
export class StartPage {}

export const editRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'edit', component: EditPage, canDeactivate: [unsavedChanges] },
];
