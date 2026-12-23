// What the lesson says about running without zones, checked against the installed version.
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  Injector,
  NgZone,
  PendingTasks,
  provideZoneChangeDetection,
  signal,
} from '@angular/core';
import { pendingUntilEvent } from '@angular/core/rxjs-interop';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

const turn = () => new Promise((resolve) => setTimeout(resolve));

@Component({
  selector: 'app-eager',
  // What an app moved from the old default keeps.
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ plain }}',
})
class Eager {
  plain = 'old';
}

@Component({ imports: [Eager], template: '<app-eager />{{ count() }}' })
class Around {
  readonly count = signal(0);
}

/** Whether the application is stable after the work already queued. */
async function stable(): Promise<() => boolean> {
  let done = false;
  void TestBed.createComponent(Around)
    .whenStable()
    .then(() => (done = true));
  await turn();
  return () => done;
}

describe('Renders without zones: claims', () => {
  it('has an NgZone that only calls the function and never says it is stable', async () => {
    const zone = TestBed.inject(NgZone);
    const emitted: string[] = [];
    zone.onStable.subscribe(() => emitted.push('stable'));
    zone.onMicrotaskEmpty.subscribe(() => emitted.push('empty'));
    const fixture = TestBed.createComponent(Around);

    expect(zone.run(() => 'run')).toBe('run');
    expect(zone.runOutsideAngular(() => 'outside')).toBe('outside');
    fixture.componentInstance.count.set(1);
    await fixture.whenStable();
    await turn();

    expect(emitted).toEqual([]);
  });

  it('runs afterNextRender once the change is on the page', async () => {
    const fixture = TestBed.createComponent(Around);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    let seen = '';

    fixture.componentInstance.count.set(5);
    afterNextRender(() => (seen = host.textContent!), { injector: TestBed.inject(Injector) });
    await fixture.whenStable();

    expect(seen).toContain('5');
  });

  it('is stable while a plain timer is still waiting', async () => {
    setTimeout(() => undefined, 1000);

    expect((await stable())()).toBe(true);
  });

  it('is not stable while a pending task runs', async () => {
    let finish!: () => void;
    TestBed.inject(PendingTasks).run(() => new Promise<void>((resolve) => (finish = resolve)));

    const done = await stable();
    expect(done()).toBe(false);

    finish();
    await vi.waitFor(() => expect(done()).toBe(true));
  });

  it('is not stable until an Observable with pendingUntilEvent emits', async () => {
    const answer = new Subject<string>();
    TestBed.runInInjectionContext(() =>
      answer.pipe(pendingUntilEvent(inject(Injector))),
    ).subscribe();

    const done = await stable();
    expect(done()).toBe(false);

    answer.next('here');
    await vi.waitFor(() => expect(done()).toBe(true));
  });

  it('refuses fakeAsync without Zone.js', () => {
    expect(() => fakeAsync(() => undefined)()).toThrowError(/zone-testing\.js is needed/);
  });

  it('refuses provideZoneChangeDetection without Zone.js', () => {
    TestBed.configureTestingModule({ providers: [provideZoneChangeDetection()] });

    expect(() => TestBed.createComponent(Around)).toThrowError(/NG0908/);
  });

  it('checks an Eager component when a render reaches it, and starts none for it', async () => {
    const fixture = TestBed.createComponent(Around);
    await fixture.whenStable();
    const eager: Eager = fixture.debugElement.children[0].componentInstance;

    setTimeout(() => (eager.plain = 'new'));
    await turn();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('old');

    fixture.componentInstance.count.set(1);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('new');
  });
});
