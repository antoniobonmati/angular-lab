// What the lesson says about effect(), checked against the installed version.
import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

const inContext = <T>(create: () => T) => TestBed.runInInjectionContext(create);

describe('When an effect is the wrong tool: in depth', () => {
  it('runs once at the start, later than the line that created it', () => {
    const seen: number[] = [];
    const count = signal(0);

    inContext(() => effect(() => seen.push(count())));
    expect(seen).toEqual([]);
    TestBed.tick();

    expect(seen).toEqual([0]);
  });

  it('sees only the last of several values set in one go', () => {
    const seen: number[] = [];
    const count = signal(0);
    inContext(() => effect(() => seen.push(count())));
    TestBed.tick();

    count.set(1);
    count.set(2);
    count.set(3);
    expect(seen).toEqual([0]);
    TestBed.tick();

    expect(seen).toEqual([0, 3]);
  });

  it('runs even when the value went away and came back', () => {
    const seen: number[] = [];
    const count = signal(0);
    inContext(() => effect(() => seen.push(count())));
    TestBed.tick();

    count.set(1);
    count.set(0);
    TestBed.tick();

    expect(seen).toEqual([0, 0]);
  });

  it('does not run again when a computed it reads keeps its result', () => {
    const seen: boolean[] = [];
    const count = signal(1);
    const positive = computed(() => count() > 0);
    inContext(() => effect(() => seen.push(positive())));
    TestBed.tick();

    count.set(2);
    TestBed.tick();

    expect(seen).toEqual([true]);
  });

  it('depends on every signal it reads, except inside untracked()', () => {
    const seen: string[] = [];
    const text = signal('a');
    const user = signal('Ada');
    inContext(() => effect(() => seen.push(`${text()} ${untracked(user)}`)));
    TestBed.tick();

    user.set('Grace');
    TestBed.tick();
    text.set('b');
    TestBed.tick();

    expect(seen).toEqual(['a Ada', 'b Grace']);
  });

  it('calls onCleanup before the next run and when it is destroyed', () => {
    const calls: string[] = [];
    const id = signal(1);
    const ref = inContext(() =>
      effect((onCleanup) => {
        const current = id();
        calls.push(`start ${current}`);
        onCleanup(() => calls.push(`stop ${current}`));
      }),
    );
    TestBed.tick();
    id.set(2);
    TestBed.tick();
    ref.destroy();

    expect(calls).toEqual(['start 1', 'stop 1', 'start 2', 'stop 2']);
  });

  it('may write a signal, and Angular does not stop it', () => {
    const count = signal(1);
    const copy = signal(0);
    inContext(() => effect(() => copy.set(count())));
    TestBed.tick();

    expect(copy()).toBe(1);
  });

  it('in a component, it stops when the component is destroyed', async () => {
    const seen: number[] = [];
    const count = signal(0);

    @Component({ template: '' })
    class Watcher {
      constructor() {
        effect(() => seen.push(count()));
      }
    }

    const fixture = TestBed.createComponent(Watcher);
    await fixture.whenStable();
    fixture.destroy();
    count.set(1);
    TestBed.tick();

    expect(seen).toEqual([0]);
  });

  it('afterRenderEffect() runs when the page already shows the value', async () => {
    const seen: string[] = [];

    @Component({ template: '<p>{{ count() }}</p>' })
    class Page {
      readonly count = signal(1);
      constructor() {
        const host = inject<ElementRef<HTMLElement>>(ElementRef);
        afterRenderEffect(() => {
          this.count();
          seen.push(host.nativeElement.textContent ?? '');
        });
      }
    }

    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    fixture.componentInstance.count.set(2);
    await fixture.whenStable();

    expect(seen).toEqual(['1', '2']);
  });
});
