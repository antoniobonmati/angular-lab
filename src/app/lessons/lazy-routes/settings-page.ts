import { Component } from '@angular/core';

@Component({
  selector: 'app-settings-page',
  host: { 'data-page': '' },
  template: '<p><b>Settings</b>: another file, fetched only if needed.</p>',
})
export class SettingsPage {}
