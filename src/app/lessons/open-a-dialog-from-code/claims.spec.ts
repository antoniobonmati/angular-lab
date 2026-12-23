// What the lesson says about creating components from code, against the installed version.
import {
  ApplicationRef,
  Component,
  createComponent,
  DestroyRef,
  EnvironmentInjector,
  inject,
  input,
  inputBinding,
  signal,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

let destroyed = 0;

@Component({ selector: 'app-note', template: '<i>fixed</i> <b>{{ title() }}</b>' })
class Note {
  readonly title = input('');
  constructor() {
    inject(DestroyRef).onDestroy(() => destroyed++);
  }
}

describe('Open a dialog from code: in depth', () => {
  beforeEach(() => (destroyed = 0));

  function create(title = signal('one')) {
    const ref = createComponent(Note, {
      environmentInjector: TestBed.inject(EnvironmentInjector),
      bindings: [inputBinding('title', title)],
    });
    const element: HTMLElement = ref.location.nativeElement;
    document.body.append(element);
    return { ref, element, title, app: TestBed.inject(ApplicationRef) };
  }

  const shown = (element: Element) =>
    [...element.querySelectorAll('i, b')].map((part) => part.textContent);

  it('runs no binding of a component the app was not told about', async () => {
    const { element, app, ref } = create();

    await app.whenStable();

    expect(shown(element)).toEqual(['fixed', '']);
    ref.destroy();
    element.remove();
  });

  it('keeps an attached component up to date, and lets go of it on destroy', async () => {
    const { element, app, ref, title } = create();
    const before = app.viewCount;

    app.attachView(ref.hostView);
    await app.whenStable();
    expect(shown(element)).toEqual(['fixed', 'one']);

    title.set('two');
    await app.whenStable();
    expect(shown(element)).toEqual(['fixed', 'two']);

    ref.destroy();
    expect(app.viewCount).toBe(before);
    expect(destroyed).toBe(1);
    element.remove();
  });

  it('leaves the element you appended in the page after destroy()', () => {
    const { element, ref } = create();

    ref.destroy();

    expect(element.isConnected).toBe(true);
    element.remove();
  });

  it('refuses setInput on a component made with bindings', () => {
    const { ref, element } = create();

    expect(() => ref.setInput('title', 'x')).toThrow(/NG0317/);
    ref.destroy();
    element.remove();
  });

  it('attaches and destroys for you with a ViewContainerRef', async () => {
    @Component({ template: '<ng-container #slot />' })
    class Owner {
      readonly slot = viewChild.required('slot', { read: ViewContainerRef });
    }
    const fixture = TestBed.createComponent(Owner);
    await fixture.whenStable();

    fixture.componentInstance.slot().createComponent(Note, {
      bindings: [inputBinding('title', () => 'one')],
    });
    await fixture.whenStable();
    expect(shown(fixture.nativeElement)).toEqual(['fixed', 'one']);

    fixture.destroy();
    expect(destroyed).toBe(1);
  });
});
