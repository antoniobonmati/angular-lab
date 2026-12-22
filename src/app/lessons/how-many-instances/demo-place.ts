import { Directive, inject, ViewContainerRef } from '@angular/core';

/**
 * A place in the diagram where a demo component is created. Asking for the container as soon
 * as the place exists also does so while prerendering, so hydration knows about it.
 */
@Directive({ selector: '[appDemoPlace]' })
export class DemoPlace {
  readonly container = inject(ViewContainerRef);
}
