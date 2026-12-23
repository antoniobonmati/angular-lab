// What the lesson says about measuring, checked against the installed version.
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

const calls = { eager: 0, onPush: 0 };

// The strategy that checks every time, to show what the extra pass reaches.
@Component({
  selector: 'app-eager',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ label() }}',
})
class Eager {
  protected label(): string {
    calls.eager++;
    return 'x';
  }
}

@Component({ selector: 'app-on-push', template: '{{ label() }}' })
class OnPush {
  protected label(): string {
    calls.onPush++;
    return 'x';
  }
}

describe('Find what is slow first: claims', () => {
  it('can run a method in a template a second time in development', async () => {
    // The extra pass reaches a component that is checked every time: its method runs twice.
    await TestBed.createComponent(Eager).whenStable();
    expect(calls.eager).toBe(2);

    // A component with the default strategy that is up to date is left alone.
    await TestBed.createComponent(OnPush).whenStable();
    expect(calls.onPush).toBe(1);
  });

  it('runs a computed again only when a signal it read changes', () => {
    let calls = 0;
    const price = signal(2);
    const other = signal('a');
    const label = computed(() => {
      calls++;
      return `${price()} €`;
    });

    label();
    other.set('b');
    label();
    expect(calls).toBe(1);

    price.set(3);
    expect(label()).toBe('3 €');
    expect(calls).toBe(2);
  });
});
