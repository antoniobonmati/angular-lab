import { TestBed } from '@angular/core/testing';
import { TodoList } from './todo-list';

describe('TodoList', () => {
  let list: TodoList;

  beforeEach(() => {
    list = TestBed.inject(TodoList);
  });

  it('counts what is left to do', () => {
    list.add('Water the plants');
    list.add('Call Sam');

    list.finish('Call Sam');

    expect(list.remaining()).toBe(1);
  });

  it('starts empty', () => {
    expect(list.remaining()).toBe(0);
  });
});
