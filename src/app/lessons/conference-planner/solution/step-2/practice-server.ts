// Stands in for your server, in the browser's memory. It answers, it waits and it can fail: the
// talks of day 2 fail the first time you ask. Nothing is kept when the page is loaded again.
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { mergeMap, of, throwError, timer } from 'rxjs';
import { Talk } from './talk';

const talk = (
  id: number,
  day: number,
  start: string,
  minutes: number,
  title: string,
  ...names: string[]
): Talk => ({ id, day, start, minutes, title, speakers: names.map((name) => ({ name })) });

@Service()
class PracticeData {
  dayTwoHasFailed = false;
  readonly talks = [
    talk(1, 1, '09:00', 45, 'Signals in a large app', 'Mira Okafor'),
    talk(2, 1, '10:00', 30, 'Forms people can finish', 'Jonas Berg', 'Lea Sato'),
    talk(3, 1, '11:00', 60, 'What a router remembers', 'Priya Raman'),
    talk(4, 2, '09:00', 45, 'Testing the parts that move', 'Tomas Lind'),
    talk(5, 2, '10:00', 30, 'Pages that wake up', 'Ines Duarte'),
    talk(6, 2, '11:00', 45, 'Colour that works for everyone', 'Kofi Mensah', 'Aya Hoshino'),
  ];
}

export const practiceServer: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/talks')) return next(request);
  const data = inject(PracticeData);
  return timer(500).pipe(
    // The work happens after the wait, so a cancelled request changes nothing.
    mergeMap(() => {
      const answer = reply(data, request);
      return typeof answer === 'number'
        ? throwError(() => new HttpErrorResponse({ status: answer, url: request.url }))
        : of(new HttpResponse({ body: structuredClone(answer) }));
    }),
  );
};

/** What to send back, or the status of a failure. */
function reply(data: PracticeData, { method, urlWithParams, body }: HttpRequest<unknown>) {
  const { pathname, searchParams } = new URL(urlWithParams, 'http://practice');
  const id = Number(pathname.split('/')[3]);
  if (id) {
    // GET or PUT /api/talks/1
    const found = data.talks.find((talk) => talk.id === id);
    if (found && method === 'PUT') Object.assign(found, structuredClone(body));
    return found ?? 404;
  }
  // GET /api/talks, ?day=1 or ?title=text
  const day = searchParams.get('day');
  const title = searchParams.get('title')?.toLowerCase();
  if (day === '2' && !data.dayTwoHasFailed) {
    data.dayTwoHasFailed = true;
    return 500;
  }
  return data.talks.filter(
    (talk) =>
      (!day || talk.day === Number(day)) &&
      (title === undefined || talk.title.toLowerCase() === title),
  );
}
