import { TestBed } from '@angular/core/testing';
import { Greeting, Names } from './greeting';

describe('Greeting', () => {
  it('greets the name the test gives', async () => {
    const names: Names = { current: () => 'Test' };
    TestBed.overrideComponent(Greeting, {
      set: { providers: [{ provide: Names, useValue: names }] },
    });
    const fixture = TestBed.createComponent(Greeting);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toBe('Hello, Test');
  });
});
