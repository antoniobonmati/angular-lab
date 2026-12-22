import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { StyleItFromTheOutside } from './style-it-from-the-outside';

const slug = 'style-it-from-the-outside';

async function render() {
  const fixture = TestBed.createComponent(StyleItFromTheOutside);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    variable: () => click('[setup] input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    // The border each tag really has, as the style engine computes it.
    edges: () =>
      [...host.querySelectorAll('.demo .label')].map(
        (label) => getComputedStyle(label).borderTopWidth,
      ),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Style it from the outside', () => {
  afterEach(() => localStorage.clear());

  it('shows three plain tags and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.edges()).toEqual(['1px', '1px', '1px']);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('changes no tag when the page targets the class inside the tag', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 0.');
    expect(lesson.edges()).toEqual(['1px', '1px', '1px']);
  });

  it('changes all three when the tag offers a CSS variable', async () => {
    const lesson = await render();
    await lesson.variable();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.edges()).toEqual(['4px', '4px', '4px']);
  });

  it('asks for a new prediction, with plain tags, when the switch changes', async () => {
    const lesson = await render();
    await lesson.variable();
    await lesson.predict(3);
    await lesson.run();

    await lesson.variable();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.edges()).toEqual(['1px', '1px', '1px']);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about the other ways in.
@Component({
  selector: 'app-test-tag',
  host: { '[class.urgent]': 'urgent()' },
  template: `<span class="label">Late</span>`,
  styles: `
    .label {
      border-style: solid;
      border-width: 1px;
    }

    :host(.urgent) .label {
      border-width: 4px;
    }
  `,
})
class Tag {
  readonly urgent = input(false);
}

// Each page needs its own selector, or Angular gives two of them the same style scope.
@Component({
  selector: 'app-test-host-page',
  imports: [Tag],
  template: `<app-test-tag />`,
  styles: `
    app-test-tag {
      border-top: 2px solid;
    }
  `,
})
class HostElementPage {}

@Component({
  selector: 'app-test-deep-page',
  imports: [Tag],
  template: `<app-test-tag />`,
  styles: `
    :host ::ng-deep app-test-tag .label {
      border-width: 6px;
    }
  `,
})
class DeepPage {}

@Component({
  selector: 'app-test-variant-page',
  imports: [Tag],
  template: `<app-test-tag [urgent]="true" />`,
})
class VariantPage {}

@Component({
  selector: 'app-test-plain-page',
  imports: [Tag],
  template: `<app-test-tag />`,
})
class PlainPage {}

@Component({
  selector: 'app-test-unbound-deep-page',
  template: ``,
  styles: `
    ::ng-deep app-test-tag .label {
      margin-left: 8px;
    }
  `,
})
class UnboundDeepPage {}

@Component({
  selector: 'app-test-two-pages',
  imports: [Tag, UnboundDeepPage],
  template: `<app-test-unbound-deep-page /><app-test-tag />`,
})
class TwoPages {}

async function label(page: typeof PlainPage) {
  const fixture = TestBed.createComponent(page);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    edge: () => getComputedStyle(host.querySelector('.label')!).borderTopWidth,
    margin: () => getComputedStyle(host.querySelector('.label')!).marginLeft,
    hostEdge: () => getComputedStyle(host.querySelector('app-test-tag')!).borderTopWidth,
  };
}

describe('Style it from the outside: what else gets in', () => {
  it('lets a parent style the child element it wrote', async () => {
    expect((await label(HostElementPage)).hostEdge()).toBe('2px');
  });

  it('lets ::ng-deep reach inside, but keeps it under the component with :host', async () => {
    // One at a time: TestBed takes the previous component off the page.
    expect((await label(DeepPage)).edge()).toBe('6px');
    expect((await label(PlainPage)).edge()).toBe('1px');
  });

  it('applies a rule that starts with ::ng-deep outside its component too', async () => {
    expect((await label(TwoPages)).margin()).toBe('8px');
  });

  it('lets a global stylesheet reach inside any component', async () => {
    const style = document.createElement('style');
    // The margin is free to take; the border loses to the component's more specific rule.
    style.textContent = '.label { margin-left: 5px; border-width: 9px; }';
    document.head.append(style);

    const plain = await label(PlainPage);
    expect(plain.margin()).toBe('5px');
    expect(plain.edge()).toBe('1px');
    style.remove();
  });

  it('lets the child offer a variant through an input and a host class', async () => {
    expect((await label(VariantPage)).edge()).toBe('4px');
  });
});
