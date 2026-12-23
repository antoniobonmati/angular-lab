import { Component } from '@angular/core';

@Component({
  selector: 'app-book-list',
  template: `
    <h3>Reading list</h3>
    <ul>
      <li>Frankenstein</li>
      <li>Dracula</li>
      <li>Emma</li>
    </ul>
  `,
})
export class BookList {}
