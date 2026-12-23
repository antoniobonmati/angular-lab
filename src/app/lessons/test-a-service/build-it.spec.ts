/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { TodoList } from './solution/todo-list';
import { TestAService } from './test-a-service';

const folder = 'src/app/lessons/test-a-service/solution';

describe('Test a service: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the solution and its test exactly as they run', async () => {
    const fixture = TestBed.createComponent(TestAService);
    fixture.componentRef.setInput('slug', 'test-a-service');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string) => readFileSync(`${folder}/${file}`, 'utf8').trim();
    expect(shown).toEqual([source('todo-list.ts'), source('todo-list.spec.ts')]);
    const marked = [...host.querySelectorAll('app-build-it mark')].map((mark) => mark.textContent);
    expect(marked).toEqual(['readonly remaining = computed', 'beforeEach']);
  });

  it('counts only what is not finished, and each injection starts empty', () => {
    const list = TestBed.inject(TodoList);
    list.add('A');
    list.add('B');
    list.finish('A');
    list.finish('nothing of that name');
    expect(list.remaining()).toBe(1);

    TestBed.resetTestingModule();

    expect(TestBed.inject(TodoList).remaining()).toBe(0);
  });
});
