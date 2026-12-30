// The "Now build it" solution of "Polling, SSE or WebSocket?": one token, three ways.
import { HttpClient } from '@angular/common/http';
import { InjectionToken, Provider, inject } from '@angular/core';
import { catchError, EMPTY, exhaustMap, Observable, timer } from 'rxjs';

// live.ts
export interface Update {
  readonly events: number;
}

export const LIVE = new InjectionToken<Observable<Update>>('LIVE');

/** The asking way: ask the practice server once a second. */
export const POLL_LIVE: Provider = {
  provide: LIVE,
  useFactory: () => {
    const http = inject(HttpClient);
    return timer(0, 1000).pipe(
      // A slow answer is waited for, and a failed ask does not end the asking.
      exhaustMap(() => http.get<Update>('http://localhost:4300').pipe(catchError(() => EMPTY))),
    );
  },
};

/** The listening way: the server speaks first. Its event ids count its events. */
export const SSE_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      const source = new EventSource('http://localhost:4300/orders/stream');
      for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
        source.addEventListener(name, (event) =>
          subscriber.next({ events: Number(event.lastEventId) }),
        );
      }
      return () => source.close();
    }),
};

/** The number in a message like {"events": 7}. The other side can send any text. */
function eventsIn(text: string): number | undefined {
  try {
    const { events } = JSON.parse(text) as Partial<Update>;
    return typeof events === 'number' ? events : undefined;
  } catch {
    return undefined;
  }
}

/** The talking way: each message says how many events there are. */
export const WS_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      const socket = new WebSocket('ws://localhost:4301');
      socket.onmessage = (event) => {
        const events = eventsIn(event.data);
        if (events !== undefined) subscriber.next({ events });
      };
      return () => socket.close();
    }),
};
