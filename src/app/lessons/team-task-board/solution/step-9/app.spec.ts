import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { practiceServer } from './practice-server';

describe('the team task board', () => {
  // Several answers of the practice server: more time than a test gets by itself.
  it('lets somebody add a task, move it and filter', { timeout: 30_000 }, async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([practiceServer()])),
      ],
    });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;
    // The practice server takes a moment, so wait for what should be there.
    const see = (check: () => void) => vi.waitFor(check, { timeout: 5000 });
    const find = (words: string) =>
      [...page().querySelectorAll<HTMLElement>('a, button')].find(
        (control) => (control.ariaLabel ?? control.textContent?.trim()) === words,
      );
    const press = async (words: string) => {
      await see(() => expect(find(words), words).toBeDefined());
      find(words)!.click();
    };
    const fill = (selector: string, value: string) => {
      const box = page().querySelector<HTMLInputElement>(selector)!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
    };
    const column = (id: string) =>
      page().querySelector(`#column-${id}`)!.parentElement!.textContent;

    await press('New task');
    await see(() => expect(page().querySelector('form')).not.toBeNull());
    fill('#title', 'Buy stamps');
    fill('#person', 'Cleo');
    await press('Save');
    await see(() => expect(column('todo')).toContain('Buy stamps'));

    await see(() => expect(page().textContent).not.toContain('Saving…'));
    await press('Move to Doing: Buy stamps');
    await see(() => expect(column('doing')).toContain('Buy stamps'));

    await press('Cleo');
    await see(() => expect(page().textContent).not.toContain('Paint the fence'));
    expect(page().textContent).toContain('Buy stamps');
    expect(TestBed.inject(Router).url).toBe('/?person=Cleo');
  });
});
