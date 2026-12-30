// What the lesson says about choosing, checked against the installed version.
import { Component, InjectionToken, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, Subject, interval, map, take } from 'rxjs';

const LIVE = new InjectionToken<Observable<string>>('LIVE');

@Component({
  template: '<p>{{ latest() }}</p>',
})
class Board {
  private readonly live = inject(LIVE);
  readonly latest = signal<string>('nothing yet');

  constructor() {
    this.live.subscribe((value) => this.latest.set(value));
  }
}

const settled = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Polling, SSE or WebSocket: in depth', () => {
  it('the same component works no matter which way provides the updates', async () => {
    // The push way: the server speaks first.
    const pushed = new Subject<string>();
    TestBed.configureTestingModule({ providers: [Board, { provide: LIVE, useValue: pushed }] });
    const first = TestBed.createComponent(Board);
    first.detectChanges();
    pushed.next('sent by events');
    first.detectChanges();
    expect((first.nativeElement as HTMLElement).querySelector('p')?.textContent?.trim()).toBe(
      'sent by events',
    );

    // The ask way: the page asks on a timer. The component did not change.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        Board,
        {
          provide: LIVE,
          useFactory: () =>
            interval(10).pipe(
              take(3),
              map((n) => `answer ${n}`),
            ),
        },
      ],
    });
    const second = TestBed.createComponent(Board);
    second.detectChanges();
    await settled(40);
    second.detectChanges();
    expect((second.nativeElement as HTMLElement).querySelector('p')?.textContent?.trim()).toBe(
      'answer 2',
    );
  });

  it('the clock asks whether or not anything changed; the stream sends only when it happens', async () => {
    const asked: number[] = [];
    interval(10)
      .pipe(take(3))
      .subscribe((tick) => asked.push(tick));
    await settled(40);
    // Three asks went out, even though the server had nothing new to say.
    expect(asked).toEqual([0, 1, 2]);

    const heard: string[] = [];
    const server = new Subject<string>();
    server.subscribe((event) => heard.push(event));
    await settled(40);
    // Silence: nothing was sent, because nothing happened.
    expect(heard).toEqual([]);

    server.next('price 4');
    await settled(10);
    expect(heard).toEqual(['price 4']);
  });
});
