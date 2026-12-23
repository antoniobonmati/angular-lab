// What the lesson says about how long state lasts, checked against the installed version.
import { Component, inject, Service, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

@Service({ autoProvided: false })
class Draft {
  readonly text = signal('');
}

@Component({ selector: 'app-row', template: '{{ open() }}' })
class Row {
  readonly open = signal(false);
}

@Component({ selector: 'app-panel', template: '' })
class Panel {
  readonly draft = inject(Draft);
}

const rows = () => [{ id: 1 }, { id: 2 }];

@Component({
  imports: [Panel, Row],
  providers: [Draft],
  template: `
    @if (shown()) {
      <app-panel />
    }
    <div [hidden]="!shown()"><app-row class="hidden-row" /></div>
    @for (item of items(); track item) {
      <app-row class="by-object" />
    }
    @for (item of items(); track item.id) {
      <app-row class="by-id" />
    }
  `,
})
class Page {
  readonly shown = signal(true);
  readonly items = signal(rows());
}

describe('Where does this state live?: in depth', () => {
  async function page() {
    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();
    const find = <T>(selector: string) =>
      fixture.debugElement
        .queryAll((element) => element.nativeElement.matches?.(selector))
        .map((element) => element.componentInstance as T);
    return { fixture, find };
  }

  it('keeps the state of a component that is only hidden', async () => {
    const { fixture, find } = await page();
    const [row] = find<Row>('.hidden-row');
    row.open.set(true);

    fixture.componentInstance.shown.set(false);
    await fixture.whenStable();
    fixture.componentInstance.shown.set(true);
    await fixture.whenStable();

    expect(find<Row>('.hidden-row')[0]).toBe(row);
    expect(row.open()).toBe(true);
  });

  it('keeps a service of the parent while the child comes and goes', async () => {
    const { fixture, find } = await page();
    const first = find<Panel>('app-panel')[0];
    first.draft.text.set('tea');

    fixture.componentInstance.shown.set(false);
    await fixture.whenStable();
    fixture.componentInstance.shown.set(true);
    await fixture.whenStable();

    const second = find<Panel>('app-panel')[0];
    expect(second).not.toBe(first);
    expect(second.draft.text()).toBe('tea');
  });

  it('loses the state of rows tracked by an object when the data comes again', async () => {
    const { fixture, find } = await page();
    find<Row>('.by-object')[0].open.set(true);
    find<Row>('.by-id')[0].open.set(true);

    fixture.componentInstance.items.set(rows());
    await fixture.whenStable();

    expect(find<Row>('.by-object')[0].open()).toBe(false);
    expect(find<Row>('.by-id')[0].open()).toBe(true);
  });
});
