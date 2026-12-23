import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-name-tag',
  template: '<p>{{ loud() }}</p>',
})
export class NameTag {
  readonly name = input.required<string>();
  readonly loud = computed(() => this.name().toUpperCase());
}
