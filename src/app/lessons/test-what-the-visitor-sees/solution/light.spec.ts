import { TestBed } from '@angular/core/testing';
import { Light } from './light';

describe('Light', () => {
  it('turns on when the button is pressed', async () => {
    const fixture = TestBed.createComponent(Light);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.querySelector('p')?.textContent).toBe('The light is off.');

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelector('p')?.textContent).toBe('The light is on.');
  });
});
