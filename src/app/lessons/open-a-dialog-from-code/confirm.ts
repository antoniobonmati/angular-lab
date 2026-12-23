import {
  ApplicationRef,
  createComponent,
  EnvironmentInjector,
  inject,
  inputBinding,
  outputBinding,
  Service,
} from '@angular/core';
import { ConfirmDialog } from './confirm-dialog';

@Service()
export class Confirm {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  ask(message: string): Promise<boolean> {
    return new Promise((resolve) => {
      const ref = createComponent(ConfirmDialog, {
        environmentInjector: this.injector,
        bindings: [
          inputBinding('message', () => message),
          outputBinding<boolean>('answered', (yes) => {
            ref.destroy();
            ref.location.nativeElement.remove();
            resolve(yes);
          }),
        ],
      });
      this.appRef.attachView(ref.hostView);
      document.body.append(ref.location.nativeElement);
      // Draw it now, so that the dialog opens with its text.
      ref.changeDetectorRef.detectChanges();
      ref.location.nativeElement.querySelector('dialog').showModal();
    });
  }
}
