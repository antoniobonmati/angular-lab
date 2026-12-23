// What the lesson says about focus, checked against the installed version.
import { afterNextRender, Component, ElementRef, input, signal, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';

@Component({
  template: `
    @for (name of names(); track $index) {
      <button type="button" #item>{{ name }}</button>
    }
  `,
})
class ByIndex {
  readonly names = signal(['a', 'b', 'c']);
  readonly items = viewChildren<ElementRef<HTMLButtonElement>>('item');
}

@Component({ selector: 'app-named', template: '' })
class Named {
  // The test needs an input with the attribute's own name.
  // eslint-disable-next-line @angular-eslint/no-input-rename
  readonly label = input('', { alias: 'aria-label' });
}

async function mount<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  return fixture;
}

describe('Guide focus, announce changes: in depth', () => {
  it('needs an injector for afterNextRender outside an injection context', () => {
    expect(() => afterNextRender(() => void 0)).toThrow(/NG0203/);
  });

  it('keeps the focused row with track $index, which hides the mistake', async () => {
    const fixture = await mount(ByIndex);
    const page = fixture.componentInstance;

    page.names.set(['a', 'c']);
    const second = page.items()[1].nativeElement;
    second.focus();
    await fixture.whenStable();

    expect(document.activeElement).toBe(second);
    expect(second.textContent).toBe('c');
    fixture.nativeElement.remove();
  });

  it('writes the attribute for an ARIA binding, with or without attr.', async () => {
    @Component({
      template: '<b [aria-label]="name">x</b><i [attr.aria-label]="name">y</i>',
    })
    class Page {
      protected readonly name = 'Close';
    }
    const fixture = await mount(Page);
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('b')?.getAttribute('aria-label')).toBe('Close');
    expect(host.querySelector('i')?.getAttribute('aria-label')).toBe('Close');
    host.remove();
  });

  it('gives an ARIA binding to the input of that name, when the component has one', async () => {
    @Component({
      imports: [Named],
      template: '<app-named [aria-label]="name" />',
    })
    class Page {
      protected readonly name = 'Close';
    }
    const fixture = await mount(Page);
    const named = fixture.nativeElement.querySelector('app-named') as HTMLElement;

    expect(named.hasAttribute('aria-label')).toBe(false);
    fixture.nativeElement.remove();
  });

  it('leaves focus where it is when the router changes page', async () => {
    @Component({ template: 'next' })
    class Next {}
    @Component({
      imports: [RouterOutlet],
      template: '<button type="button">Menu</button><router-outlet />',
    })
    class Shell {}
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'next', component: Next }])],
    });
    const fixture = await mount(Shell);
    const menu: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    menu.focus();

    await TestBed.inject(Router).navigateByUrl('/next');
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('next');
    expect(document.activeElement).toBe(menu);
    fixture.nativeElement.remove();
  });
});
