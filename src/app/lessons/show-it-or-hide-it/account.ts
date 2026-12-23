import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-account',
  template: `
    <p>Welcome to the shop.</p>
    <p [hidden]="!member()">Free delivery for you.</p>
    @if (member()) {
      <p>Your points: 120</p>
    }
    <button (click)="member.set(!member())" type="button" class="btn">Join or leave</button>
  `,
})
export class Account {
  readonly member = signal(false);
}
