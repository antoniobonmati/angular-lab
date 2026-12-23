/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { taskRoutes, Tasks } from './solution/tasks';
import { TestOneWholeJourney } from './test-one-whole-journey';

const folder = 'src/app/lessons/test-one-whole-journey/solution';

describe('Test one whole journey: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the solution and its test exactly as they run', async () => {
    const fixture = TestBed.createComponent(TestOneWholeJourney);
    fixture.componentRef.setInput('slug', 'test-one-whole-journey');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string) => readFileSync(`${folder}/${file}`, 'utf8').trim();
    expect(shown).toEqual([source('tasks.ts'), source('tasks.spec.ts')]);
    const marked = [...host.querySelectorAll('app-build-it mark')].map((mark) => mark.textContent);
    expect(marked).toEqual([
      '[routerLink]="[\'/tasks\', task.id]"',
      "RouterTestingHarness.create('/')",
    ]);
  });

  it('keeps a task done on the list, and only that one', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(taskRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create('/');
    const items = () =>
      [...harness.routeNativeElement!.querySelectorAll('li')].map((li) => li.textContent?.trim());
    expect(items()).toEqual(['Water the plants', 'Call Sam']);

    TestBed.inject(Tasks).finish(2);
    await harness.fixture.whenStable();

    expect(items()).toEqual(['Water the plants', 'Call Sam (done)']);
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
