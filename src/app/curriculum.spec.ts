import { Component } from '@angular/core';
import { RenderMode } from '@angular/ssr';
import { serverRoutes } from './app.routes.server';
import { findLesson, findLevel, Lesson, LEVELS } from './curriculum';
import { CONSOLIDATION } from './curriculum/consolidation';
import { DEEP_KNOWLEDGE } from './curriculum/deep-knowledge';
import { FIRST_STEPS } from './curriculum/first-steps';

const topicsOf = (level: (typeof LEVELS)[number]) => level.groups.flatMap((group) => group.topics);
const topics = LEVELS.flatMap(topicsOf);
const projects = LEVELS.map((level) => level.finalProject);

/** The addresses prerendered for lessons and final projects. */
async function prerendered() {
  const route = serverRoutes.find(({ path }) => path === 'learn/:topic/:lesson');
  if (route?.renderMode !== RenderMode.Prerender || !('getPrerenderParams' in route)) return [];
  const params = await route.getPrerenderParams!();
  return params.map(({ topic, lesson }) => `${topic}/${lesson}`);
}

describe('curriculum registry', () => {
  it('goes from first steps to deep knowledge, each level with its own syllabus', () => {
    expect(
      LEVELS.map((level) => ({
        title: level.title,
        groups: level.groups.map((group) => group.topics.length),
        lessons: topicsOf(level).flatMap((topic) => topic.lessons).length,
        finalProject: level.finalProject.title,
      })),
    ).toEqual([
      { title: 'First steps', groups: [3, 3, 3], lessons: 30, finalProject: 'Final project' },
      { title: 'Consolidation', groups: [3, 3, 3], lessons: 35, finalProject: 'Final project' },
      { title: 'Deep knowledge', groups: [3, 3, 3, 3], lessons: 59, finalProject: 'Final project' },
    ]);
  });

  it('takes each level from its own file', () => {
    expect(LEVELS).toEqual([FIRST_STEPS, CONSOLIDATION, DEEP_KNOWLEDGE]);
  });

  it('has unique level, topic and lesson slugs', () => {
    const all = [...topics, ...LEVELS.map((level) => level.finalProject)];
    const levelSlugs = LEVELS.map((level) => level.slug);
    const topicSlugs = all.map((topic) => topic.slug);
    const lessonSlugs = all.flatMap((topic) => topic.lessons.map((lesson) => lesson.slug));
    expect(new Set(levelSlugs).size).toBe(levelSlugs.length);
    expect(new Set(topicSlugs).size).toBe(topicSlugs.length);
    expect(new Set(lessonSlugs).size).toBe(lessonSlugs.length);
  });

  it('finds a level by its address, and nothing else', () => {
    expect(findLevel('consolidation')?.title).toBe('Consolidation');
    expect(findLevel('providers')).toBeUndefined();
  });

  it('resolves every written lesson to its component', async () => {
    const written = [...topics, ...projects]
      .flatMap((topic) => topic.lessons)
      .filter((lesson) => lesson.load);

    expect(written.length).toBeGreaterThan(0);
    for (const lesson of written) {
      await expect(lesson.load?.()).resolves.toBeTypeOf('function');
    }
  });

  it('finds a written lesson by its address, and nothing else', () => {
    for (const topic of [...topics, ...projects]) {
      for (const [number, lesson] of topic.lessons.entries()) {
        const found = findLesson(topic.slug, lesson.slug);
        if (lesson.load) {
          expect(found?.lesson.title).toBe(lesson.title);
          expect(found?.number).toBe(number + 1);
          expect(found?.isProject).toBe(projects.includes(topic));
        } else {
          // A lesson that is not written yet is never found.
          expect(found).toBeUndefined();
        }
      }
    }
    expect(findLesson('providers', 'how-many-instances')?.level.title).toBe('Deep knowledge');
    expect(findLesson('routing', 'how-many-instances')).toBeUndefined();
    expect(findLesson('no-such-topic', 'how-many-instances')).toBeUndefined();
  });

  describe('with a final project of its own', () => {
    const [level] = LEVELS;
    const { slug } = level.finalProject;
    // Added to the registry for these tests only, and taken out again.
    const entries = level.finalProject.lessons as Lesson[];
    const own: Lesson[] = [
      { slug: 'a-test-project', title: 'A test project', load: () => Promise.resolve(Component) },
      { slug: 'an-unwritten-project', title: 'An unwritten project' },
    ];

    beforeEach(() => void entries.push(...own));
    afterEach(() => own.forEach((entry) => entries.splice(entries.indexOf(entry), 1)));

    it('finds it at its address once written, and prerenders it', async () => {
      const found = findLesson(slug, 'a-test-project');

      expect(found?.level).toBe(level);
      expect(found?.lesson.title).toBe('A test project');
      expect(found?.isProject).toBe(true);
      expect(await prerendered()).toContain(`${slug}/a-test-project`);
      expect(await prerendered()).toContain('providers/how-many-instances');
    });

    it('neither finds nor prerenders an unwritten one', async () => {
      expect(findLesson(slug, 'an-unwritten-project')).toBeUndefined();
      expect(findLesson(slug, 'no-such-project')).toBeUndefined();
      expect(await prerendered()).not.toContain(`${slug}/an-unwritten-project`);
    });
  });
});
