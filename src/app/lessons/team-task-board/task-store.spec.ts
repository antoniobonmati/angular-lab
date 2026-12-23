import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TaskStore } from './solution/step-9/shared/task-store';

describe('Team task board: what the store sends', () => {
  it('keeps the key of a new task in the browser: the server never stores it', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(TaskStore);
    const server = TestBed.inject(HttpTestingController);
    TestBed.tick();
    server.expectOne('/api/tasks').flush([]);
    await vi.waitFor(() => expect(store.loading()).toBe(false));

    const draft = { title: 'Water the plants', person: 'Ada', column: 'todo' } as const;
    const added = store.add(draft);
    server.expectOne({ method: 'POST', url: '/api/tasks' }).flush({ ...draft, id: 6 });
    await added;
    expect(store.tasks()).toEqual([{ ...draft, id: 6, key: -1 }]);

    const updated = store.update({ ...store.tasks()[0], column: 'done' });
    const put = server.expectOne({ method: 'PUT', url: '/api/tasks/6' });
    // Another visit starts its keys again, so a stored one would come back twice.
    expect(JSON.parse(String(put.request.serializeBody()))).toEqual({
      ...draft,
      id: 6,
      column: 'done',
    });
    put.flush(null);
    await updated;
    expect(store.tasks()).toEqual([{ ...draft, id: 6, column: 'done', key: -1 }]);
  });
});
