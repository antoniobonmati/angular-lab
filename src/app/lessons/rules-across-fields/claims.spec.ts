// What the lesson says about rules, checked against the installed version.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  applyWhen,
  disabled,
  form,
  FormField,
  hidden,
  readonly,
  required,
  requiredError,
  SchemaFn,
  submit,
  validate,
  validateStandardSchema,
  validateTree,
} from '@angular/forms/signals';

const make = <T>(start: T, schema: SchemaFn<T>) => {
  const model = signal(start);
  const tree = TestBed.runInInjectionContext(() => form(model, schema));
  return { model, tree };
};

const mismatch = { kind: 'mismatch', message: 'The passwords differ' };

describe('Rules that depend on another field: in depth', () => {
  it('runs a rule again when another field it read changes', () => {
    const { tree } = make({ password: 'a', repeat: 'a' }, (path) => {
      validate(path.repeat, ({ value, valueOf }) =>
        value() === valueOf(path.password) ? undefined : mismatch,
      );
    });
    expect(tree.repeat().errors()).toEqual([]);

    tree.password().value.set('b');

    expect(tree.repeat().errors()[0].kind).toBe('mismatch');
    expect(tree.password().errors()).toEqual([]);
    expect(tree().errorSummary().length).toBe(1);
    expect(tree().errors()).toEqual([]);
    expect(tree().valid()).toBe(false);
  });

  it('runs a rule again when a signal outside the form changes', () => {
    const limit = signal(3);
    const { tree } = make({ seats: 5 }, (path) => {
      validate(path.seats, ({ value }) => (value() > limit() ? { kind: 'full' } : undefined));
    });
    expect(tree.seats().invalid()).toBe(true);

    limit.set(10);

    expect(tree.seats().invalid()).toBe(false);
  });

  it('skips the rules of a field that is disabled, hidden or read only', () => {
    for (const rule of [disabled, hidden, readonly]) {
      const off = signal(true);
      const { tree } = make({ address: '' }, (path) => {
        required(path.address);
        rule(path.address, { when: () => off() });
      });

      expect([tree.address().errors(), tree().valid()]).toEqual([[], true]);
      off.set(false);
      expect(tree().valid()).toBe(false);
    }
  });

  it('counts false as empty for required, but not 0 or an empty list', () => {
    const { tree } = make({ accept: false, seats: 0, tags: [] as string[] }, (path) => {
      required(path.accept);
      required(path.seats);
      required(path.tags);
    });

    expect(tree.accept().invalid()).toBe(true);
    expect(tree.seats().invalid()).toBe(false);
    expect(tree.tags().invalid()).toBe(false);
  });

  it('adds a whole group of rules only while applyWhen() says so', () => {
    const { tree } = make({ post: false, zip: '' }, (path) => {
      applyWhen(
        path,
        ({ value }) => value().post,
        (posted) => required(posted.zip),
      );
    });
    expect(tree.zip().required()).toBe(false);

    tree.post().value.set(true);

    expect(tree.zip().required()).toBe(true);
    expect(tree.zip().invalid()).toBe(true);
  });

  it('lets validateTree() put an error on another field', () => {
    const { tree } = make({ from: 2, to: 1 }, (path) => {
      validateTree(path, ({ value, fieldTree }) =>
        value().to >= value().from
          ? undefined
          : { ...requiredError(), kind: 'order', fieldTree: fieldTree.to },
      );
    });

    expect(tree.to().errors()[0].kind).toBe('order');
    expect(tree().errors()).toEqual([]);
  });

  it('can say why a field is disabled', () => {
    const { tree } = make({ address: '' }, (path) => {
      disabled(path.address, { when: () => 'Pick “Send by post” first' });
    });

    expect(tree.address().disabledReasons()[0].message).toBe('Pick “Send by post” first');
  });

  it('accepts a Standard Schema, the shape zod and others share', () => {
    const { tree } = make({ code: 'x' }, (path) => {
      validateStandardSchema(path, {
        '~standard': {
          version: 1,
          vendor: 'test',
          validate: (value) =>
            (value as { code: string }).code.length > 1
              ? { value: value as { code: string } }
              : { issues: [{ message: 'Too short', path: ['code'] }] },
        },
      });
    });

    expect(tree.code().errors()[0].message).toBe('Too short');
  });

  it('marks everything touched on submit, and runs the action only when valid', async () => {
    const { tree } = make({ name: '' }, (path) => required(path.name));
    let sent = 0;
    const action = async () => {
      sent++;
      return { fieldTree: tree.name, kind: 'server', message: 'Taken' };
    };

    expect(await submit(tree, action)).toBe(false);
    expect([sent, tree.name().touched()]).toEqual([0, true]);

    tree.name().value.set('Ada');
    expect(await submit(tree, action)).toBe(false);
    expect([sent, tree.name().errors()[0].message]).toEqual([1, 'Taken']);

    // The server's error goes away when the field it is on changes.
    tree.name().value.set('Grace');
    expect(tree.name().errors()).toEqual([]);
  });

  it('focuses the control of a field, which is how to reach the first mistake', async () => {
    @Component({
      imports: [FormField],
      template: '<input [formField]="tree.name" /><input [formField]="tree.city" />',
    })
    class Page {
      readonly model = signal({ name: 'Ada', city: '' });
      readonly tree = form(this.model, (path) => {
        required(path.name);
        required(path.city);
      });
    }

    const fixture = TestBed.createComponent(Page);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();

    fixture.componentInstance.tree().errorSummary()[0].fieldTree().focusBoundControl();

    expect(document.activeElement).toBe(fixture.nativeElement.querySelectorAll('input')[1]);
    fixture.nativeElement.remove();
  });
});
