// What "In depth" says about Angular, checked against the installed version.
import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  InjectionToken,
  Provider,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EXPORT_FORMATS } from './demo';

const value = (useValue: string, provide: InjectionToken<unknown> = EXPORT_FORMATS) => ({
  provide,
  useValue,
  multi: true,
});

const child = (providers: Provider[], parent = TestBed.inject(EnvironmentInjector)) =>
  createEnvironmentInjector(providers, parent);

describe('Many values, one token: in depth', () => {
  it('keeps one array, in the order of the lines', () => {
    const providers = [value('JSON'), value('CSV')];

    @Component({ template: '', providers })
    class Owner {
      readonly first = inject(EXPORT_FORMATS);
      readonly again = inject(EXPORT_FORMATS);
    }
    const injector = child(providers);
    const { first, again } = TestBed.createComponent(Owner).componentInstance;

    expect(injector.get(EXPORT_FORMATS)).toEqual(['JSON', 'CSV']);
    expect(injector.get(EXPORT_FORMATS)).toBe(injector.get(EXPORT_FORMATS));
    expect(first).toEqual(['JSON', 'CSV']);
    expect(again).toBe(first);
  });

  it('an injector with its own value replaces the list of its parent', () => {
    const app = child([value('CSV'), value('JSON')]);
    const route = child([value('PDF')], app);

    expect(route.get(EXPORT_FORMATS)).toEqual(['PDF']);
  });

  it('a factory with skipSelf adds to the list above', () => {
    const app = child([value('CSV'), value('JSON')]);
    const route = child(
      [
        {
          provide: EXPORT_FORMATS,
          useFactory: () => [...inject(EXPORT_FORMATS, { skipSelf: true }), 'PDF'],
        },
      ],
      app,
    );

    expect(route.get(EXPORT_FORMATS)).toEqual(['CSV', 'JSON', 'PDF']);
    expect(app.get(EXPORT_FORMATS)).toEqual(['CSV', 'JSON']);
  });

  it('one multi provider replaces the default of the token', () => {
    const token = new InjectionToken<string[]>('FORMATS', { factory: () => ['CSV'] });
    expect(TestBed.inject(token)).toEqual(['CSV']);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [value('PDF', token)] });

    expect(TestBed.inject(token)).toEqual(['PDF']);
  });

  it('with nothing registered it throws NG0201, unless optional', () => {
    const injector = child([]);

    expect(() => injector.get(EXPORT_FORMATS)).toThrowError(/NG0201/);
    expect(injector.get(EXPORT_FORMATS, null, { optional: true })).toBeNull();
  });

  it('mixing multi and plain providers throws in an environment injector', () => {
    const plain = { provide: EXPORT_FORMATS, useValue: ['CSV'] };

    expect(() => child([plain, value('PDF')])).toThrowError(/multi/i);
    expect(() => child([value('PDF'), plain])).toThrowError(/multi/i);
  });
});
