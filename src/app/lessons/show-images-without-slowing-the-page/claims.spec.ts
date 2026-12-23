// What the lesson says about NgOptimizedImage, checked against the installed version.
import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({
  imports: [NgOptimizedImage],
  template: '<img ngSrc="a.png" width="100" height="50" priority alt="a" />',
})
class Important {}

@Component({
  imports: [NgOptimizedImage],
  template: '<img ngSrc="a.png" width="100" height="50" alt="a" />',
})
class Plain {}

async function image(page: typeof Plain): Promise<HTMLImageElement> {
  const fixture = TestBed.createComponent(page);
  await fixture.whenStable();
  return fixture.nativeElement.querySelector('img');
}

describe('Show images without slowing the page: claims', () => {
  it('decodes a priority image with the rest of the page', async () => {
    expect((await image(Important)).getAttribute('decoding')).toBe('sync');
  });

  it('writes no srcset without a loader', async () => {
    const element = await image(Plain);

    expect(element.getAttribute('src')).toBe('a.png');
    expect(element.hasAttribute('srcset')).toBe(false);
  });

  it('writes a srcset with a loader', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: IMAGE_LOADER,
          useValue: ({ src, width }: ImageLoaderConfig) =>
            width ? `/images/${src}?width=${width}` : `/images/${src}`,
        },
      ],
    });

    const element = await image(Plain);

    expect(element.getAttribute('src')).toBe('/images/a.png');
    expect(element.getAttribute('srcset')).toBe(
      '/images/a.png?width=100 1x, /images/a.png?width=200 2x',
    );
  });

  it('refuses an image without a height', () => {
    @Component({
      imports: [NgOptimizedImage],
      template: '<img ngSrc="a.png" width="100" alt="a" />',
    })
    class NoHeight {}

    expect(() => TestBed.createComponent(NoHeight).detectChanges()).toThrowError(/height/);
  });
});
