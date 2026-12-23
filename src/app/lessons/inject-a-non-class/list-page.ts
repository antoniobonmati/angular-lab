import { Component } from '@angular/core';
import { ListInfo } from './list-config';
import { SidePanel } from './side-panel';

@Component({
  selector: 'app-list-page',
  imports: [ListInfo, SidePanel],
  template: `
    <app-list-info />
    <app-side-panel />
  `,
})
export class ListPage {}
