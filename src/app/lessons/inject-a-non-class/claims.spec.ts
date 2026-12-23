// What "In depth" says about Angular, checked against the installed version.
import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  InjectionToken,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('Inject something that is not a class: in depth', () => {
  it('two tokens with the same description are two tokens', () => {
    const one = new InjectionToken<string>('API_URL');
    const other = new InjectionToken<string>('API_URL');
    TestBed.configureTestingModule({ providers: [{ provide: one, useValue: '/api' }] });

    expect(TestBed.inject(one)).toBe('/api');
    expect(TestBed.inject(other, null, { optional: true })).toBeNull();
    expect(() => TestBed.inject(other)).toThrowError(/NG0201.*API_URL/);
  });

  it('a factory runs on the first injection, once, for every injector below root', () => {
    let runs = 0;
    const TOKEN = new InjectionToken<object>('TOKEN', { factory: () => ({ run: ++runs }) });
    const root = TestBed.inject(EnvironmentInjector);
    const first = createEnvironmentInjector([], root);
    const second = createEnvironmentInjector([], root);
    expect(runs).toBe(0);

    expect(first.get(TOKEN)).toBe(second.get(TOKEN));
    expect(runs).toBe(1);
  });

  it('a component’s provider replaces the token’s factory for that part of the page', async () => {
    const TOKEN = new InjectionToken<string>('TOKEN', { factory: () => 'default' });

    @Component({ providers: [{ provide: TOKEN, useValue: 'mine' }], template: '' })
    class Own {
      readonly value = inject(TOKEN);
    }

    const fixture = TestBed.createComponent(Own);

    expect(fixture.componentInstance.value).toBe('mine');
    expect(TestBed.inject(TOKEN)).toBe('default');
  });
});
