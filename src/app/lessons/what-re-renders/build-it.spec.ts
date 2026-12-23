/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Scoreboard } from './scoreboard';
import { Type } from '@angular/core';
import { WhatReRenders } from './what-re-renders';

async function mount<T>(page: Type<T>) {
  const fixture = TestBed.createComponent(page);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const find = <E extends HTMLElement>(selector: string) => host.querySelector<E>(selector)!;
  return {
    fixture,
    host,
    find,
    click: async (selector: string) => {
      find(selector).click();
      await fixture.whenStable();
    },
    type: async (selector: string, value: string) => {
      const box = find<HTMLInputElement>(selector);
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
  };
}

describe('What makes a component re-render?: the build-it solution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhatReRenders);
    fixture.componentRef.setInput('slug', 'what-re-renders');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/what-re-renders/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('scoreboard.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      '{ ...score, points: score.points + 1 }',
    );
  });

  it('shows one more point on the card after every press', async () => {
    const page = await mount(Scoreboard);
    const card = () => page.host.querySelector('app-score-card')?.textContent?.trim();
    expect(card()).toBe('Points: 0');

    await page.click('button');
    await page.click('button');

    expect(card()).toBe('Points: 2');
    page.host.remove();
  });

  it('would leave the card behind if the object were only mutated', async () => {
    const page = await mount(Scoreboard);
    const board = page.fixture.componentInstance;
    vi.spyOn(board, 'addPoint').mockImplementation(() => void board.score().points++);

    await page.click('button');

    expect(board.score().points).toBe(1);
    expect(page.host.querySelector('app-score-card')?.textContent?.trim()).toBe('Points: 0');
    page.host.remove();
  });
});
