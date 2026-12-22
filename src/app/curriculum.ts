// The curriculum: the only list of topics and lessons in the site.

export interface Lesson {
  readonly slug: string;
  readonly title: string;
  /** False until the lesson is written. An unavailable lesson is never linked. */
  readonly available: boolean;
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
            available: false,
          },
          {
            slug: 'choice-that-resets',
            title: 'A choice that resets when its list changes',
            available: false,
          },
          {
            slug: 'when-an-effect-is-wrong',
            title: 'When an effect is the wrong tool',
            available: false,
          },
          { slug: 'what-re-renders', title: 'What makes a component re-render?', available: false },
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
            available: false,
          },
          { slug: 'content-projection', title: 'Let the parent fill the gaps', available: false },
          {
            slug: 'reach-into-your-template',
            title: 'Reach into your own template',
            available: false,
          },
          {
            slug: 'behavior-without-inheritance',
            title: 'Add behavior without inheritance',
            available: false,
          },
        ],
      },
      {
        slug: 'signal-forms',
        title: 'Signal Forms',
        question: 'Where does a validation error live?',
        lessons: [
          { slug: 'a-form-is-a-signal', title: 'A form is a signal', available: false },
          {
            slug: 'rules-across-fields',
            title: 'Rules that depend on another field',
            available: false,
          },
          { slug: 'ask-the-server', title: 'Ask the server if a name is free', available: false },
          { slug: 'lists-of-fields', title: 'Lists of fields', available: false },
          { slug: 'your-own-control', title: 'Build your own control', available: false },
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
          { slug: 'two-injector-trees', title: 'Two injector trees, one lookup', available: false },
          {
            slug: 'where-the-search-stops',
            title: 'Where the search starts and stops',
            available: false,
          },
          {
            slug: 'inject-a-non-class',
            title: 'Inject something that is not a class',
            available: false,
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
            available: false,
          },
          { slug: 'when-an-instance-dies', title: 'When does an instance die?', available: false },
          { slug: 'private-to-the-view', title: 'Private to the view', available: false },
          { slug: 'swap-the-class', title: 'Swap the class, keep the name', available: false },
          { slug: 'multi-providers', title: 'Many values, one token', available: false },
        ],
      },
      {
        slug: 'routing',
        title: 'Routing',
        question: 'Why did my component not reload?',
        lessons: [
          { slug: 'share-a-store', title: 'Share a store across child routes', available: false },
          {
            slug: 'same-component-new-parameter',
            title: 'Same component, new parameter',
            available: false,
          },
          { slug: 'lazy-routes', title: 'Load a route only when needed', available: false },
          { slug: 'guard-a-visit', title: 'Stop or redirect a visit', available: false },
          { slug: 'animate-between-pages', title: 'Animate between pages', available: false },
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
          { slug: 'which-response-wins', title: 'Which response wins the race?', available: false },
          {
            slug: 'failures-in-one-place',
            title: 'Handle every failure in one place',
            available: false,
          },
          { slug: 'streams-into-signals', title: 'Streams into signals', available: false },
        ],
      },
      {
        slug: 'performance',
        title: 'Performance',
        question: 'What loads before anyone sees it?',
        lessons: [
          { slug: 'load-when-seen', title: 'Load it when it is seen', available: false },
          { slug: 'html-before-javascript', title: 'HTML before JavaScript', available: false },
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
            available: false,
          },
          { slug: 'test-a-route', title: 'Test a route with its guards', available: false },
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
