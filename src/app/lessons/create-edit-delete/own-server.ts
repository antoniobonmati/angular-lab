// A demo API for one demo alone, so what it changes does not show up in other lessons.
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { createEnvironmentInjector, DestroyRef, EnvironmentInjector, inject } from '@angular/core';
import { demoApi, DemoBooks } from '../../demo-api/demo-api';

export function ownServer(): EnvironmentInjector {
  const server = createEnvironmentInjector(
    [provideHttpClient(withInterceptors([demoApi])), DemoBooks],
    inject(EnvironmentInjector),
  );
  inject(DestroyRef).onDestroy(() => server.destroy());
  return server;
}
