import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterOutlet, Routes } from '@angular/router';
import { DemoApp } from './demo-app';

@Component({ template: '<button type="button" (click)="next()">Next</button>' })
class FirstPage {
  private readonly router = inject(Router);

  protected next(): void {
    void this.router.navigateByUrl('/second');
  }
}

@Component({ template: 'second page' })
class SecondPage {}

@Component({
  imports: [RouterLink, RouterOutlet],
  template: '<a routerLink="/second">Second</a><router-outlet />',
})
class Root {}

@Component({ template: '<div></div><input />' })
class Lesson {
  readonly demo = new DemoApp();
}

const ROUTES: Routes = [
  { path: 'first', component: FirstPage },
  { path: 'second', component: SecondPage },
];

function render(routes = ROUTES) {
  const fixture = TestBed.createComponent(Lesson);
  const demo = fixture.componentInstance.demo;
  const element: HTMLElement = fixture.nativeElement;
  const host = element.querySelector('div')!;
  const start = () =>
    demo.start(host, { root: Root, providers: [provideRouter(routes)], url: '/first' });
  return { fixture, demo, host, start, input: element.querySelector('input')! };
}

describe('A demo application', () => {
  it('has a router of its own: the page keeps its address and history', async () => {
    const address = location.href;
    const push = vi.spyOn(window.history, 'pushState');
    const replace = vi.spyOn(window.history, 'replaceState');
    const { host, start } = render();

    const app = (await start())!;
    await app.injector.get(Router).navigateByUrl('/second');
    await app.whenStable();

    expect(host.textContent).toContain('second page');
    expect(location.href).toBe(address);
    expect(push).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    // What a modified click opens: this page again, never an address that is missing.
    expect(host.querySelector('a')!.getAttribute('href')).toBe(`${location.pathname}#/second`);
  });

  it('keeps the focus in the demo when its page removes what had it', async () => {
    const { host, start } = render();
    const app = (await start())!;
    const button = host.querySelector('button')!;
    button.focus();

    button.click();
    await app.whenStable();

    expect(host.textContent).toContain('second page');
    expect(document.activeElement).toBe(host);
  });

  it('leaves the focus alone when it is outside the demo', async () => {
    const { start, input } = render();
    const app = (await start())!;
    input.focus();

    await app.injector.get(Router).navigateByUrl('/second');
    await app.whenStable();

    expect(document.activeElement).toBe(input);
  });

  it('keeps one demo when it is started again while starting', async () => {
    const { host, start } = render();

    const [first, second] = await Promise.all([start(), start()]);

    expect(first).toBeUndefined();
    expect(second!.destroyed).toBe(false);
    expect(host.childElementCount).toBe(1);
  });

  it('destroys its application when stopped, also while it is starting', async () => {
    const { demo, host, start } = render();
    const app = (await start())!;

    demo.stop();

    expect([app.destroyed, host.childElementCount]).toEqual([true, 0]);
    const starting = start();
    demo.stop();
    expect(await starting).toBeUndefined();
    expect(host.childElementCount).toBe(0);
  });

  it('answers with nothing when stopped before its first page is shown', async () => {
    let open!: (value: boolean) => void;
    const asked = vi.fn(() => new Promise<boolean>((resolve) => (open = resolve)));
    const { demo, host, start } = render([
      { path: 'first', component: FirstPage, canActivate: [asked] },
    ]);
    const starting = start();
    await vi.waitFor(() => expect(asked).toHaveBeenCalled());

    demo.stop();
    open(true);

    expect(await starting).toBeUndefined();
    expect(host.childElementCount).toBe(0);
  });

  it('destroys its application when the component that made it goes', async () => {
    const { fixture, start } = render();
    const app = (await start())!;

    fixture.destroy();

    expect(app.destroyed).toBe(true);
  });
});
