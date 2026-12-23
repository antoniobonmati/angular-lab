import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Task } from './task';
import { TaskStore } from './task-store';

const fence: Task = { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' };

describe('TaskStore', () => {
  let store: TaskStore;
  let server: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(TaskStore);
    server = TestBed.inject(HttpTestingController);
    TestBed.tick(); // The resource asks on the next tick.
    server.expectOne('/api/tasks').flush([fence]);
    await TestBed.inject(ApplicationRef).whenStable();
  });

  afterEach(() => server.verify());

  it('moves a task before the server answers', async () => {
    const saved = store.update({ ...fence, column: 'done' });

    expect(store.tasks()[0].column).toBe('done');
    server.expectOne('/api/tasks/1').flush(null);

    expect(await saved).toBe(true);
    expect(store.saving()).toEqual([]);
  });

  it('puts the task back when the server refuses, and says so', async () => {
    const saved = store.update({ ...fence, column: 'done' });
    server.expectOne('/api/tasks/1').flush('', { status: 500, statusText: 'Server Error' });

    expect(await saved).toBe(false);
    expect(store.tasks()).toEqual([fence]);
    expect(store.error()).toBe('The change to “Paint the fence” was not saved.');
  });
});
