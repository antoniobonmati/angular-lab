// What the lesson says about TestBed, checked against the installed version.
import { Component, inject, Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';

@Service()
class Name {
  readonly is: string = 'real';
}

const provideFake = { provide: Name, useValue: { is: 'fake' } };

@Component({ selector: 'app-child', providers: [Name], template: '{{ name.is }}' })
class Child {
  readonly name = inject(Name);
}

@Component({ imports: [Child], template: '<app-child />' })
class Page {}

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
class Shell {}

/** Page is known to the route only, unless the test names it. */
async function childSays(imports: (typeof Page)[] = []) {
  TestBed.configureTestingModule({
    imports,
    providers: [provideRouter([{ path: '', component: Page }])],
  });
  const app = TestBed.createComponent(Shell);
  await TestBed.inject(Router).navigateByUrl('/');
  await app.whenStable();
  return (app.nativeElement as HTMLElement).textContent;
}

const overrideChild = () => TestBed.overrideComponent(Child, { set: { providers: [provideFake] } });
const overrideName = () => TestBed.overrideProvider(Name, { useValue: { is: 'fake' } });
const compileAgain = () => TestBed.overrideComponent(Page, {});

// These run in this order: the first test makes Angular compile the page, once.
describe('Replace one provider at the right level: in depth', () => {
  it('creates the real child of a routed page', async () => {
    expect(await childSays()).toBe('real');
  });

  it('then ignores an override of that child, even with the page imported', async () => {
    overrideChild();

    expect(await childSays([Page])).toBe('real');
  });

  it('applies it when the page is imported and overridden with nothing', async () => {
    overrideChild();
    compileAgain();

    expect(await childSays([Page])).toBe('fake');
  });

  it('overrideProvider() needs the page in the imports', async () => {
    overrideName();
    compileAgain();

    expect(await childSays()).toBe('real');
  });

  it('overrideProvider() reaches it with the page imported', async () => {
    overrideName();
    compileAgain();

    expect(await childSays([Page])).toBe('fake');
  });

  it('has the root instance at TestBed.inject, not the one a component provides', () => {
    const fixture = TestBed.createComponent(Child);

    const own = fixture.debugElement.injector.get(Name);

    expect(own).toBe(fixture.componentInstance.name);
    expect(TestBed.inject(Name)).not.toBe(own);
  });

  it('refuses an override once something was injected', () => {
    TestBed.inject(Name);

    expect(() => TestBed.overrideProvider(Name, { useValue: {} })).toThrow(/instantiated/);
  });
});
