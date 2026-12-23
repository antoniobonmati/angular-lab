/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, inject, Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { MoveTheDataIntoAService } from './move-the-data-into-a-service';
import { GuestList } from './guest-list';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/move-the-data-into-a-service/${file}`, 'utf8').trim();

const slug = 'move-the-data-into-a-service';

async function render() {
  const fixture = TestBed.createComponent(MoveTheDataIntoAService);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    fixture,
    host,
    click,
    press: async (name: string) => {
      [...host.querySelectorAll<HTMLButtonElement>('[stage] button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
      await fixture.whenStable();
    },
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict: () => host.querySelector('.why h2')?.textContent?.trim() ?? '',
    done: () => TestBed.inject(Progress).isDone(slug),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((code) =>
        code.textContent?.trim(),
      ),
  };
}

const names = ['Ana', 'Ben'];

let made = 0;

@Service()
class Counted {
  constructor() {
    made++;
  }
}

class Unmarked {}

@Component({ selector: 'app-asks-late', template: '' })
class AsksLate {
  ask() {
    return inject(Counted);
  }
}

@Component({ selector: 'app-asks-for-unmarked', template: '' })
class AsksForUnmarked {
  readonly value = inject(Unmarked);
}

@Component({ selector: 'app-asks-for-counted', template: '' })
class AsksForCounted {
  readonly value = inject(Counted);
}

describe('Move the data into a service', () => {
  afterEach(() => localStorage.clear());

  const parts = async () => {
    const lesson = await render();
    return {
      ...lesson,
      // The demo presses its buttons one render at a time.
      run: async () => {
        await lesson.run();
        await vi.waitFor(() => expect(lesson.verdict()).not.toBe(''));
      },
      guests: () => lesson.text('[stage] li'),
      toggle: () => lesson.click('.switch input'),
    };
  };

  it('forgets the guest with the list in the component, and saves progress', async () => {
    const lesson = await parts();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.guests()).toEqual(names);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.guests()).toEqual(names);
    expect(lesson.host.querySelector('[stage] app-guests-in-component')).not.toBeNull();
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    // The visitor can do the same by hand.
    await lesson.press('Add a guest');
    expect(lesson.guests()).toEqual([...names, 'Guest 3']);
    await lesson.press('Close the list');
    expect(lesson.guests()).toEqual([]);
    await lesson.press('Open the list');
    expect(lesson.guests()).toEqual(names);
  });

  it('keeps the guest with the list in a service, after a new prediction', async () => {
    const lesson = await parts();
    await lesson.predict(2);
    await lesson.run();

    await lesson.toggle();
    expect(lesson.verdict()).toBe('');
    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(3);
    await lesson.run();

    expect(lesson.host.querySelector('[stage] app-guests-from-service')).not.toBeNull();
    expect(lesson.guests()).toEqual([...names, 'Guest 3']);
    expect(lesson.verdict()).toBe('Right: 3.');

    // Each run starts from the same two names.
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 3.');
    expect(TestBed.inject(GuestList).names()).toEqual([...names, 'Guest 3']);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await parts();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. It shows 2.');
  });

  it('starts from two names again when the visitor comes back', async () => {
    TestBed.inject(GuestList).add();
    const lesson = await parts();

    await lesson.toggle();

    expect(lesson.guests()).toEqual(names);
  });

  it('shows the code of the version that is on the stage, and of the service', async () => {
    const lesson = await parts();
    expect(lesson.code('[setup]')).toEqual([source('guests-in-component.ts')]);
    expect(lesson.code('.code')).toEqual([
      source('guest-list.ts'),
      source('guests-from-service.ts'),
    ]);

    await lesson.toggle();

    expect(lesson.code('[setup]')).toEqual([source('guests-from-service.ts')]);
  });

  it('makes a service when something first asks for it', async () => {
    made = 0;
    TestBed.createComponent(AsksLate);
    expect(made).toBe(0);

    TestBed.createComponent(AsksForCounted);

    expect(made).toBe(1);
  });

  it('refuses inject() in a method that runs later', () => {
    const fixture = TestBed.createComponent(AsksLate);

    expect(() => fixture.componentInstance.ask()).toThrowError(/NG0203/);
  });

  it('does not find a class that has no @Service()', () => {
    expect(() => TestBed.createComponent(AsksForUnmarked)).toThrowError(/NG0201/);
  });
});
