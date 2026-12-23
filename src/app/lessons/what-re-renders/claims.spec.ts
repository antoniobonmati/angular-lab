// What the lesson says about rendering, checked against the installed version.
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  input,
  NgZone,
  signal,
  ɵNoopNgZone as NoopNgZone,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

/** Which templates ran. A Set, so the second pass of development mode counts once. */
const ran = new Set<string>();

@Component({ selector: 'app-score', template: '{{ mark() }}{{ score().points }}' })
class Score {
  readonly score = input.required<{ points: number }>();
  protected mark(): string {
    ran.add('Score');
    return '';
  }
}

@Component({
  selector: 'app-eager',
  // The test of what Eager does.
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ mark() }}',
})
class Eager {
  protected mark(): string {
    ran.add('Eager');
    return '';
  }
}

@Component({
  imports: [Eager, Score],
  template: '{{ mark() }}{{ plain }} {{ count() }}<app-score [score]="score()" /><app-eager />',
})
class Board {
  readonly view = inject(ChangeDetectorRef);
  readonly score = signal({ points: 1 });
  readonly count = signal(0);
  plain = 'old';
  protected mark(): string {
    ran.add('Board');
    return '';
  }
}

async function board(): Promise<ComponentFixture<Board>> {
  const fixture = TestBed.createComponent(Board);
  await fixture.whenStable();
  ran.clear();
  return fixture;
}

describe('What makes a component re-render?: in depth', () => {
  it('has no Zone.js to notice things by itself', () => {
    expect(TestBed.inject(NgZone)).toBeInstanceOf(NoopNgZone);
  });

  it('does not notice a plain field that changes, until something notifies it', async () => {
    const fixture = await board();

    fixture.componentInstance.plain = 'new';
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('old');
    expect([...ran]).toEqual([]);

    fixture.componentInstance.view.markForCheck();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('new');
  });

  it('does not run a child whose input object was only mutated', async () => {
    const fixture = await board();
    const component = fixture.componentInstance;

    component.score().points = 2;
    component.count.set(1);
    await fixture.whenStable();

    expect([...ran].sort()).toEqual(['Board', 'Eager']);
    expect(fixture.nativeElement.textContent).toContain('1');
    expect(fixture.nativeElement.querySelector('app-score').textContent).toBe('1');
  });

  it('runs the child for a new object', async () => {
    const fixture = await board();

    fixture.componentInstance.score.set({ points: 2 });
    await fixture.whenStable();

    expect([...ran].sort()).toEqual(['Board', 'Eager', 'Score']);
    expect(fixture.nativeElement.querySelector('app-score').textContent).toBe('2');
  });

  it('renders nothing when a signal is set to the value it has', async () => {
    const fixture = await board();

    fixture.componentInstance.count.set(0);
    await fixture.whenStable();

    expect([...ran]).toEqual([]);
  });

  it('renders once for several changes made in one go', async () => {
    let passes = 0;

    @Component({ template: '{{ read() }}' })
    class Counter {
      readonly count = signal(0);
      protected read(): number {
        const value = this.count();
        if (value) passes++;
        return value;
      }
    }

    const fixture = TestBed.createComponent(Counter);
    await fixture.whenStable();
    fixture.componentInstance.count.set(1);
    fixture.componentInstance.count.set(2);
    fixture.componentInstance.count.set(3);
    expect(fixture.nativeElement.textContent).toBe('0');
    await fixture.whenStable();

    expect(passes).toBe(1);
    expect(fixture.nativeElement.textContent).toBe('3');
  });
});
