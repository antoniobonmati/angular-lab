import { Component, computed, input } from '@angular/core';
import { Topic } from '../curriculum';

@Component({
  selector: 'app-topic-leaf',
  host: { '[class.soon]': 'soon()' },
  template: `
    <strong>{{ topic().title }}</strong>
    <span>{{ topic().question }}</span>
    @if (soon()) {
      <em>Coming soon</em>
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 17px 20px;
      border-radius: 14px;
      background: var(--paper);
    }

    strong,
    span,
    em {
      display: block;
    }

    strong {
      font-size: 1.16rem;
      line-height: 1.3;
    }

    span {
      color: var(--soft);
    }

    em {
      margin-top: 6px;
      color: var(--soft);
      font-size: 0.85rem;
      font-style: normal;
      font-weight: 600;
    }
  `,
})
export class TopicLeaf {
  readonly topic = input.required<Topic>();

  protected readonly soon = computed(
    () => !this.topic().lessons.some((lesson) => lesson.available),
  );
}
