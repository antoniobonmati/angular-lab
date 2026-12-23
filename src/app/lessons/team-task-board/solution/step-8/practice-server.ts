// A stand-in for a real server: it keeps the tasks in memory and answers a moment later.
// A real app has no file like this. Reloading the page starts again with these tasks.
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map, mergeMap, throwError, timer } from 'rxjs';
import { Task } from './shared/task';

/** Set this to true to watch the app undo a change that the server refuses. */
const REFUSE_CHANGES = false;

export function practiceServer(refuses = () => REFUSE_CHANGES): HttpInterceptorFn {
  let tasks: Task[] = [
    { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' },
    { id: 2, title: 'Water the plants', person: 'Ben', column: 'todo' },
    { id: 3, title: 'Fix the door sign', person: 'Cleo', column: 'doing' },
    { id: 4, title: 'Order new chairs', person: 'Ada', column: 'doing' },
    { id: 5, title: 'Sort the post', person: 'Ben', column: 'done' },
  ];
  let lastId = tasks.length;

  return (request, next) => {
    if (!request.url.startsWith('/api/')) return next(request);

    const answer = (status: number, body: unknown = null) =>
      timer(600).pipe(map(() => new HttpResponse({ status, body })));
    const fail = (status: number) =>
      timer(600).pipe(
        mergeMap(() => throwError(() => new HttpErrorResponse({ status, url: request.url }))),
      );

    // "/api/tasks/3" asks about the task 3.
    const [, , collection, id] = request.url.split('/');
    if (collection !== 'tasks') return fail(404);

    if (request.method === 'GET') {
      const words = (request.params.get('q') ?? '').toLowerCase();
      return answer(
        200,
        tasks.filter((task) => task.title.toLowerCase().includes(words)),
      );
    }
    if (refuses()) return fail(500);

    if (request.method === 'POST') {
      const task = { ...(request.body as Task), id: ++lastId };
      tasks = [...tasks, task];
      return answer(201, task);
    }
    if (!tasks.some((task) => task.id === Number(id))) return fail(404);
    if (request.method === 'DELETE') {
      tasks = tasks.filter((task) => task.id !== Number(id));
      return answer(204);
    }
    const changed = { ...(request.body as Task), id: Number(id) };
    tasks = tasks.map((task) => (task.id === changed.id ? changed : task));
    return answer(200, changed);
  };
}
