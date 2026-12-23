import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-gallery',
  imports: [NgOptimizedImage],
  template: `
    <img ngSrc="header.png" width="800" height="300" priority alt="The shop front" />
    <p class="text">Everything we sell, one below the other.</p>
    <img ngSrc="photo.png" width="400" height="300" alt="A shelf inside the shop" />
  `,
  styles: 'img { display: block; max-width: 100%; height: auto; } .text { min-height: 120vh; }',
})
export class Gallery {}
