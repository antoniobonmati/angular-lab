import { Component, computed, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ChangeOneItemInAList } from './change-one-item-in-a-list';

const slug = 'change-one-item-in-a-list';

async function render() {
  const fixture = TestBed.createComponent(ChangeOneItemInAList);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string, index = 0) => {
    host.querySelectorAll<HTMLElement>(selector)[index]?.click();
    await fixture.whenStable();
  };
  return {
    replace: () => click('[setup] input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    tick: (task: number) => click('.demo input[type="checkbox"]', task),
    left: () => host.querySelector('.demo output')?.textContent?.trim(),
    done: () =>
      [...host.querySelectorAll('.demo li')].map((row) => row.textContent!.includes('(done)')),
    ticked: () =>
      [...host.querySelectorAll<HTMLInputElement>('.demo input')].map((box) => box.checked),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Change one item in a list', () => {
  afterEach(() => localStorage.clear());

  it('shows 3 tasks left and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.left()).toBe('3');
    expect(lesson.ticked()).toEqual([false, false, false]);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('still says 3 when the task object is changed in place, though its row says done', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. It is 3.');
    expect(lesson.left()).toBe('3');
    expect(lesson.ticked()).toEqual([true, false, false]);
    expect(lesson.done()).toEqual([true, false, false]);
    expect(lesson.inert()).toBe(false);
  });

  it('says 2 when the changed task is a new object', async () => {
    const lesson = await render();
    await lesson.replace();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.done()).toEqual([true, false, false]);
    await lesson.tick(2);
    expect(lesson.left()).toBe('1');
    await lesson.tick(0);
    expect(lesson.left()).toBe('2');
    expect(lesson.ticked()).toEqual([false, false, true]);
  });

  it('asks for a new prediction, with a fresh list, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.replace();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.ticked()).toEqual([false, false, false]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about rows and about a signal inside each item.
interface Task {
  id: number;
  done: boolean;
}

@Component({
  selector: 'app-test-task',
  template: `{{ task().done ? 'done' : 'to do' }}`,
})
class TaskRow {
  readonly task = input.required<Task>();
}

@Component({
  imports: [TaskRow],
  template: `
    <ul class="by-id">
      @for (task of tasks(); track task.id) {
        <li><app-test-task [task]="task" /></li>
      }
    </ul>
    <ul class="by-object">
      @for (task of tasks(); track task) {
        <li></li>
      }
    </ul>
  `,
})
class Rows {
  readonly tasks = signal<Task[]>([
    { id: 1, done: false },
    { id: 2, done: false },
  ]);
}

async function rows() {
  const fixture = TestBed.createComponent(Rows);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    fixture,
    list: fixture.componentInstance.tasks,
    elements: (list: string) => [...host.querySelectorAll(`.${list} li`)],
    text: () => [...host.querySelectorAll('.by-id li')].map((li) => li.textContent?.trim()),
  };
}

describe('Change one item in a list: the claims', () => {
  it('keeps the other objects, and the row of the replaced one when tracked by id', async () => {
    const { fixture, list, elements, text } = await rows();
    const [first, second] = list();
    const byId = elements('by-id');
    const byObject = elements('by-object');

    list.update((tasks) => tasks.map((t) => (t.id === 1 ? { ...t, done: true } : t)));
    await fixture.whenStable();

    expect(list()[0]).not.toBe(first);
    expect(list()[1]).toBe(second);
    expect(text()).toEqual(['done', 'to do']);
    expect(elements('by-id')[0]).toBe(byId[0]);
    expect(elements('by-object')[0]).not.toBe(byObject[0]);
    expect(elements('by-object')[1]).toBe(byObject[1]);
  });

  it('does not redraw a child that is given the same object again', async () => {
    const { fixture, list, text } = await rows();

    list.update((tasks) => {
      tasks[0]!.done = true;
      return [...tasks];
    });
    await fixture.whenStable();

    expect(text()).toEqual(['to do', 'to do']);
  });

  it('counts again when each item holds its own signal', () => {
    const tasks = signal([{ done: signal(false) }, { done: signal(false) }]);
    const left = computed(() => tasks().filter((task) => !task.done()).length);
    expect(left()).toBe(2);

    tasks()[0]!.done.set(true);

    expect(left()).toBe(1);
  });
});
