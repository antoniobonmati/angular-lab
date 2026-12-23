import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What priority changes</h3>
        <p>
          The image gets <code>loading="eager"</code>, <code>fetchpriority="high"</code> and
          <code>decoding="sync"</code>, and a server-rendered page also gets a preload link in its
          head. Use it for the largest image of the first screen. If everything has priority,
          nothing has.
        </p>
      </section>

      <section>
        <h3>Width and height are required</h3>
        <p>
          They are the file’s proportions, and they let the browser keep the room before the image
          arrives, so the text under it does not jump. CSS still decides the size on screen. For an
          image that fills its box, use <code>fill</code> instead, in a positioned parent.
        </p>
      </section>

      <section>
        <h3>It does not shrink your files</h3>
        <p>
          On its own it asks for the address you gave. With an image loader (your server or an image
          service) it also writes a <code>srcset</code>, so a small screen downloads a small file.
        </p>
        <app-code-sample [code]="loaderCode" mark="IMAGE_LOADER" />
      </section>

      <section>
        <h3>Read the console in development</h3>
        <p>
          It warns when the largest image on screen has no <code>priority</code>, when a file is far
          larger than it is shown, and when the shape on screen is not the file’s. A missing width
          or height is an error.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly loaderCode = `providers: [
  {
    provide: IMAGE_LOADER,
    useValue: ({ src, width }: ImageLoaderConfig) =>
      width ? \`/images/\${src}?width=\${width}\` : \`/images/\${src}\`,
  },
]`;
}
