// The two checks of the shown tests, made by the page on a basket it has drawn. A test uses
// TestBed to draw the component; here the page already has.
import { Basket } from './basket';

export interface Drawn {
  readonly component: Basket;
  readonly element: HTMLElement;
  /** Draws what has changed, as whenStable() lets happen in a test. */
  readonly draw: () => void;
}

/** inside.spec.ts: call the method, read the field. */
export function looksInside({ component }: Drawn): boolean {
  component.add();
  return component.count() === 1;
}

/** basket.spec.ts: press the button, read the screen. */
export function looksAtTheScreen({ element, draw }: Drawn): boolean {
  element.querySelector('button')!.click();
  draw();
  return element.querySelector('p')!.textContent === 'In your basket: 1';
}
