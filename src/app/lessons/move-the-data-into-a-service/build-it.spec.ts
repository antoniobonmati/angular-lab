/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { MoveTheDataIntoAService } from './move-the-data-into-a-service';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/move-the-data-into-a-service/${file}`, 'utf8').trim();

async function page() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    host,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    press: async (name: string, nth = 0) => {
      const named = [...host.querySelectorAll('button')].filter(
        (button) => button.textContent?.trim() === name,
      );
      named[nth]?.click();
      await fixture.whenStable();
    },
  };
}

describe('Move the data into a service: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(MoveTheDataIntoAService);
    fixture.componentRef.setInput('slug', 'move-the-data-into-a-service');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([
      source('solution/score.ts'),
      source('solution/scoreboard.ts'),
      source('solution/app.ts'),
      source('solution/app.html'),
    ]);
  });

  it('keeps the points after the scoreboard is hidden and shown', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['Points: 0']);
    await solution.press('Point');
    await solution.press('Point');
    await solution.press('Hide or show');
    expect(solution.text('p')).toEqual([]);
    await solution.press('Hide or show');
    expect(solution.text('p')).toEqual(['Points: 2']);
  });
});
