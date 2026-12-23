// The First steps level: one file per level, so each can grow on its own (S28).
import type { Level } from '../curriculum';

export const FIRST_STEPS: Level = {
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
            {
              slug: 'create-and-run-your-first-app',
              title: 'Create and run your first app',
              load: () =>
                import('../lessons/create-and-run-your-first-app/create-and-run-your-first-app').then(
                  (m) => m.CreateAndRunYourFirstApp,
                ),
            },
            {
              slug: 'a-class-and-a-template',
              title: 'A class and a template',
              load: () =>
                import('../lessons/a-class-and-a-template/a-class-and-a-template').then(
                  (m) => m.AClassAndATemplate,
                ),
            },
            {
              slug: 'a-component-inside-a-component',
              title: 'A component inside a component',
              load: () =>
                import('../lessons/a-component-inside-a-component/a-component-inside-a-component').then(
                  (m) => m.AComponentInsideAComponent,
                ),
            },
            {
              slug: 'styles-that-stay-home',
              title: 'Styles that stay home',
              load: () =>
                import('../lessons/styles-that-stay-home/styles-that-stay-home').then(
                  (m) => m.StylesThatStayHome,
                ),
            },
          ],
        },
        {
          slug: 'templates',
          title: 'Templates',
          question: 'How does a value reach the page?',
          lessons: [
            {
              slug: 'show-a-value',
              title: 'Show a value',
              load: () => import('../lessons/show-a-value/show-a-value').then((m) => m.ShowAValue),
            },
            {
              slug: 'attribute-or-property',
              title: 'Attribute or property?',
              load: () =>
                import('../lessons/attribute-or-property/attribute-or-property').then(
                  (m) => m.AttributeOrProperty,
                ),
            },
            {
              slug: 'react-to-a-click',
              title: 'React to a click',
              load: () =>
                import('../lessons/react-to-a-click/react-to-a-click').then((m) => m.ReactToAClick),
            },
            {
              slug: 'show-it-or-hide-it',
              title: 'Show it or hide it',
              load: () =>
                import('../lessons/show-it-or-hide-it/show-it-or-hide-it').then(
                  (m) => m.ShowItOrHideIt,
                ),
            },
            {
              slug: 'repeat-it-for-every-item',
              title: 'Repeat it for every item',
              load: () =>
                import('../lessons/repeat-it-for-every-item/repeat-it-for-every-item').then(
                  (m) => m.RepeatItForEveryItem,
                ),
            },
          ],
        },
        {
          slug: 'typescript',
          title: 'TypeScript you need',
          question: 'What can a type catch before you run?',
          lessons: [
            {
              slug: 'describe-your-data',
              title: 'Describe your data',
              load: () =>
                import('../lessons/describe-your-data/describe-your-data').then(
                  (m) => m.DescribeYourData,
                ),
            },
            {
              slug: 'a-value-that-may-be-missing',
              title: 'A value that may be missing',
              load: () =>
                import('../lessons/a-value-that-may-be-missing/a-value-that-may-be-missing').then(
                  (m) => m.AValueThatMayBeMissing,
                ),
            },
            {
              slug: 'one-of-these-options',
              title: 'One of these options',
              load: () =>
                import('../lessons/one-of-these-options/one-of-these-options').then(
                  (m) => m.OneOfTheseOptions,
                ),
            },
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
            {
              slug: 'a-value-angular-can-watch',
              title: 'A value Angular can watch',
              load: () =>
                import('../lessons/a-value-angular-can-watch/a-value-angular-can-watch').then(
                  (m) => m.AValueAngularCanWatch,
                ),
            },
            {
              slug: 'a-value-made-from-other-values',
              title: 'A value made from other values',
              load: () =>
                import('../lessons/a-value-made-from-other-values/a-value-made-from-other-values').then(
                  (m) => m.AValueMadeFromOtherValues,
                ),
            },
            {
              slug: 'why-changing-the-array-did-nothing',
              title: 'Why changing the array did nothing',
              load: () =>
                import('../lessons/why-changing-the-array-did-nothing/why-changing-the-array-did-nothing').then(
                  (m) => m.WhyChangingTheArrayDidNothing,
                ),
            },
          ],
        },
        {
          slug: 'components-that-talk',
          title: 'Components that talk',
          question: 'How does a child tell its parent?',
          lessons: [
            {
              slug: 'give-a-child-some-data',
              title: 'Give a child some data',
              load: () =>
                import('../lessons/give-a-child-some-data/give-a-child-some-data').then(
                  (m) => m.GiveAChildSomeData,
                ),
            },
            {
              slug: 'tell-the-parent-something-happened',
              title: 'Tell the parent something happened',
              load: () =>
                import('../lessons/tell-the-parent-something-happened/tell-the-parent-something-happened').then(
                  (m) => m.TellTheParentSomethingHappened,
                ),
            },
            {
              slug: 'split-a-page-that-grew-too-big',
              title: 'Split a page that grew too big',
              load: () =>
                import('../lessons/split-a-page-that-grew-too-big/split-a-page-that-grew-too-big').then(
                  (m) => m.SplitAPageThatGrewTooBig,
                ),
            },
          ],
        },
        {
          slug: 'first-service',
          title: 'Your first service',
          question: 'Where do I put data two components share?',
          lessons: [
            {
              slug: 'move-the-data-into-a-service',
              title: 'Move the data into a service',
              load: () =>
                import('../lessons/move-the-data-into-a-service/move-the-data-into-a-service').then(
                  (m) => m.MoveTheDataIntoAService,
                ),
            },
            {
              slug: 'two-components-one-service',
              title: 'Two components, one service',
              load: () =>
                import('../lessons/two-components-one-service/two-components-one-service').then(
                  (m) => m.TwoComponentsOneService,
                ),
            },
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
            {
              slug: 'two-pages-no-reload',
              title: 'Two pages, no reload',
              load: () =>
                import('../lessons/two-pages-no-reload/two-pages-no-reload').then(
                  (m) => m.TwoPagesNoReload,
                ),
            },
            {
              slug: 'link-or-button',
              title: 'Link or button?',
              load: () =>
                import('../lessons/link-or-button/link-or-button').then((m) => m.LinkOrButton),
            },
            {
              slug: 'read-an-id-from-the-url',
              title: 'Read an id from the URL',
              load: () =>
                import('../lessons/read-an-id-from-the-url/read-an-id-from-the-url').then(
                  (m) => m.ReadAnIdFromTheUrl,
                ),
            },
            {
              slug: 'a-page-for-wrong-addresses',
              title: 'A page for wrong addresses',
              load: () =>
                import('../lessons/a-page-for-wrong-addresses/a-page-for-wrong-addresses').then(
                  (m) => m.APageForWrongAddresses,
                ),
            },
          ],
        },
        {
          slug: 'first-form',
          title: 'Your first form',
          question: 'Who knows what the visitor typed?',
          lessons: [
            {
              slug: 'connect-a-text-field',
              title: 'Connect a text field',
              load: () =>
                import('../lessons/connect-a-text-field/connect-a-text-field').then(
                  (m) => m.ConnectATextField,
                ),
            },
            {
              slug: 'say-what-is-wrong',
              title: 'Say what is wrong',
              load: () =>
                import('../lessons/say-what-is-wrong/say-what-is-wrong').then(
                  (m) => m.SayWhatIsWrong,
                ),
            },
            {
              slug: 'send-the-form',
              title: 'Send the form',
              load: () =>
                import('../lessons/send-the-form/send-the-form').then((m) => m.SendTheForm),
            },
          ],
        },
        {
          slug: 'first-data',
          title: 'Your first data',
          question: 'What do I show while I wait?',
          lessons: [
            {
              slug: 'load-a-list',
              title: 'Load a list',
              load: () => import('../lessons/load-a-list/load-a-list').then((m) => m.LoadAList),
            },
            {
              slug: 'loading-empty-and-failed',
              title: 'Loading, empty and failed',
              load: () =>
                import('../lessons/loading-empty-and-failed/loading-empty-and-failed').then(
                  (m) => m.LoadingEmptyAndFailed,
                ),
            },
            {
              slug: 'load-again-when-something-changes',
              title: 'Load again when something changes',
              load: () =>
                import('../lessons/load-again-when-something-changes/load-again-when-something-changes').then(
                  (m) => m.LoadAgainWhenSomethingChanges,
                ),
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
    lessons: [
      {
        slug: 'reading-list',
        title: 'Reading list',
        load: () => import('../lessons/reading-list/reading-list').then((m) => m.ReadingList),
      },
    ],
  },
};
