/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AdminMenu } from './admin-menu';
import { Menu } from './menu';
import { MAIN_LINKS, MENU_LINKS } from './menu-links';
import { MultiProviders } from './multi-providers';

/** The links a component lists, with the app providing the two main ones. */
async function links(component: typeof Menu | typeof AdminMenu) {
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return [...(fixture.nativeElement as HTMLElement).querySelectorAll('li')].map(
    (item) => item.textContent,
  );
}

describe('Many values, one token: the build-it solution', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: MAIN_LINKS }));

  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(MultiProviders);
    fixture.componentRef.setInput('slug', 'multi-providers');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its first export on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/multi-providers/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('menu-links.ts', 'export const'),
      source('menu.ts', '@Component({'),
      source('admin-menu.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      "useFactory: () => [...inject(MENU_LINKS, { skipSelf: true }), 'Users'],",
    );
  });

  it('the main menu lists the two links of the app', async () => {
    expect(await links(Menu)).toEqual(['Home', 'Help']);
  });

  it('the admin menu adds Users and keeps the others', async () => {
    expect(await links(AdminMenu)).toEqual(['Home', 'Help', 'Users']);
  });

  it('a multi provider instead loses the links of the app', async () => {
    TestBed.overrideComponent(AdminMenu, {
      set: { providers: [{ provide: MENU_LINKS, useValue: 'Users', multi: true }] },
    });

    expect(await links(AdminMenu)).toEqual(['Users']);
  });
});
