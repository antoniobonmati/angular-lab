import { CURRICULUM, FINAL_PROJECT, findLesson } from './curriculum';
import { HowManyInstances } from './lessons/how-many-instances/how-many-instances';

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

  it('can load only the written lesson', async () => {
    const written = topics.flatMap((topic) => topic.lessons).filter((lesson) => lesson.load);

    expect(written.map((lesson) => lesson.slug)).toEqual(['how-many-instances']);
    await expect(written[0]?.load?.()).resolves.toBe(HowManyInstances);
  });

  it('finds a written lesson by its address, and nothing else', () => {
    const found = findLesson('providers', 'how-many-instances');

    expect(found?.topic.title).toBe('Providers');
    expect(found?.lesson.title).toBe('One service, how many instances?');
    expect(found?.number).toBe(1);
    expect(findLesson('providers', 'when-an-instance-dies')).toBeUndefined();
    expect(findLesson('routing', 'how-many-instances')).toBeUndefined();
    expect(findLesson('no-such-topic', 'how-many-instances')).toBeUndefined();
  });
});
