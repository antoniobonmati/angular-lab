/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Gallery } from './gallery';
import { ShowImagesWithoutSlowingThePage } from './show-images-without-slowing-the-page';

describe('Show images without slowing the page: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ShowImagesWithoutSlowingThePage);
    fixture.componentRef.setInput('slug', 'show-images-without-slowing-the-page');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const text = readFileSync(
      'src/app/lessons/show-images-without-slowing-the-page/gallery.ts',
      'utf8',
    );
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('priority');
  });

  it('loads the top image at once and first, and the one below lazily, both with a size', async () => {
    const fixture = TestBed.createComponent(Gallery);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const attributes = [...host.querySelectorAll('img')].map((image) =>
      ['src', 'width', 'height', 'loading', 'fetchpriority'].map((name) =>
        image.getAttribute(name),
      ),
    );
    expect(attributes).toEqual([
      ['header.png', '800', '300', 'eager', 'high'],
      ['photo.png', '400', '300', 'lazy', 'auto'],
    ]);
  });
});
