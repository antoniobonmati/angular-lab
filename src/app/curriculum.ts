// The curriculum: the only list of topics and lessons in the site.
import { Type } from '@angular/core';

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

export const CURRICULUM: readonly TopicGroup[] = [
  {
    title: 'State and interface',
    topics: [
      {
        slug: 'signals',
        title: 'Signals',
        question: 'When does a computed value run again?',
        lessons: [
          {
            slug: 'when-computed-runs-again',
            title: 'When does a computed run again?',
          },
          {
            slug: 'choice-that-resets',
            title: 'A choice that resets when its list changes',
          },
          {
            slug: 'when-an-effect-is-wrong',
            title: 'When an effect is the wrong tool',
          },
          { slug: 'what-re-renders', title: 'What makes a component re-render?' },
        ],
      },
      {
        slug: 'components',
        title: 'Components',
        question: 'Who owns this value, parent or child?',
        lessons: [
          {
            slug: 'inputs-outputs-two-way',
            title: 'Inputs, outputs and two-way values',
          },
          { slug: 'content-projection', title: 'Let the parent fill the gaps' },
          {
            slug: 'reach-into-your-template',
            title: 'Reach into your own template',
          },
          {
            slug: 'behavior-without-inheritance',
            title: 'Add behavior without inheritance',
          },
        ],
      },
      {
        slug: 'signal-forms',
        title: 'Signal Forms',
        question: 'Where does a validation error live?',
        lessons: [
          { slug: 'a-form-is-a-signal', title: 'A form is a signal' },
          {
            slug: 'rules-across-fields',
            title: 'Rules that depend on another field',
          },
          { slug: 'ask-the-server', title: 'Ask the server if a name is free' },
          { slug: 'lists-of-fields', title: 'Lists of fields' },
          { slug: 'your-own-control', title: 'Build your own control' },
        ],
      },
    ],
  },
  {
    title: 'Wiring',
    topics: [
      {
        slug: 'dependency-injection',
        title: 'Dependency injection',
        question: 'Which injector answers first?',
        lessons: [
          { slug: 'two-injector-trees', title: 'Two injector trees, one lookup' },
          {
            slug: 'where-the-search-stops',
            title: 'Where the search starts and stops',
          },
          {
            slug: 'inject-a-non-class',
            title: 'Inject something that is not a class',
          },
        ],
      },
      {
        slug: 'providers',
        title: 'Providers',
        question: 'One service, how many instances?',
        lessons: [
          {
            slug: 'how-many-instances',
            title: 'One service, how many instances?',
            load: () =>
              import('./lessons/how-many-instances/how-many-instances').then(
                (m) => m.HowManyInstances,
              ),
          },
          { slug: 'when-an-instance-dies', title: 'When does an instance die?' },
          { slug: 'private-to-the-view', title: 'Private to the view' },
          { slug: 'swap-the-class', title: 'Swap the class, keep the name' },
          { slug: 'multi-providers', title: 'Many values, one token' },
        ],
      },
      {
        slug: 'routing',
        title: 'Routing',
        question: 'Why did my component not reload?',
        lessons: [
          { slug: 'share-a-store', title: 'Share a store across child routes' },
          {
            slug: 'same-component-new-parameter',
            title: 'Same component, new parameter',
          },
          { slug: 'lazy-routes', title: 'Load a route only when needed' },
          { slug: 'guard-a-visit', title: 'Stop or redirect a visit' },
          { slug: 'animate-between-pages', title: 'Animate between pages' },
        ],
      },
    ],
  },
  {
    title: 'Shipping',
    topics: [
      {
        slug: 'async-data',
        title: 'Async data',
        question: 'Which response wins the race?',
        lessons: [
          { slug: 'which-response-wins', title: 'Which response wins the race?' },
          { slug: 'event-loop-what-runs-first', title: 'The event loop: what runs first?' },
          { slug: 'what-await-really-does', title: 'What does await really do?' },
          { slug: 'one-long-task-freezes', title: 'Why does one slow task freeze the page?' },
          {
            slug: 'failures-in-one-place',
            title: 'Handle every failure in one place',
          },
          { slug: 'streams-into-signals', title: 'Streams into signals' },
        ],
      },
      {
        slug: 'performance',
        title: 'Performance',
        question: 'What loads before anyone sees it?',
        lessons: [
          { slug: 'load-when-seen', title: 'Load it when it is seen' },
          { slug: 'html-before-javascript', title: 'HTML before JavaScript' },
        ],
      },
      {
        slug: 'testing',
        title: 'Testing',
        question: 'How do I replace a single provider?',
        lessons: [
          {
            slug: 'replace-one-provider',
            title: 'Replace one provider at the right level',
          },
          { slug: 'test-a-route', title: 'Test a route with its guards' },
        ],
      },
    ],
  },
];

export const FINAL_PROJECT: Topic = {
  slug: 'final-project',
  title: 'Final project',
  question: 'One app that needs all nine topics',
  lessons: [],
};

/** The lesson at /learn/:topic/:lesson, if it is written. */
export function findLesson(topicSlug: string, lessonSlug: string) {
  const topic = CURRICULUM.flatMap((group) => group.topics).find((t) => t.slug === topicSlug);
  const index = topic?.lessons.findIndex((lesson) => lesson.slug === lessonSlug) ?? -1;
  const lesson = topic?.lessons[index];
  return topic && lesson?.load
    ? { topic, lesson, number: index + 1, load: lesson.load }
    : undefined;
}
