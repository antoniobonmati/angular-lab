import { Component, inject, InjectionToken } from '@angular/core';

export interface ListConfig {
  readonly url: string;
  readonly pageSize: number;
}

export const LIST_CONFIG = new InjectionToken<ListConfig>('LIST_CONFIG', {
  factory: () => ({ url: '/api/books', pageSize: 20 }),
});

@Component({
  selector: 'app-list-info',
  template: '<p>{{ config.pageSize }} per page from {{ config.url }}</p>',
})
export class ListInfo {
  protected readonly config = inject(LIST_CONFIG);
}
