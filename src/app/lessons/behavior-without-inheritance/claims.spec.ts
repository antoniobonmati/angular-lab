// What the lesson says about host directives, checked against the installed version.
import {
  Component,
  Directive,
  inject,
  input,
  reflectComponentType,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

const order: string[] = [];

@Directive({
  selector: '[appBase]',
  host: { '[attr.title]': '"from the behavior"', '[attr.lang]': '"en"' },
})
class Base {
  readonly label = input('');
  readonly secret = input('');
  constructor() {
    order.push('behavior');
  }
}

@Component({
  selector: 'app-host',
  hostDirectives: [{ directive: Base, inputs: ['label: caption'] }],
  host: { '[attr.title]': '"from the component"' },
  template: '',
})
class Host {
  readonly base = inject(Base);
  constructor() {
    order.push('component');
  }
}

@Component({ imports: [Host], template: '<app-host />' })
class Bare {
  readonly host = viewChild.required(Host);
}

@Component({ imports: [Host], template: '<app-host caption="Save" />' })
class Captioned {
  readonly host = viewChild.required(Host);
}

@Component({ imports: [Host, Base], template: '<app-host appBase secret="s" label="l" />' })
class Doubled {
  readonly host = viewChild.required(Host);
  readonly base = viewChild.required(Base);
}

async function mount<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  const element = fixture.nativeElement.querySelector('app-host') as HTMLElement;
  return { page: fixture.componentInstance, element };
}

describe('Add behavior without inheritance: in depth', () => {
  beforeEach(() => (order.length = 0));

  it('creates the behavior first, and lets the component win a clash', async () => {
    const { element } = await mount(Bare);

    expect(order).toEqual(['behavior', 'component']);
    expect(element.getAttribute('title')).toBe('from the component');
    expect(element.getAttribute('lang')).toBe('en');
  });

  it('exposes only the listed inputs, under the listed names', async () => {
    const { page } = await mount(Captioned);

    expect(page.host().base.label()).toBe('Save');
    expect(reflectComponentType(Host)?.inputs).toEqual([]);
    const fixture = TestBed.createComponent(Host);
    const error = vi.spyOn(console, 'error').mockImplementation(() => void 0);
    fixture.componentRef.setInput('secret', 'x');
    expect(String(error.mock.calls[0]?.[0])).toContain('NG0303');
    error.mockRestore();
    fixture.componentRef.setInput('caption', 'ok');
    await fixture.whenStable();
    expect(fixture.componentInstance.base.label()).toBe('ok');
  });

  it('uses one object when the template matches it too, with all its inputs', async () => {
    const { page } = await mount(Doubled);

    expect(order).toEqual(['behavior', 'component']);
    expect(page.base()).toBe(page.host().base);
    expect([page.base().label(), page.base().secret()]).toEqual(['l', 's']);
  });
});
