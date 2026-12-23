// What the lesson says about computed(), checked against the installed version.
import { computed, signal, untracked } from '@angular/core';

describe('When does a computed run again?: in depth', () => {
  it('never runs while nobody reads it, and runs once for many changes', () => {
    const price = signal(1);
    let runs = 0;
    const doubled = computed(() => {
      runs++;
      return price() * 2;
    });

    price.set(2);
    price.set(3);
    expect(runs).toBe(0);

    expect([doubled(), doubled()]).toEqual([6, 6]);
    expect(runs).toBe(1);
  });

  it('depends only on what its last run read', () => {
    const detailed = signal(false);
    const price = signal(10);
    let runs = 0;
    const label = computed(() => {
      runs++;
      return detailed() ? `Tea ${price()}` : 'Tea';
    });

    expect(label()).toBe('Tea');
    price.set(11);
    expect(label()).toBe('Tea');
    expect(runs).toBe(1);

    detailed.set(true);
    expect(label()).toBe('Tea 11');
    price.set(12);
    expect(label()).toBe('Tea 12');
    expect(runs).toBe(3);
  });

  it('does not run again when the signal is set to the value it has', () => {
    const items = signal(['Tea']);
    let runs = 0;
    const count = computed(() => {
      runs++;
      return items().length;
    });
    expect(count()).toBe(1);

    items().push('Bread');
    items.set(items());

    expect(count()).toBe(1);
    expect(runs).toBe(1);
  });

  it('stops the change where the result is equal, and `equal` says what equal means', () => {
    const total = signal(40);
    let runs = 0;
    const byObject = computed(() => ({ free: total() >= 30 }));
    const byField = computed(() => ({ free: total() >= 30 }), {
      equal: (a, b) => a.free === b.free,
    });
    const reader = (source: typeof byObject) =>
      computed(() => {
        runs++;
        return source().free;
      });
    const ofObject = reader(byObject);
    const ofField = reader(byField);
    ofObject();
    ofField();
    runs = 0;

    total.set(41);
    ofField();
    expect(runs).toBe(0);
    ofObject();
    expect(runs).toBe(1);
  });

  it('does not depend on what it reads inside untracked()', () => {
    const name = signal('Tea');
    const currency = signal('EUR');
    const label = computed(() => `${name()} ${untracked(currency)}`);
    expect(label()).toBe('Tea EUR');

    currency.set('USD');
    expect(label()).toBe('Tea EUR');

    name.set('Bread');
    expect(label()).toBe('Bread USD');
  });

  it('never shows a mix of old and new values', () => {
    const count = signal(1);
    const double = computed(() => count() * 2);
    const triple = computed(() => count() * 3);
    const seen: string[] = [];
    const both = computed(() => {
      const value = `${double()}/${triple()}`;
      seen.push(value);
      return value;
    });
    both();

    count.set(2);
    both();

    expect(seen).toEqual(['2/3', '4/6']);
  });

  it('refuses to write a signal', () => {
    const other = signal(0);
    const writes = computed(() => other.set(1));

    expect(() => writes()).toThrow(/NG0600/);
    expect(other()).toBe(0);
  });

  it('keeps an error like a result, until something it read changes', () => {
    const text = signal('nope');
    let runs = 0;
    const parsed = computed<unknown>(() => {
      runs++;
      return JSON.parse(text());
    });

    expect(() => parsed()).toThrow(SyntaxError);
    expect(() => parsed()).toThrow(SyntaxError);
    expect(runs).toBe(1);

    text.set('1');
    expect(parsed()).toBe(1);
  });
});
