import { Component, inject, Service } from '@angular/core';

@Service()
export class Names {
  current(): string {
    return 'Ada';
  }
}

@Component({
  selector: 'app-greeting',
  providers: [Names],
  template: '<p>Hello, {{ name }}</p>',
})
export class Greeting {
  protected readonly name = inject(Names).current();
}
