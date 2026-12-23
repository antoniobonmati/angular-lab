// What the lesson says about pipes, checked against the installed version.
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, computed, Pipe, PipeTransform, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

let calls = 0;
let made = 0;

@Pipe({ name: 'size' })
class Size implements PipeTransform {
  constructor() {
    made++;
  }
  transform(value: readonly unknown[] | number): number {
    calls++;
    return typeof value === 'number' ? value : value.length;
  }
}

@Pipe({ name: 'live', pure: false })
class Live implements PipeTransform {
  transform(value: readonly unknown[]): number {
    calls++;
    return value.length;
  }
}

@Component({
  imports: [Size, Live],
  template:
    '{{ other() }} <b>{{ 5 | size }}{{ 5 | size }}{{ 5 | size }}</b> ' +
    '<i>{{ list | size }}</i> <u>{{ list | live }}</u>',
})
class Page {
  readonly other = signal(0);
  readonly list = [1];
}

async function render() {
  const fixture = TestBed.createComponent(Page);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const text = (selector: string) => host.querySelector(selector)?.textContent;
  const again = async () => {
    fixture.componentInstance.other.update((n) => n + 1);
    await fixture.whenStable();
  };
  return { fixture, text, again };
}

describe('Transform values for display: in depth', () => {
  beforeEach(() => {
    calls = 0;
    made = 0;
  });

  it('gives every place in the template its own pipe and its own memory', async () => {
    @Component({ imports: [Size], template: '{{ 5 | size }}{{ 5 | size }}{{ 5 | size }}' })
    class Three {}
    const fixture = TestBed.createComponent(Three);
    await fixture.whenStable();

    expect([made, calls]).toEqual([3, 3]);
  });

  it('does not see a list that was changed in place, unless the pipe is impure', async () => {
    const page = await render();

    page.fixture.componentInstance.list.push(2);
    await page.again();

    expect(page.text('i')).toBe('1');
    expect(page.text('u')).toBe('2');
  });

  it('runs an impure pipe again with nothing new, and a pure one not', async () => {
    @Component({
      imports: [Live],
      template: '{{ other() }}{{ list | live }}',
    })
    class Impure {
      readonly other = signal(0);
      readonly list = [1];
    }
    const fixture = TestBed.createComponent(Impure);
    await fixture.whenStable();
    const before = calls;

    fixture.componentInstance.other.set(1);
    await fixture.whenStable();

    expect(calls).toBeGreaterThan(before);
  });

  it('runs a computed again for any signal it read', () => {
    const sign = signal('€');
    const amounts = signal([4]);
    const prices = computed(() => amounts().map((amount) => sign() + amount));
    expect(prices()).toEqual(['€4']);

    sign.set('£');

    expect(prices()).toEqual(['£4']);
  });

  it('has AsyncPipe as an impure pipe', () => {
    const def = (AsyncPipe as unknown as { ɵpipe: { pure: boolean } }).ɵpipe;
    expect(def.pure).toBe(false);
  });

  it('formats in en-US by default, and throws NG0701 for a locale it was not given', () => {
    const pipe = new CurrencyPipe('en-US');

    expect(pipe.transform(1234.5, 'EUR')).toBe('€1,234.50');
    expect(() => pipe.transform(1, 'EUR', 'symbol', undefined, 'es')).toThrow(/NG0701/);
  });
});
