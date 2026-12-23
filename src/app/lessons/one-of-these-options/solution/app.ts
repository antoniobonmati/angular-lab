import { Component, signal } from '@angular/core';

type Size = 'small' | 'large';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly size = signal<Size>('small');
}
