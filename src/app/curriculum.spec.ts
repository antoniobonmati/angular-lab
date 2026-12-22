import { CURRICULUM, FINAL_PROJECT } from './curriculum';

const topics = CURRICULUM.flatMap((group) => group.topics);

describe('curriculum registry', () => {
  it('has nine topics in three groups, plus the final project', () => {
    expect(CURRICULUM.map((group) => group.title)).toEqual([
      'State and interface',
      'Wiring',
      'Shipping',
    ]);
    expect(topics).toHaveLength(9);
    expect(FINAL_PROJECT.title).toBe('Final project');
  });

  it('has unique topic and lesson slugs', () => {
    const all = [...topics, FINAL_PROJECT];
    const topicSlugs = all.map((topic) => topic.slug);
    const lessonSlugs = all.flatMap((topic) => topic.lessons.map((lesson) => lesson.slug));
    expect(lessonSlugs.length).toBeGreaterThan(0);
    expect(new Set(topicSlugs).size).toBe(topicSlugs.length);
    expect(new Set(lessonSlugs).size).toBe(lessonSlugs.length);
  });
});
