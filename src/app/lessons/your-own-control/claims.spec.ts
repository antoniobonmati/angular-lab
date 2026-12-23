// What the lesson says about custom controls, checked against the installed version.
import { Component, ElementRef, inject, input, model, output, signal, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  disabled,
  form,
  FormCheckboxControl,
  FormField,
  FormValueControl,
  max,
  required,
  transformedValue,
  ValidationError,
} from '@angular/forms/signals';

@Component({ selector: 'app-bare', template: '<button type="button">4</button>' })
class Bare implements FormValueControl<number> {
  readonly value = model(0);
}

@Component({ selector: 'app-full', template: '<button type="button">4</button>' })
class Full implements FormValueControl<number> {
  readonly value = model(0);
  readonly disabled = input(false);
  readonly required = input(false);
  readonly max = input<number>();
  readonly errors = input<readonly ValidationError[]>([]);
  readonly touched = input(false);
  readonly touch = output<void>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  focus(): void {
    this.host.nativeElement.querySelector('button')?.focus();
  }
}

@Component({ selector: 'app-toggle', template: '' })
class Toggle implements FormCheckboxControl {
  readonly checked = model(false);
}

@Component({ selector: 'app-number-text', template: '' })
class NumberText implements FormValueControl<number> {
  readonly value = model(0);
  readonly text = transformedValue(this.value, {
    parse: (text: string) =>
      Number.isNaN(Number(text))
        ? { error: { kind: 'parse', message: 'Not a number' } }
        : { value: Number(text) },
    format: (value) => String(value),
  });
}

async function mount<T>(page: Type<T>) {
  const fixture = TestBed.createComponent(page);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const control = <C>() => fixture.debugElement.children[0].componentInstance as C;
  return { fixture, page: fixture.componentInstance, control };
}

describe('Build your own control: in depth', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('lets a control that declares only value write to a disabled field', async () => {
    @Component({ imports: [Bare, FormField], template: '<app-bare [formField]="tree.stars" />' })
    class Page {
      readonly model = signal({ stars: 2 });
      readonly tree = form(this.model, (path) => disabled(path.stars));
    }
    const { page, control } = await mount(Page);

    control<Bare>().value.set(4);

    expect(page.model().stars).toBe(4);
    expect(page.tree.stars().disabled()).toBe(true);
  });

  it('fills the inputs the control declares, and follows them', async () => {
    const off = signal(false);

    @Component({ imports: [Full, FormField], template: '<app-full [formField]="tree.stars" />' })
    class Page {
      readonly model = signal({ stars: 9 });
      readonly tree = form(this.model, (path) => {
        required(path.stars);
        max(path.stars, 5);
        disabled(path.stars, { when: () => off() });
      });
    }
    const { fixture, control } = await mount(Page);
    const full = control<Full>();

    expect([full.value(), full.required(), full.max(), full.disabled()]).toEqual([
      9,
      true,
      5,
      false,
    ]);
    expect(full.errors().map((error) => error.kind)).toEqual(['max']);

    off.set(true);
    await fixture.whenStable();
    expect(full.disabled()).toBe(true);
    expect(full.errors()).toEqual([]);
  });

  it('is touched only when the control says so', async () => {
    @Component({ imports: [Full, FormField], template: '<app-full [formField]="tree.stars" />' })
    class Page {
      readonly model = signal({ stars: 1 });
      readonly tree = form(this.model);
    }
    const { fixture, page, control } = await mount(Page);

    fixture.nativeElement.querySelector('button').dispatchEvent(new Event('blur'));
    expect(page.tree.stars().touched()).toBe(false);

    control<Full>().touch.emit();
    await fixture.whenStable();

    expect(page.tree.stars().touched()).toBe(true);
    expect(control<Full>().touched()).toBe(true);
  });

  it('calls focus() of the control, and without one has nothing to focus', async () => {
    @Component({
      imports: [Bare, Full, FormField],
      template: '<app-full [formField]="tree.a" /><app-bare [formField]="tree.b" />',
    })
    class Page {
      readonly model = signal({ a: 1, b: 1 });
      readonly tree = form(this.model);
    }
    const { fixture, page } = await mount(Page);

    page.tree.b().focusBoundControl();
    expect(document.activeElement).toBe(document.body);

    page.tree.a().focusBoundControl();
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('app-full button'));
  });

  it('matches by the names, with no interface written', async () => {
    @Component({ selector: 'app-nameless', template: '' })
    class Nameless {
      readonly value = model(0);
    }

    @Component({
      imports: [Nameless, FormField],
      template: '<app-nameless [formField]="tree.stars" />',
    })
    class Page {
      readonly model = signal({ stars: 3 });
      readonly tree = form(this.model);
    }
    const { control } = await mount(Page);

    expect(control<Nameless>().value()).toBe(3);
  });

  it('works without a form, through [(value)]', async () => {
    @Component({ imports: [Bare], template: '<app-bare [(value)]="stars" />' })
    class Page {
      readonly stars = signal(2);
    }
    const { fixture, page, control } = await mount(Page);

    control<Bare>().value.set(5);
    expect(page.stars()).toBe(5);

    page.stars.set(1);
    await fixture.whenStable();
    expect(control<Bare>().value()).toBe(1);
  });

  it('binds checked for a checkbox control', async () => {
    @Component({ imports: [Toggle, FormField], template: '<app-toggle [formField]="tree.on" />' })
    class Page {
      readonly model = signal({ on: true });
      readonly tree = form(this.model);
    }
    const { page, control } = await mount(Page);

    expect(control<Toggle>().checked()).toBe(true);
    control<Toggle>().checked.set(false);
    expect(page.model().on).toBe(false);
  });

  it('reports a parse error of transformedValue() to the field', async () => {
    @Component({
      imports: [NumberText, FormField],
      template: '<app-number-text [formField]="tree.age" />',
    })
    class Page {
      readonly model = signal({ age: 3 });
      readonly tree = form(this.model);
    }
    const { fixture, page, control } = await mount(Page);

    control<NumberText>().text.set('abc');
    await fixture.whenStable();

    expect(page.model().age).toBe(3);
    expect(page.tree.age().errors()[0].message).toBe('Not a number');
  });
});
