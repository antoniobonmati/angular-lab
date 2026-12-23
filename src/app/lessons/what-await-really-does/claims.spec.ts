// What the lesson says about await, checked against the installed version.
import {
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  Injector,
  runInInjectionContext,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { record, saveNothing, saveTimer } from './demo';

const task = () => new Promise((resolve) => setTimeout(resolve));

describe('What does await really do?: claims', () => {
  it('records the order the lesson shows', async () => {
    expect(await record(saveNothing)).toEqual([
      'before',
      'save starts',
      'after',
      'after await',
      'then',
    ]);
    expect(await record(saveTimer)).toEqual([
      'before',
      'save starts',
      'after',
      'then',
      'after await',
    ]);
  });

  it('has no injection context after await', async () => {
    const injector = TestBed.inject(Injector);
    const work = runInInjectionContext(injector, async () => {
      inject(Injector);
      await null;
      const errors: string[] = [];
      for (const call of [() => inject(Injector), () => takeUntilDestroyed()]) {
        try {
          call();
        } catch (error) {
          errors.push((error as Error).message);
        }
      }
      return errors;
    });

    const errors = await work;

    expect(errors).toHaveLength(2);
    for (const error of errors) expect(error).toContain('NG0203');
  });

  it('does not track a signal read after await', async () => {
    const before = signal(0);
    const later = signal(0);
    let runs = 0;
    TestBed.runInInjectionContext(() =>
      effect(async () => {
        before();
        runs++;
        await null;
        later();
      }),
    );
    TestBed.tick();

    later.set(1);
    TestBed.tick();
    expect(runs).toBe(1);

    before.set(1);
    TestBed.tick();
    expect(runs).toBe(2);
    expect(computed(() => later())()).toBe(1);
  });

  it('renders a signal set after await, not a plain property', async () => {
    @Component({ template: '{{ plain }} {{ count() }}' })
    class Page {
      plain = 'old';
      readonly count = signal(0);

      async setPlain() {
        await task();
        this.plain = 'new';
      }
    }
    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;

    await fixture.componentInstance.setPlain();
    await fixture.whenStable();
    expect(page.textContent).toBe('old 0');

    await task();
    fixture.componentInstance.count.set(1);
    await fixture.whenStable();
    expect(page.textContent).toBe('new 1');
  });

  it('leaves a plain property unrendered when another component renders', async () => {
    @Component({ selector: 'app-child', template: '{{ plain }}' })
    class Child {
      plain = 'old';
      readonly view = inject(ChangeDetectorRef);
    }
    @Component({ imports: [Child], template: '<app-child /> {{ count() }}' })
    class Parent {
      readonly child = viewChild.required(Child);
      readonly count = signal(0);
    }
    const fixture = TestBed.createComponent(Parent);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const child = fixture.componentInstance.child();

    await task();
    child.plain = 'new';
    fixture.componentInstance.count.set(1);
    await fixture.whenStable();
    expect(page.textContent).toBe('old 1');

    child.view.markForCheck();
    await fixture.whenStable();
    expect(page.textContent).toBe('new 1');
  });
});
