import { Component, inject } from '@angular/core';
import { LIST_CONFIG, ListConfig, ListInfo } from './list-config';

@Component({
  selector: 'app-side-panel',
  imports: [ListInfo],
  providers: [
    {
      provide: LIST_CONFIG,
      useFactory: (): ListConfig => ({
        ...inject(LIST_CONFIG, { skipSelf: true }),
        pageSize: 5,
      }),
    },
  ],
  template: '<app-list-info />',
})
export class SidePanel {}
