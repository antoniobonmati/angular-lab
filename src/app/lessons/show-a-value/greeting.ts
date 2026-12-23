import { Component } from '@angular/core';

@Component({
  selector: 'app-greeting',
  template: '<p>Hello, {{ name }}</p>',
})
export class Greeting {
  readonly name = '<b>Ada</b>';
}
