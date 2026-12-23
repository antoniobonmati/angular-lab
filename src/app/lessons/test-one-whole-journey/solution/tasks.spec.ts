import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { taskRoutes } from './tasks';

describe('the to-do list', () => {
  it('shows a task as done after it is finished on its page', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(taskRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;
    const press = async (words: string) => {
      const controls = [...page().querySelectorAll<HTMLElement>('a, button')];
      controls.find((control) => control.textContent?.trim() === words)!.click();
      await harness.fixture.whenStable();
    };

    await press('Water the plants');
    await press('Done');
    await press('Back to the list');

    expect(page().textContent).toContain('Water the plants (done)');
  });
});
