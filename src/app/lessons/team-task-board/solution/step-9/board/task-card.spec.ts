import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Column, Task } from '../shared/task';
import { TaskCard } from './task-card';

const task: Task = { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' };

async function show(saving: boolean) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(TaskCard);
  fixture.componentRef.setInput('task', task);
  fixture.componentRef.setInput('saving', saving);
  const moved: Column[] = [];
  fixture.componentInstance.moved.subscribe((column) => moved.push(column));
  await fixture.whenStable();
  const card: HTMLElement = fixture.nativeElement;
  const controls = () => [...card.querySelectorAll<HTMLElement>('button, a')];
  return { card, moved, controls, names: () => controls().map((c) => c.textContent?.trim()) };
}

describe('a task card', () => {
  it('offers the two other columns, and says which one was picked', async () => {
    const { names, controls, moved } = await show(false);

    expect(names()).toEqual(['Move to Doing', 'Move to Done', 'Edit', 'Delete']);
    controls()[0].click();

    expect(moved).toEqual(['doing']);
  });

  it('says that it is saving, and has no Edit until the server answers', async () => {
    const { card, names } = await show(true);

    expect(card.textContent).toContain('Saving…');
    expect(names()).toEqual(['Move to Doing', 'Move to Done', 'Delete']);
  });
});
