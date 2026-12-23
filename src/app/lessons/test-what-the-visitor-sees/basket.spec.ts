import { TestBed } from '@angular/core/testing';
import { Basket } from './basket';

describe('Basket', () => {
  it('shows what the button added', async () => {
    const fixture = TestBed.createComponent(Basket);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelector('p')?.textContent).toBe('In your basket: 1');
  });
});
