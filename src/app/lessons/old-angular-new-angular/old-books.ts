// Written the way Angular code was written some years ago, on purpose: a visitor meets code
// like this. The lesson runs it as it is.
/* eslint-disable @angular-eslint/prefer-inject, @angular-eslint/prefer-standalone */
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injectable,
  Input,
  NgModule,
  OnInit,
  Output,
  signal,
} from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BookServer {
  load(done: (books: string[]) => void): void {
    setTimeout(() => done(['Emma', 'Dune', 'Ulysses']), 300);
  }
}

@Component({
  selector: 'app-old-books',
  standalone: false,
  template: `
    <!-- eslint-disable @angular-eslint/template/prefer-control-flow -->
    <p *ngIf="shop">{{ shop }}</p>
    <ul>
      <li class="book" *ngFor="let book of books">{{ book }}</li>
    </ul>
    <button type="button" class="btn" (click)="likes = likes + 1">Like ({{ likes }})</button>
  `,
})
export class OldBooks implements OnInit {
  @Input() shop = '';
  @Output() loaded = new EventEmitter<void>();
  books: string[] = [];
  likes = 0;

  constructor(private server: BookServer) {}

  ngOnInit(): void {
    this.server.load((books) => {
      this.books = books;
      this.loaded.emit();
    });
  }
}

// The same component with one thing changed: the books are a signal.
@Component({
  selector: 'app-old-books-signal',
  standalone: false,
  template: `
    <!-- eslint-disable @angular-eslint/template/prefer-control-flow -->
    <p *ngIf="shop">{{ shop }}</p>
    <ul>
      <li class="book" *ngFor="let book of books()">{{ book }}</li>
    </ul>
    <button type="button" class="btn" (click)="likes = likes + 1">Like ({{ likes }})</button>
  `,
})
export class OldBooksWithSignal implements OnInit {
  @Input() shop = '';
  @Output() loaded = new EventEmitter<void>();
  readonly books = signal<string[]>([]);
  likes = 0;

  constructor(private server: BookServer) {}

  ngOnInit(): void {
    this.server.load((books) => {
      this.books.set(books);
      this.loaded.emit();
    });
  }
}

@NgModule({
  declarations: [OldBooks, OldBooksWithSignal],
  imports: [CommonModule],
  exports: [OldBooks, OldBooksWithSignal],
})
export class OldBooksModule {}
