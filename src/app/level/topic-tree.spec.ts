import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Topic } from '../curriculum';
import { TopicTree } from './topic-tree';

const load = () => Promise.resolve(Component);

/** The Final project card of a level whose project has these entries. */
async function card(...lessons: Topic['lessons']) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(TopicTree);
  fixture.componentRef.setInput('groups', []);
  fixture.componentRef.setInput('finalProject', {
    slug: 'a-project',
    title: 'Final project',
    question: 'An app that needs everything',
    lessons,
  });
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    link: host.querySelector('app-topic-leaf a'),
    note: host.querySelector('app-topic-leaf em')?.textContent?.trim(),
  };
}

describe('the Final project card', () => {
  it('links to a written project, and counts no lessons', async () => {
    const { link, note } = await card({ slug: 'the-app', title: 'The app', load });

    expect(link?.getAttribute('href')).toBe('/learn/a-project/the-app');
    expect(link?.textContent).toBe('Final project');
    expect(note).toBe('Ready to build');
  });

  it.each([
    { project: 'no entry', lessons: [] },
    { project: 'an entry that is not written', lessons: [{ slug: 'the-app', title: 'The app' }] },
  ])('is coming soon, and no link, with $project', async ({ lessons }) => {
    const { link, note } = await card(...lessons);

    expect(link).toBeNull();
    expect(note).toBe('Coming soon');
  });
});
