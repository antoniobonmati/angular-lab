// What the lesson says about @defer, checked against the installed version.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { fakeViewport } from './viewport';

@Component({ selector: 'app-late', template: 'late' })
class Late {}

describe('Load it when it is seen: claims', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads when the browser is idle if no trigger is named', async () => {
    @Component({ imports: [Late], template: '@defer { <app-late /> } @placeholder { waiting }' })
    class Page {}
    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    await vi.waitFor(() => expect(host.textContent).toContain('late'));
  });

  it('gives the rootMargin of on viewport to the IntersectionObserver', async () => {
    const viewport = fakeViewport(() => false);
    vi.stubGlobal('IntersectionObserver', viewport.Observer);

    @Component({
      imports: [Late],
      template: `@defer (on viewport({ rootMargin: '200px' })) {
          <app-late />
        } @placeholder {
          <p>waiting</p>
        }`,
    })
    class Page {}
    await TestBed.createComponent(Page).whenStable();

    expect(viewport.margins).toEqual(['200px']);
  });
});
