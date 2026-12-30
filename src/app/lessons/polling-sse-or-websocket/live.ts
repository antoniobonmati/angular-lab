// The "Now build it" solution of "Polling, SSE or WebSocket?".
import { HttpClient } from '@angular/common/http';
import { Component, InjectionToken, Provider, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, switchMap, timer } from 'rxjs';

export interface Update {
  readonly events: number;
}

export const LIVE = new InjectionToken<Observable<Update>>('LIVE');

/** The ask way: the page asks the practice server once a second. */
export const POLL_LIVE: Provider = {
  provide: LIVE,
  useFactory: () => {
    const http = inject(HttpClient);
    return timer(0, 1000).pipe(
      switchMap(() => http.get<{ events: number }>('http://localhost:4300')),
    );
  },
};

/** The listening way: the server speaks first. */
export const SSE_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      const source = new EventSource('http://localhost:4300/orders/stream');
      let events = 0;
      for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
        source.addEventListener(name, () => subscriber.next({ events: ++events }));
      }
      return () => source.close();
    }),
};

/** The talking way: each message on the socket counts one event. */
export const WS_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      let events = 0;
      const socket = new WebSocket('ws://localhost:4301');
      socket.onopen = () => socket.send('watch');
      socket.onmessage = () => subscriber.next({ events: ++events });
      socket.onclose = () => subscriber.complete();
      return () => socket.close();
    }),
};

@Component({
  selector: 'app-board',
  template: '<p>{{ events().events }} events so far.</p>',
})
export class Board {
  private readonly live = inject(LIVE);
  readonly events = toSignal(this.live, { initialValue: { events: 0 } });
}
