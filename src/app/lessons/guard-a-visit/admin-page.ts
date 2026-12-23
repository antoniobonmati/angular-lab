import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-page',
  host: { 'data-page': '' },
  template: '<p><b>Admin</b>: only for the signed in.</p>',
})
export class AdminPage {}
