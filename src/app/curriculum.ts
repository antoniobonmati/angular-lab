// The curriculum: the only list of levels, topics and lessons in the site.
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

export interface Level {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly groups: readonly TopicGroup[];
  readonly finalProject: Topic;
}

const FIRST_STEPS: Level = {
  slug: 'first-steps',
  title: 'First steps',
  summary: 'You know some HTML, CSS and JavaScript. Build your first components, pages and forms.',
  groups: [
    {
      title: 'What you see',
      topics: [
        {
          slug: 'first-component',
          title: 'Your first component',
          question: 'What turns a class into something on screen?',
          lessons: [
            { slug: 'a-class-and-a-template', title: 'A class and a template' },
            { slug: 'a-component-inside-a-component', title: 'A component inside a component' },
            { slug: 'styles-that-stay-home', title: 'Styles that stay home' },
          ],
        },
        {
          slug: 'templates',
          title: 'Templates',
          question: 'How does a value reach the page?',
          lessons: [
            { slug: 'show-a-value', title: 'Show a value' },
            { slug: 'attribute-or-property', title: 'Attribute or property?' },
            { slug: 'react-to-a-click', title: 'React to a click' },
            { slug: 'show-it-or-hide-it', title: 'Show it or hide it' },
            { slug: 'repeat-it-for-every-item', title: 'Repeat it for every item' },
          ],
        },
        {
          slug: 'typescript',
          title: 'TypeScript you need',
          question: 'What can a type catch before you run?',
          lessons: [
            { slug: 'describe-your-data', title: 'Describe your data' },
            { slug: 'a-value-that-may-be-missing', title: 'A value that may be missing' },
            { slug: 'one-of-these-options', title: 'One of these options' },
          ],
        },
      ],
    },
    {
      title: 'What changes',
      topics: [
        {
          slug: 'first-signals',
          title: 'First signals',
          question: 'Why did the screen not change?',
          lessons: [
            { slug: 'a-value-angular-can-watch', title: 'A value Angular can watch' },
            { slug: 'a-value-made-from-other-values', title: 'A value made from other values' },
            {
              slug: 'why-changing-the-array-did-nothing',
              title: 'Why changing the array did nothing',
            },
          ],
        },
        {
          slug: 'components-that-talk',
          title: 'Components that talk',
          question: 'How does a child tell its parent?',
          lessons: [
            { slug: 'give-a-child-some-data', title: 'Give a child some data' },
            {
              slug: 'tell-the-parent-something-happened',
              title: 'Tell the parent something happened',
            },
            { slug: 'split-a-page-that-grew-too-big', title: 'Split a page that grew too big' },
          ],
        },
        {
          slug: 'first-service',
          title: 'Your first service',
          question: 'Where do I put data two components share?',
          lessons: [
            { slug: 'move-the-data-into-a-service', title: 'Move the data into a service' },
            { slug: 'two-components-one-service', title: 'Two components, one service' },
          ],
        },
      ],
    },
    {
      title: 'A whole app',
      topics: [
        {
          slug: 'first-pages',
          title: 'Your first pages',
          question: 'What happens when I click a link?',
          lessons: [
            { slug: 'two-pages-no-reload', title: 'Two pages, no reload' },
            { slug: 'link-or-button', title: 'Link or button?' },
            { slug: 'read-an-id-from-the-url', title: 'Read an id from the URL' },
            { slug: 'a-page-for-wrong-addresses', title: 'A page for wrong addresses' },
          ],
        },
        {
          slug: 'first-form',
          title: 'Your first form',
          question: 'Who knows what the visitor typed?',
          lessons: [
            { slug: 'connect-a-text-field', title: 'Connect a text field' },
            { slug: 'say-what-is-wrong', title: 'Say what is wrong' },
            { slug: 'send-the-form', title: 'Send the form' },
          ],
        },
        {
          slug: 'first-data',
          title: 'Your first data',
          question: 'What do I show while I wait?',
          lessons: [
            { slug: 'load-a-list', title: 'Load a list' },
            { slug: 'loading-empty-and-failed', title: 'Loading, empty and failed' },
            {
              slug: 'load-again-when-something-changes',
              title: 'Load again when something changes',
            },
          ],
        },
      ],
    },
  ],
  finalProject: {
    slug: 'first-steps-project',
    title: 'Final project',
    question: 'A reading list that needs all nine topics',
    lessons: [],
  },
};

const CONSOLIDATION: Level = {
  slug: 'consolidation',
  title: 'Consolidation',
  summary:
    'You can build a page. Now build a whole app, with server data, tests and no mouse required.',
  groups: [
    {
      title: 'Design',
      topics: [
        {
          slug: 'component-design',
          title: 'Component design',
          question: 'When should one component become two?',
          lessons: [
            {
              slug: 'when-should-one-component-become-two',
              title: 'When should one component become two?',
            },
            { slug: 'style-it-from-the-outside', title: 'Style it from the outside' },
          ],
        },
        {
          slug: 'state',
          title: 'State',
          question: 'Who is allowed to change this state?',
          lessons: [
            { slug: 'a-store-nobody-can-break', title: 'A store nobody can break' },
            { slug: 'derive-it-dont-copy-it', title: "Derive it, don't copy it" },
            { slug: 'change-one-item-in-a-list', title: 'Change one item in a list' },
          ],
        },
        {
          slug: 'forms-people-finish',
          title: 'Forms people finish',
          question: 'When should the error appear?',
          lessons: [
            { slug: 'when-should-the-error-appear', title: 'When should the error appear?' },
            { slug: 'reuse-the-same-rules', title: 'Reuse the same rules' },
            { slug: 'what-happens-after-submit', title: 'What happens after Submit?' },
            { slug: 'a-form-in-several-steps', title: 'A form in several steps' },
          ],
        },
      ],
    },
    {
      title: 'Connect',
      topics: [
        {
          slug: 'navigation',
          title: 'Navigation',
          question: 'What belongs in the URL?',
          lessons: [
            { slug: 'keep-filters-in-the-url', title: 'Keep filters in the URL' },
            { slug: 'a-layout-that-stays', title: 'A layout that stays' },
            { slug: 'load-before-the-page-opens', title: 'Load before the page opens' },
            { slug: 'leave-without-losing-changes', title: 'Leave without losing changes' },
          ],
        },
        {
          slug: 'working-with-a-server',
          title: 'Working with a server',
          question: 'What if the save fails?',
          lessons: [
            { slug: 'create-edit-delete', title: 'Create, edit, delete' },
            { slug: 'search-while-typing', title: 'Search while typing' },
            {
              slug: 'show-it-before-the-server-answers',
              title: 'Show it before the server answers',
            },
          ],
        },
        {
          slug: 'rxjs',
          title: 'RxJS you need',
          question: 'Signal or observable?',
          lessons: [
            { slug: 'what-is-a-stream', title: 'What is a stream?' },
            { slug: 'map-filter-wait', title: 'Map, filter, wait' },
            { slug: 'switch-merge-concat-or-exhaust', title: 'Switch, merge, concat or exhaust?' },
            { slug: 'when-does-a-subscription-end', title: 'When does a subscription end?' },
          ],
        },
      ],
    },
    {
      title: 'Finish',
      topics: [
        {
          slug: 'interfaces-for-everyone',
          title: 'Interfaces for everyone',
          question: 'Can you use it without a mouse?',
          lessons: [
            { slug: 'use-it-without-a-mouse', title: 'Use it without a mouse' },
            { slug: 'one-layout-every-screen', title: 'One layout, every screen' },
            { slug: 'animate-what-enters-and-leaves', title: 'Animate what enters and leaves' },
          ],
        },
        {
          slug: 'first-tests',
          title: 'First tests',
          question: 'What is worth testing?',
          lessons: [
            { slug: 'test-what-the-visitor-sees', title: 'Test what the visitor sees' },
            { slug: 'test-a-service', title: 'Test a service' },
            { slug: 'fake-the-server', title: 'Fake the server' },
            { slug: 'test-one-whole-journey', title: 'Test one whole journey' },
          ],
        },
        {
          slug: 'best-practices',
          title: 'Best practices',
          question: 'Where does this file go?',
          lessons: [
            { slug: 'where-does-this-file-go', title: 'Where does this file go?' },
            { slug: 'names-that-explain', title: 'Names that explain themselves' },
            { slug: 'what-may-import-what', title: 'What may import what?' },
            { slug: 'old-angular-new-angular', title: 'Old Angular, new Angular' },
            { slug: 'let-the-tools-catch-it', title: 'Let the tools catch it' },
            { slug: 'read-the-error-find-the-cause', title: 'Read the error, find the cause' },
            { slug: 'from-your-computer-to-the-web', title: 'From your computer to the web' },
          ],
        },
      ],
    },
  ],
  finalProject: {
    slug: 'consolidation-project',
    title: 'Final project',
    question: 'A team task board that needs all nine topics',
    lessons: [],
  },
};

const DEEP_KNOWLEDGE: Level = {
  slug: 'deep-knowledge',
  title: 'Deep knowledge',
  summary: 'You ship apps. Find out why Angular does what it does, and use it on purpose.',
  groups: [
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
            { slug: 'where-does-this-state-live', title: 'Where does this state live?' },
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
            { slug: 'transform-values-for-display', title: 'Transform values for display' },
            {
              slug: 'behavior-without-inheritance',
              title: 'Add behavior without inheritance',
            },
            { slug: 'guide-focus-announce-changes', title: 'Guide focus, announce changes' },
            { slug: 'stop-xss-at-the-template', title: 'Stop XSS at the template' },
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
            { slug: 'what-every-request-carries', title: 'What every request carries' },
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
            {
              slug: 'show-images-without-slowing-the-page',
              title: 'Show images without slowing the page',
            },
            { slug: 'html-before-javascript', title: 'HTML before JavaScript' },
            {
              slug: 'the-page-is-html-then-it-wakes-up',
              title: 'The page is HTML, then it wakes up',
            },
            { slug: 'wake-only-what-changed', title: 'Wake only what changed' },
            { slug: 'renders-without-zones', title: 'Renders without zones' },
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
  ],
  finalProject: {
    slug: 'final-project',
    title: 'Final project',
    question: 'One app that needs all nine topics',
    lessons: [],
  },
};

/** From beginner to expert, in order. */
export const LEVELS: readonly Level[] = [FIRST_STEPS, CONSOLIDATION, DEEP_KNOWLEDGE];

/** The level at /learn/:level. */
export function findLevel(slug: string): Level | undefined {
  return LEVELS.find((level) => level.slug === slug);
}

/** The lesson at /learn/:topic/:lesson, if it is written. */
export function findLesson(topicSlug: string, lessonSlug: string) {
  for (const level of LEVELS) {
    const topic = level.groups.flatMap((group) => group.topics).find((t) => t.slug === topicSlug);
    const index = topic?.lessons.findIndex((lesson) => lesson.slug === lessonSlug) ?? -1;
    const lesson = topic?.lessons[index];
    if (topic && lesson?.load) {
      return { level, topic, lesson, number: index + 1, load: lesson.load };
    }
  }
  return undefined;
}
