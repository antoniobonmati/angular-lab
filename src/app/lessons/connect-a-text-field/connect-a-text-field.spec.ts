/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { Progress } from '../../progress';
import { ConnectATextField } from './connect-a-text-field';

const slug = 'connect-a-text-field';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  const fixture = TestBed.createComponent(ConnectATextField);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why h2')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    fixture,
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    done: () => TestBed.inject(Progress).isDone(slug),
    box: () => host.querySelector<HTMLInputElement>('[stage] input:not([type="checkbox"])'),
    type: async (value: string) => {
      const box = host.querySelector<HTMLInputElement>('[stage] input:not([type="checkbox"])')!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((el) =>
        el.textContent?.trim(),
      ),
  };
}

@Component({ template: '' })
class Holder {
  readonly model = signal({ name: '' });
  readonly signup = form(this.model);
}

describe('Connect a text field', () => {
  afterEach(() => localStorage.clear());

  it('keeps the signal empty while the box is not connected, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(3);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. It holds 0.');
    expect(lesson.box()?.value).toBe('Ada');
    expect(lesson.text('[stage] .held')).toEqual(['name is “”, letters: 0']);
    expect(lesson.done()).toBe(true);

    await lesson.click('[stage] button');
    expect(lesson.text('[stage] .held')).toEqual(['name is “Grace”, letters: 5']);
    expect(lesson.box()?.value).toBe('Ada');

    await lesson.run();
    expect(lesson.verdict()).toBe('You said 3. It holds 0.');
  });

  it('follows the box both ways once it is connected, after a new prediction', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 0.');

    await lesson.click('.switch input');
    expect(lesson.verdict()).toBe('');
    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('Right: 3.');
    expect(lesson.text('[stage] .held')).toEqual(['name is “Ada”, letters: 3']);
    await lesson.type('Linus');
    expect(lesson.text('[stage] .held')).toEqual(['name is “Linus”, letters: 5']);
    await lesson.click('[stage] button');
    expect(lesson.box()?.value).toBe('Grace');
    const label = lesson.host.querySelector<HTMLLabelElement>('[stage] label')!;
    expect(label.control).toBe(lesson.box());
  });

  it('shows the code of the version that is on the stage', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('plain-name.ts')]);

    await lesson.click('.switch input');

    expect(lesson.code('[setup]')).toEqual([code('connected-name.ts')]);
  });

  it('writes a new object into your signal', () => {
    const holder = TestBed.createComponent(Holder).componentInstance;
    const before = holder.model();

    holder.signup.name().value.set('Ada');

    expect(holder.model()).toEqual({ name: 'Ada' });
    expect(holder.model()).not.toBe(before);
  });

  it('has a field only for a property that has a value', () => {
    TestBed.runInInjectionContext(() => {
      const model = signal({ name: '', nickname: undefined as string | undefined });
      const fields = form(model);

      expect(fields.name).toBeDefined();
      expect(fields.nickname).toBeUndefined();
      // @ts-expect-error: TypeScript knows which fields there are.
      expect(fields.nmae).toBeUndefined();
    });
  });
});
