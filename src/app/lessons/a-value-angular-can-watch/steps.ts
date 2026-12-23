import { signal } from '@angular/core';

export function steps() {
  const score = signal(10); // starts at 10
  score.set(20); // put a new value in
  score.update((old) => old + 5); // make it from the old one
  return score(); // read it: 25
}
