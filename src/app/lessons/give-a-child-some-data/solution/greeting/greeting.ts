import { Component, input } from '@angular/core';

@Component({
  selector: 'app-greeting',
  templateUrl: './greeting.html',
})
export class Greeting {
  readonly name = input('you');
}
