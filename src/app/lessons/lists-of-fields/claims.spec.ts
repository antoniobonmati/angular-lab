// What the lesson says about arrays in forms, checked against the installed version.
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  applyEach,
  form,
  minLength,
  required,
  SchemaFn,
  validate,
  validateTree,
} from '@angular/forms/signals';

const make = <T>(start: T, schema: SchemaFn<T>) => {
  const model = signal(start);
  const tree = TestBed.runInInjectionContext(() => form(model, schema));
  return { model, tree };
};

const party = () =>
  make({ guests: [{ name: 'Ada' }, { name: '' }, { name: 'Linus' }] }, (path) => {
    applyEach(path.guests, (guest) => required(guest.name));
  });

describe('Lists of fields: in depth', () => {
  it('moves the field with its object when an earlier one is removed', () => {
    const { model, tree } = party();
    const second = tree.guests[1];
    second.name().markAsTouched();

    model.update(({ guests }) => ({ guests: guests.slice(1) }));

    expect(tree.guests.length).toBe(2);
    expect(tree.guests[0]).toBe(second);
    expect(tree.guests[0].name().touched()).toBe(true);
    expect(tree.guests[0]().keyInParent()).toBe('0');
  });

  it('keeps the field for a spread copy, and makes a new one for a rebuilt object', () => {
    const { model, tree } = party();
    tree.guests[1].name().markAsTouched();

    model.update(({ guests }) => ({ guests: guests.map((guest) => ({ ...guest })) }));
    expect(tree.guests[1].name().touched()).toBe(true);

    model.update(({ guests }) => ({ guests: guests.map(({ name }) => ({ name })) }));
    expect(tree.guests[1].name().touched()).toBe(false);
  });

  it('knows plain strings only by their position', () => {
    const { model, tree } = make({ guests: ['Ada', '', 'Linus'] }, (path) => {
      applyEach(path.guests, (guest) => required(guest));
    });
    const second = tree.guests[1];
    second().markAsTouched();

    model.update(({ guests }) => ({ guests: guests.slice(1) }));

    expect(tree.guests[1]).toBe(second);
    expect([second().value(), second().touched()]).toEqual(['Linus', true]);
    expect([tree.guests[0]().value(), tree.guests[0]().touched()]).toEqual(['', false]);
  });

  it('gives the rules of applyEach() to items added later', () => {
    const { model, tree } = party();

    model.update(({ guests }) => ({ guests: [...guests, { name: '' }] }));

    expect(tree.guests[3].name().errors()[0].kind).toBe('required');
  });

  it('tells a rule of an item its position', () => {
    const { tree } = make({ guests: [{ name: 'Ada' }, { name: '' }] }, (path) => {
      applyEach(path.guests, (guest) => {
        required(guest.name);
        validate(guest, ({ index }) => (index() > 0 ? { kind: 'extra' } : undefined));
      });
    });

    expect(tree.guests[0]().errors()).toEqual([]);
    expect(tree.guests[1]().errors()[0].kind).toBe('extra');
  });

  it('passes required on an empty list, so ask for a length', () => {
    const { model, tree } = make({ guests: [] as string[] }, (path) => {
      required(path.guests);
    });
    expect(tree().valid()).toBe(true);
    expect(model().guests).toEqual([]);

    const counted = make({ guests: [] as string[] }, (path) => {
      minLength(path.guests, 1);
    });
    expect(counted.tree.guests().errors()[0].kind).toBe('minLength');
  });

  it('lets one rule on the list mark the item that repeats a name', () => {
    const { tree } = make({ guests: [{ name: 'Ada' }, { name: 'Ada' }] }, (path) => {
      validateTree(path.guests, ({ value, fieldTree }) =>
        value().flatMap((guest, index) =>
          value().findIndex((other) => other.name === guest.name) < index
            ? [{ kind: 'twice', fieldTree: fieldTree[index].name }]
            : [],
        ),
      );
    });

    expect(tree.guests[0].name().errors()).toEqual([]);
    expect(tree.guests[1].name().errors()[0].kind).toBe('twice');
  });
});
