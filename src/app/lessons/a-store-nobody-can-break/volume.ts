import { Component, inject } from '@angular/core';
import { VolumeStore } from './volume-store';

@Component({
  selector: 'app-volume',
  template: `
    <p>
      Volume: <output>{{ store.level() }}</output>
    </p>
    <button type="button" (click)="store.quieter()">Quieter</button>
    <button type="button" (click)="store.louder()">Louder</button>
  `,
})
export class Volume {
  readonly store = inject(VolumeStore);
}
