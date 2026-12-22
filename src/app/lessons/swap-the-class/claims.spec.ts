// What "In depth" says about Angular, checked against the installed version.
import {
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  InjectionToken,
  Provider,
  Service,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Logger } from './logger';

const SOURCE = new InjectionToken<string>('SOURCE', { factory: () => 'root' });

@Service()
class AuditLogger extends Logger {
  readonly source = inject(SOURCE);
}

@Service()
class SilentLogger extends Logger {}

const child = (providers: Provider[], parent = TestBed.inject(EnvironmentInjector)) =>
  createEnvironmentInjector(providers, parent);

describe('Swap the class: in depth', () => {
  it('a useClass object injects from where the provider is', () => {
    @Component({
      template: '',
      providers: [
        { provide: SOURCE, useValue: 'component' },
        { provide: Logger, useClass: AuditLogger },
      ],
    })
    class Owner {
      readonly swapped = inject(Logger) as AuditLogger;
      readonly own = inject(AuditLogger);
    }

    const { swapped, own } = TestBed.createComponent(Owner).componentInstance;

    expect(swapped.source).toBe('component');
    expect(own.source).toBe('root');
  });

  it('an alias resolves from the injector that holds it, not from who asks', () => {
    const parent = child([AuditLogger, { provide: Logger, useExisting: AuditLogger }]);
    const below = child([AuditLogger], parent);

    expect(below.get(Logger)).toBe(parent.get(AuditLogger));
    expect(below.get(AuditLogger)).not.toBe(parent.get(AuditLogger));
  });

  it('a class without the method compiles, and fails when it is called', () => {
    class Mute {}
    const logger = child([{ provide: Logger, useClass: Mute }]).get(Logger);

    expect(() => logger.log('paid')).toThrowError(TypeError);
  });

  it('the last provider for a token wins, in an injector and on a component', () => {
    const providers = [
      { provide: Logger, useClass: AuditLogger },
      { provide: Logger, useClass: SilentLogger },
    ];

    @Component({ template: '', providers })
    class Owner {
      readonly logger = inject(Logger);
    }

    expect(child(providers).get(Logger)).toBeInstanceOf(SilentLogger);
    expect(TestBed.createComponent(Owner).componentInstance.logger).toBeInstanceOf(SilentLogger);
  });

  it('an alias with no target throws NG0201', () => {
    @Service({ autoProvided: false })
    class Missing extends Logger {}
    const injector = child([{ provide: Logger, useExisting: Missing }]);

    expect(() => injector.get(Logger)).toThrowError(/NG0201/);
  });

  it('a factory can call inject() to choose', () => {
    const injector = child([
      {
        provide: Logger,
        useFactory: () => (inject(SOURCE) === 'root' ? inject(AuditLogger) : new SilentLogger()),
      },
    ]);

    expect(injector.get(Logger)).toBe(TestBed.inject(AuditLogger));
  });
});
