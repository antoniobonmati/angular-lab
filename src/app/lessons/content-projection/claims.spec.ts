// What the lesson says about projected content, checked against the installed version.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

let created = 0;

@Component({ selector: 'app-probe', template: 'probe' })
class Probe {
  constructor() {
    created++;
  }
}

@Component({
  selector: 'app-slots',
  template:
    '<header><ng-content select="[title]">No title</ng-content></header>' +
    '<main><ng-content /></main>',
})
class Slots {}

@Component({ selector: 'app-only-title', template: '<ng-content select="[title]" />' })
class OnlyTitle {}

@Component({
  selector: 'app-twice',
  template: '<div class="first"><ng-content /></div><div class="second"><ng-content /></div>',
})
class Twice {}

async function mount<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const text = (selector: string) => host.querySelector(selector)?.textContent?.trim();
  return { fixture, host, text };
}

describe('Let the parent fill the gaps: in depth', () => {
  beforeEach(() => (created = 0));

  it('binds projected content to the page that wrote it', async () => {
    @Component({ imports: [Slots], template: '<app-slots>{{ name() }}</app-slots>' })
    class Page {
      readonly name = signal('Ana');
    }
    const page = await mount(Page);

    expect(page.text('main')).toBe('Ana');
    page.fixture.componentInstance.name.set('Leo');
    await page.fixture.whenStable();
    expect(page.text('main')).toBe('Leo');
  });

  it('creates what no slot takes, and does not show it', async () => {
    @Component({
      imports: [OnlyTitle, Probe],
      template: '<app-only-title><app-probe /></app-only-title>',
    })
    class Page {}
    const page = await mount(Page);

    expect(created).toBe(1);
    expect(page.host.textContent).toBe('');
  });

  it('shows the fallback when nothing is projected into a slot', async () => {
    @Component({ imports: [Slots], template: '<app-slots><p>body</p></app-slots>' })
    class Page {}

    expect((await mount(Page)).text('header')).toBe('No title');
  });

  it('keeps the fallback hidden behind a block that drew nothing', async () => {
    @Component({
      imports: [Slots],
      template: '<app-slots>@if (no()) {<b title>Title</b>}</app-slots>',
    })
    class Page {
      readonly no = signal(false);
    }

    expect((await mount(Page)).text('header')).toBe('');
  });

  it('projects the content once, into the last of two plain slots', async () => {
    @Component({ imports: [Twice, Probe], template: '<app-twice><app-probe /></app-twice>' })
    class Page {}
    const page = await mount(Page);

    expect(created).toBe(1);
    expect(page.text('.first')).toBe('');
    expect(page.text('.second')).toBe('probe');
  });

  it('sends an element to another slot with ngProjectAs', async () => {
    @Component({
      imports: [Slots],
      template: '<app-slots><b ngProjectAs="[title]">Hello</b></app-slots>',
    })
    class Page {}
    const page = await mount(Page);

    expect(page.text('header')).toBe('Hello');
    expect(page.text('main')).toBe('');
  });
});
