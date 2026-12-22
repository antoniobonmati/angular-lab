import { Service, signal } from '@angular/core';

@Service()
export class VolumeStore {
  private readonly value = signal(5);
  readonly level = this.value.asReadonly();

  louder(): void {
    this.value.update((level) => Math.min(level + 1, 10));
  }

  quieter(): void {
    this.value.update((level) => Math.max(level - 1, 0));
  }
}
