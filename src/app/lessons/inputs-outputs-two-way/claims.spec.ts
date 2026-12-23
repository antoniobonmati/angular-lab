// What the lesson says about models, inputs and outputs, checked against the installed version.
import {
  booleanAttribute,
  Component,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

@Component({ selector: 'app-dial', template: '{{ level() }}' })
class Dial {
  readonly level = model(1);
  readonly compact = input(false, { transform: booleanAttribute });
  readonly draft = linkedSignal(() => this.level());
}

@Component({
  imports: [Dial],
  template: '<app-dial [level]="level()" compact />',
})
class OneWay {
  readonly level = signal(1);
  readonly dial = viewChild.required(Dial);
}

@Component({
  imports: [Dial],
  template: '<app-dial [(level)]="level" />',
})
class TwoWay {
  readonly level = signal(1);
  readonly dial = viewChild.required(Dial);
}

async function mount<T>(host: new () => T): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(host);
  await fixture.whenStable();
  return fixture;
}

describe('Inputs, outputs and two-way values: in depth', () => {
  it('keeps a write of the child in the child when the binding is one-way', async () => {
    const fixture = await mount(OneWay);
    const page = fixture.componentInstance;

    page.dial().level.set(7);
    await fixture.whenStable();

    expect(page.level()).toBe(1);
    expect(page.dial().level()).toBe(7);

    page.level.set(2);
    await fixture.whenStable();
    expect(page.dial().level()).toBe(2);
  });

  it('writes up at once, and down when the parent renders', async () => {
    const fixture = await mount(TwoWay);
    const page = fixture.componentInstance;

    page.dial().level.set(4);
    expect(page.level()).toBe(4);

    page.level.set(9);
    expect(page.dial().level()).toBe(4);
    await fixture.whenStable();
    expect(page.dial().level()).toBe(9);
  });

  it('turns a bare attribute into true with booleanAttribute', async () => {
    const fixture = await mount(OneWay);

    expect(fixture.componentInstance.dial().compact()).toBe(true);
  });

  it('keeps an edit of a linkedSignal copy local, until the value changes', async () => {
    const fixture = await mount(TwoWay);
    const page = fixture.componentInstance;

    page.dial().draft.set(8);
    await fixture.whenStable();
    expect([page.level(), page.dial().level(), page.dial().draft()]).toEqual([1, 1, 8]);

    page.level.set(3);
    await fixture.whenStable();
    expect(page.dial().draft()).toBe(3);
  });

  it('calls the listeners of an output during emit, and ignores an emit after destroy', async () => {
    @Component({ selector: 'app-bell', template: '' })
    class Bell {
      readonly rang = output<string>();
    }
    const fixture = await mount(Bell);
    const bell = fixture.componentInstance;
    const heard: string[] = [];
    bell.rang.subscribe((value) => heard.push(value));

    bell.rang.emit('once');
    expect(heard).toEqual(['once']);

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => void 0);
    fixture.destroy();
    bell.rang.emit('late');
    expect(heard).toEqual(['once']);
    expect(String(warn.mock.calls[0]?.[0])).toContain('NG0953');
    warn.mockRestore();
  });

  it('has no value for a required input in the constructor', () => {
    let thrown = '';

    @Component({ selector: 'app-needy', template: '' })
    class Needy {
      readonly name = input.required<string>();
      constructor() {
        // Read through a method: written here directly, the compiler refuses it (NG8118).
        try {
          this.read();
        } catch (error) {
          thrown = String(error);
        }
      }
      private read(): string {
        return this.name();
      }
    }

    TestBed.createComponent(Needy);

    expect(thrown).toContain('NG0950');
  });
});
