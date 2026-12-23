// The curriculum: the only list of levels, topics and lessons in the site.
import { Type } from '@angular/core';

// One file per level, so each level's agent works only on its own file (S28).
import { CONSOLIDATION } from './curriculum/consolidation';
import { DEEP_KNOWLEDGE } from './curriculum/deep-knowledge';
import { FIRST_STEPS } from './curriculum/first-steps';

export interface Lesson {
  readonly slug: string;
  readonly title: string;
  /**
   * Loads the lesson's component, in its own file, when somebody opens it. A lesson without
   * it is not written yet and is never linked.
   */
  readonly load?: () => Promise<Type<unknown>>;
}

export interface Topic {
  readonly slug: string;
  readonly title: string;
  readonly question: string;
  readonly lessons: readonly Lesson[];
}

export interface TopicGroup {
  readonly title: string;
  readonly topics: readonly Topic[];
}

export interface Level {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly groups: readonly TopicGroup[];
  readonly finalProject: Topic;
}

/** From beginner to expert, in order. */
export const LEVELS: readonly Level[] = [FIRST_STEPS, CONSOLIDATION, DEEP_KNOWLEDGE];

/** The level at /learn/:level. */
export function findLevel(slug: string): Level | undefined {
  return LEVELS.find((level) => level.slug === slug);
}

/** Every topic whose entries have an address: the syllabus, then the final project. */
export const topicsWithProject = (level: Level): readonly Topic[] => [
  ...level.groups.flatMap((group) => group.topics),
  level.finalProject,
];

/** The lesson or final project at /learn/:topic/:lesson, if it is written. */
export function findLesson(topicSlug: string, lessonSlug: string) {
  for (const level of LEVELS) {
    const topic = topicsWithProject(level).find((t) => t.slug === topicSlug);
    const index = topic?.lessons.findIndex((lesson) => lesson.slug === lessonSlug) ?? -1;
    const lesson = topic?.lessons[index];
    if (topic && lesson?.load) {
      const isProject = topic === level.finalProject;
      return { level, topic, lesson, number: index + 1, load: lesson.load, isProject };
    }
  }
  return undefined;
}
