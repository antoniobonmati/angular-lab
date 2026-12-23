// What the lesson says about queries, checked against the installed version.
import {
  Component,
  contentChild,
  contentChildren,
  ElementRef,
  signal,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Component({ selector: 'app-part', template: 'part' })
class Part {}

@Component({ selector: 'app-group', template: '<ng-content />' })
class Group {
  readonly near = contentChildren<ElementRef<HTMLElement>>('item');
  readonly all = contentChildren<ElementRef<HTMLElement>>('item', { descendants: true });
  readonly one = contentChild<ElementRef<HTMLElement>>('item');
}

describe('Reach into your own template: in depth', () => {
  it('has no result in the constructor, and a required query throws there', async () => {
    let early: unknown = 'unread';
    let thrown = '';

    @Component({ imports: [Part], template: '<app-part />' })
    class Early {
      readonly part = viewChild(Part);
      readonly needed = viewChild.required(Part);
      constructor() {
        early = this.part();
        // Read through a method: written here directly, the compiler refuses it (NG8118).
        try {
          this.read();
        } catch (error) {
          thrown = String(error);
        }
      }
      private read(): Part {
        return this.needed();
      }
    }

    const fixture = TestBed.createComponent(Early);
    await fixture.whenStable();

    expect(early).toBeUndefined();
    expect(thrown).toContain('NG0951');
    expect(fixture.componentInstance.needed()).toBeInstanceOf(Part);
  });

  it('gives what read asks for', async () => {
    @Component({
      imports: [Part],
      template: '<app-part #part /><p #text>text</p>',
    })
    class Reader {
      readonly part = viewChild<Part>('part');
      readonly element = viewChild('part', { read: ElementRef });
      readonly container = viewChild('part', { read: ViewContainerRef });
      readonly text = viewChild<ElementRef<HTMLElement>>('text');
    }

    const fixture = TestBed.createComponent(Reader);
    await fixture.whenStable();
    const page = fixture.componentInstance;

    expect(page.part()).toBeInstanceOf(Part);
    expect(page.element()).toBeInstanceOf(ElementRef);
    expect(page.container()).toBeInstanceOf(ViewContainerRef);
    expect(page.text()?.nativeElement.textContent).toBe('text');
  });

  it('finds only direct children with contentChildren, unless descendants is true', async () => {
    @Component({
      imports: [Group],
      template: '<app-group><div><b #item>deep</b></div><b #item>near</b></app-group>',
    })
    class Page {
      readonly group = viewChild.required(Group);
    }

    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    const group = fixture.componentInstance.group();

    expect(group.near().map((item) => item.nativeElement.textContent)).toEqual(['near']);
    expect(group.all().map((item) => item.nativeElement.textContent)).toEqual(['deep', 'near']);
    expect(group.one()?.nativeElement.textContent).toBe('deep');
  });

  it('does not change the page on the line that sets a signal', async () => {
    @Component({ template: '@if (open()) {<input #box />}' })
    class Box {
      readonly open = signal(false);
      readonly box = viewChild<ElementRef>('box');
    }

    const fixture = TestBed.createComponent(Box);
    await fixture.whenStable();
    const page = fixture.componentInstance;

    page.open.set(true);
    expect(page.box()).toBeUndefined();
    expect(fixture.nativeElement.querySelector('input')).toBeNull();

    await fixture.whenStable();
    expect(page.box()).toBeInstanceOf(ElementRef);
  });
});
