// What the lesson says about linkedSignal(), checked against the installed version.
import { computed, linkedSignal, signal, untracked } from '@angular/core';

describe('A choice that resets when its list changes: in depth', () => {
  it('can be written, and goes back to the computation when the source changes', () => {
    const list = signal(['Post', 'Courier']);
    const chosen = linkedSignal(() => list()[0]);
    chosen.set('Courier');
    expect(chosen()).toBe('Courier');

    list.set(['Post', 'Courier']);

    expect(chosen()).toBe('Post');
    expect('set' in computed(() => list()[0])).toBe(false);
  });

  it('hands the computation the last source and value, and nothing the first time', () => {
    const list = signal(['Post']);
    const seen: unknown[] = [];
    const chosen = linkedSignal<string[], string>({
      source: list,
      computation: (options, previous) => {
        seen.push(previous);
        return options[0];
      },
    });
    chosen();
    chosen.set('Courier');

    list.set(['Pickup']);
    chosen();

    expect(seen).toEqual([undefined, { source: ['Post'], value: 'Courier' }]);
  });

  it('computes when read, so a source nobody read is never seen', () => {
    const list = signal(['Post']);
    const sources: string[] = [];
    const chosen = linkedSignal<string[], string>({
      source: list,
      computation: (options, previous) => {
        if (previous) sources.push(previous.source[0]);
        return options[0];
      },
    });
    chosen();

    list.set(['Courier']);
    list.set(['Pickup']);
    expect(sources).toEqual([]);
    chosen();

    expect(sources).toEqual(['Post']);
  });

  it('keeps a value set right after the source changed, before anybody read it', () => {
    const list = signal(['Post', 'Courier']);
    const chosen = linkedSignal(() => list()[0]);
    chosen();

    list.set(['Pickup', 'Drone']);
    chosen.set('Drone');

    expect(chosen()).toBe('Drone');
  });

  it('keeps the choice while a narrower source stays equal', () => {
    const country = signal({ code: 'ES', label: 'Spain' });
    const code = computed(() => country().code);
    const chosen = linkedSignal({ source: code, computation: () => 'first' });
    chosen.set('second');

    country.set({ code: 'ES', label: 'España' });
    expect(chosen()).toBe('second');

    country.set({ code: 'PT', label: 'Portugal' });
    expect(chosen()).toBe('first');
  });

  it('also resets for a signal the computation reads, unless it is untracked', () => {
    const list = signal(['Post']);
    const fallback = signal('none');
    const chosen = linkedSignal({ source: list, computation: () => fallback() });
    const guarded = linkedSignal({ source: list, computation: () => untracked(fallback) });
    chosen.set('Courier');
    guarded.set('Courier');

    fallback.set('other');

    expect(chosen()).toBe('other');
    expect(guarded()).toBe('Courier');
  });
});
