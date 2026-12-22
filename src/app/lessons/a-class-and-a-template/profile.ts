import { Component } from '@angular/core';

@Component({
  selector: 'app-profile',
  template: `
    <p>Name: {{ name }}</p>
    <p>City: {{ city }}</p>
  `,
})
export class Profile {
  readonly name = 'Ada';
  readonly city = 'London';
  readonly food = 'Soup';
}
