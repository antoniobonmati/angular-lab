// What the lesson says about asking a server, checked against the installed version.
import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Component, resource, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  debounce,
  form,
  FormField,
  minLength,
  SchemaFn,
  submit,
  validateAsync,
  validateHttp,
} from '@angular/forms/signals';
import { demoApi } from '../../demo-api/demo-api';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A form whose title is checked by an answer the test gives when it wants. */
function manual(extra: SchemaFn<{ title: string }> = () => undefined) {
  const asked: string[] = [];
  const answers: ((taken: boolean) => void)[] = [];
  const model = signal({ title: '' });
  const tree = TestBed.runInInjectionContext(() =>
    form(model, (path) => {
      minLength(path.title, 3);
      validateAsync(path.title, {
        params: ({ value }) => value(),
        factory: (params) =>
          resource({
            params,
            loader: ({ params }) => {
              asked.push(params);
              return new Promise<boolean>((resolve) => answers.push(resolve));
            },
          }),
        onSuccess: (taken) => (taken ? { kind: 'taken' } : undefined),
        onError: () => ({ kind: 'unknown' }),
      });
      extra(path);
    }),
  );
  return { asked, answers, model, tree };
}

describe('Ask the server if a name is free: in depth', () => {
  it('asks nothing while a rule that needs no server fails', async () => {
    const { asked, tree } = manual();

    tree.title().value.set('Em');
    TestBed.tick();
    expect(asked).toEqual([]);

    tree.title().value.set('Emm');
    TestBed.tick();
    expect(asked).toEqual(['Emm']);
  });

  it('is neither valid nor invalid while the answer is on its way', async () => {
    const { answers, tree } = manual();
    tree.title().value.set('Emma');
    TestBed.tick();

    expect([tree().pending(), tree().valid(), tree().invalid()]).toEqual([true, false, false]);

    answers[0](true);
    await wait(0);
    expect([tree().pending(), tree().valid(), tree().invalid()]).toEqual([false, false, true]);
  });

  it('submits while pending, unless ignoreValidators is "none"', async () => {
    const { tree } = manual();
    tree.title().value.set('Emma');
    TestBed.tick();
    let sent = 0;
    const action = async () => {
      sent++;
      return undefined;
    };

    expect(await submit(tree, { action, ignoreValidators: 'none' })).toBe(false);
    expect(sent).toBe(0);

    expect(await submit(tree, action)).toBe(true);
    expect(sent).toBe(1);
  });

  it('asks again with reloadValidation()', async () => {
    const { asked, answers, tree } = manual();
    tree.title().value.set('Emma');
    TestBed.tick();
    answers[0](false);
    await wait(0);

    tree.title().reloadValidation();
    TestBed.tick();

    expect(asked).toEqual(['Emma', 'Emma']);
  });

  it('delays the model itself with the debounce() rule', async () => {
    const { model, tree } = manual((path) => debounce(path.title, 'blur'));

    tree.title().controlValue.set('Emma');
    TestBed.tick();

    expect([tree.title().controlValue(), model().title]).toEqual(['Emma', '']);
    tree.title().markAsTouched();
    expect(model().title).toBe('Emma');
  });

  it('delays only the request with the debounce option of validateHttp()', async () => {
    const asked: string[] = [];
    const record: HttpInterceptorFn = (request, next) => {
      asked.push(request.url);
      return next(request);
    };
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([record, demoApi]))],
    });

    @Component({ imports: [FormField], template: '<input [formField]="tree.title" />' })
    class Page {
      readonly model = signal({ title: '' });
      readonly tree = form(this.model, (path) => {
        validateHttp(path.title, {
          request: ({ value }) => (value() ? `/api/books?q=${value()}` : undefined),
          debounce: 30,
          onSuccess: () => undefined,
          onError: () => ({ kind: 'unknown' }),
        });
      });
    }
    const fixture = TestBed.createComponent(Page);
    const { model, tree } = fixture.componentInstance;

    TestBed.tick(); // The first value is never delayed: here, an empty box that asks nothing.
    tree.title().value.set('Emm');
    TestBed.tick();
    tree.title().value.set('Emma');
    TestBed.tick();
    expect(model().title).toBe('Emma');
    expect(tree().pending()).toBe(true);

    // Waits for the answer, however slow the machine is.
    await vi.waitFor(() => expect(tree().pending()).toBe(false));
    expect(asked).toEqual(['/api/books?q=Emma']);
  });

  it('cancels the older request, so only the last answer arrives', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([demoApi]))],
    });
    let answers = 0;
    const model = signal({ title: 'Emm' });
    TestBed.runInInjectionContext(() =>
      form(model, (path) => {
        validateHttp(path.title, {
          request: ({ value }) => `/api/books?delay=30&q=${value()}`,
          options: { parse: (books) => (answers++, books) },
          onSuccess: () => undefined,
          onError: () => ({ kind: 'unknown' }),
        });
      }),
    );
    TestBed.tick();

    model.set({ title: 'Emma' });
    TestBed.tick();
    await wait(80);

    expect(answers).toBe(1);
  });

  it('is valid when onError returns nothing', async () => {
    const model = signal({ title: 'Emma' });
    const tree = TestBed.runInInjectionContext(() =>
      form(model, (path) => {
        validateAsync(path.title, {
          params: ({ value }) => value(),
          factory: (params) =>
            resource({
              params,
              loader: async (): Promise<boolean> => {
                throw new Error('offline');
              },
            }),
          onSuccess: () => ({ kind: 'taken' }),
          onError: () => undefined,
        });
      }),
    );
    TestBed.tick();
    await wait(0);

    expect(tree().valid()).toBe(true);
  });
});
