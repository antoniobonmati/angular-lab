import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <p><b>Home</b></p>
    <label>Box in Home <input autocomplete="off" /></label>
  `,
  styleUrl: './demo-page.css',
})
export class Home {}
