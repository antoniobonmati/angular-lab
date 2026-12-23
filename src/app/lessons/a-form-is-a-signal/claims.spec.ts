// What the lesson says about form(), checked against the installed version.
import { Component, Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, maxLength, required } from '@angular/forms/signals';

const START = { name: 'Ada', age: 36 as number | null, nickname: undefined as string | undefined };

@Component({
  imports: [FormField],
  template: `
    <input class="name" [formField]="profile.name" />
    <input class="age" type="number" [formField]="profile.age" />
  `,
})
class Profile {
  readonly model = signal(START);
  readonly profile = form(this.model, (path) => {
    required(path.name);
    maxLength(path.name, 20);
  });
}

async function profile() {
  const fixture = TestBed.createComponent(Profile);
  await fixture.whenStable();
  const input = (name: string) =>
    fixture.nativeElement.querySelector(`.${name}`) as HTMLInputElement;
  const type = async (name: string, value: string) => {
    input(name).value = value;
    input(name).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  return { fixture, component: fixture.componentInstance, input, type };
}

describe('A form is a signal: in depth', () => {
  it('writes into your signal, with a new object each time', async () => {
    const { component } = await profile();
    const before = component.model();

    component.profile.name().value.set('Grace');

    expect(component.model().name).toBe('Grace');
    expect(component.model()).not.toBe(before);
    expect(before.name).toBe('Ada');
    component.model.set({ ...START, name: 'Linus' });
    expect(component.profile.name().value()).toBe('Linus');
  });

  it('keeps the same field while its value changes', async () => {
    const { component, type } = await profile();
    const field = component.profile.name;

    await type('name', 'Grace');

    expect(component.profile.name).toBe(field);
  });

  it('has no field for a property that is undefined', async () => {
    const { component } = await profile();

    expect(component.profile.nickname).toBeUndefined();
  });

  it('is dirty only when the visitor changed it, and touched when they leave', async () => {
    const { component, input, type, fixture } = await profile();
    const name = component.profile.name;

    name().value.set('Grace');
    await fixture.whenStable();
    expect([name().dirty(), name().touched()]).toEqual([false, false]);
    expect(input('name').value).toBe('Grace');

    await type('name', 'Linus');
    expect([name().dirty(), name().touched()]).toEqual([true, false]);
    expect(component.profile().dirty()).toBe(true);

    input('name').dispatchEvent(new Event('blur'));
    expect(name().touched()).toBe(true);
  });

  it('keeps the value on reset(), unless you give it one', async () => {
    const { component, type } = await profile();
    await type('name', 'Grace');

    component.profile().reset();
    expect([component.model().name, component.profile.name().dirty()]).toEqual(['Grace', false]);

    component.profile().reset(START);
    expect(component.model()).toEqual(START);
  });

  it('puts the rules on the input as native attributes', async () => {
    const { input, component } = await profile();

    expect(input('name').required).toBe(true);
    expect(input('name').getAttribute('maxlength')).toBe('20');
    expect(input('name').name).toBe(component.profile.name().name());
    expect(input('name').name).not.toBe('');
  });

  it('reads an empty number box as null', async () => {
    const { component, type } = await profile();

    await type('age', '');

    expect(component.model().age).toBeNull();
  });

  it('needs an injection context, or an injector', () => {
    const model = signal({ name: '' });

    expect(() => form(model)).toThrow(/NG0203/);
    expect(
      form(model, { injector: TestBed.inject(Injector) })
        .name()
        .value(),
    ).toBe('');
  });
});
