// The Consolidation level: one file per level, so each can grow on its own (S28).
import type { Level } from '../curriculum';

export const CONSOLIDATION: Level = {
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
              load: () =>
                import('../lessons/when-should-one-component-become-two/when-should-one-component-become-two').then(
                  (m) => m.WhenShouldOneComponentBecomeTwo,
                ),
            },
            {
              slug: 'style-it-from-the-outside',
              title: 'Style it from the outside',
              load: () =>
                import('../lessons/style-it-from-the-outside/style-it-from-the-outside').then(
                  (m) => m.StyleItFromTheOutside,
                ),
            },
          ],
        },
        {
          slug: 'state',
          title: 'State',
          question: 'Who is allowed to change this state?',
          lessons: [
            {
              slug: 'a-store-nobody-can-break',
              title: 'A store nobody can break',
              load: () =>
                import('../lessons/a-store-nobody-can-break/a-store-nobody-can-break').then(
                  (m) => m.AStoreNobodyCanBreak,
                ),
            },
            {
              slug: 'derive-it-dont-copy-it',
              title: "Derive it, don't copy it",
              load: () =>
                import('../lessons/derive-it-dont-copy-it/derive-it-dont-copy-it').then(
                  (m) => m.DeriveItDontCopyIt,
                ),
            },
            {
              slug: 'change-one-item-in-a-list',
              title: 'Change one item in a list',
              load: () =>
                import('../lessons/change-one-item-in-a-list/change-one-item-in-a-list').then(
                  (m) => m.ChangeOneItemInAList,
                ),
            },
          ],
        },
        {
          slug: 'forms-people-finish',
          title: 'Forms people finish',
          question: 'When should the error appear?',
          lessons: [
            {
              slug: 'when-should-the-error-appear',
              title: 'When should the error appear?',
              load: () =>
                import('../lessons/when-should-the-error-appear/when-should-the-error-appear').then(
                  (m) => m.WhenShouldTheErrorAppear,
                ),
            },
            {
              slug: 'reuse-the-same-rules',
              title: 'Reuse the same rules',
              load: () =>
                import('../lessons/reuse-the-same-rules/reuse-the-same-rules').then(
                  (m) => m.ReuseTheSameRules,
                ),
            },
            {
              slug: 'what-happens-after-submit',
              title: 'What happens after Submit?',
              load: () =>
                import('../lessons/what-happens-after-submit/what-happens-after-submit').then(
                  (m) => m.WhatHappensAfterSubmit,
                ),
            },
            {
              slug: 'a-form-in-several-steps',
              title: 'A form in several steps',
              load: () =>
                import('../lessons/a-form-in-several-steps/a-form-in-several-steps').then(
                  (m) => m.AFormInSeveralSteps,
                ),
            },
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
            {
              slug: 'keep-filters-in-the-url',
              title: 'Keep filters in the URL',
              load: () =>
                import('../lessons/keep-filters-in-the-url/keep-filters-in-the-url').then(
                  (m) => m.KeepFiltersInTheUrl,
                ),
            },
            {
              slug: 'a-layout-that-stays',
              title: 'A layout that stays',
              load: () =>
                import('../lessons/a-layout-that-stays/a-layout-that-stays').then(
                  (m) => m.ALayoutThatStays,
                ),
            },
            {
              slug: 'load-before-the-page-opens',
              title: 'Load before the page opens',
              load: () =>
                import('../lessons/load-before-the-page-opens/load-before-the-page-opens').then(
                  (m) => m.LoadBeforeThePageOpens,
                ),
            },
            {
              slug: 'leave-without-losing-changes',
              title: 'Leave without losing changes',
              load: () =>
                import('../lessons/leave-without-losing-changes/leave-without-losing-changes').then(
                  (m) => m.LeaveWithoutLosingChanges,
                ),
            },
          ],
        },
        {
          slug: 'working-with-a-server',
          title: 'Working with a server',
          question: 'What if the save fails?',
          lessons: [
            {
              slug: 'create-edit-delete',
              title: 'Create, edit, delete',
              load: () =>
                import('../lessons/create-edit-delete/create-edit-delete').then(
                  (m) => m.CreateEditDelete,
                ),
            },
            {
              slug: 'sign-in-and-stay-signed-in',
              title: 'Sign in and stay signed in',
              load: () =>
                import('../lessons/sign-in-and-stay-signed-in/sign-in-and-stay-signed-in').then(
                  (m) => m.SignInAndStaySignedIn,
                ),
            },
            {
              slug: 'search-while-typing',
              title: 'Search while typing',
              load: () =>
                import('../lessons/search-while-typing/search-while-typing').then(
                  (m) => m.SearchWhileTyping,
                ),
            },
            {
              slug: 'show-it-before-the-server-answers',
              title: 'Show it before the server answers',
              load: () =>
                import('../lessons/show-it-before-the-server-answers/show-it-before-the-server-answers').then(
                  (m) => m.ShowItBeforeTheServerAnswers,
                ),
            },
          ],
        },
        {
          slug: 'rxjs',
          title: 'RxJS you need',
          question: 'Signal or observable?',
          lessons: [
            {
              slug: 'what-is-a-stream',
              title: 'What is a stream?',
              load: () =>
                import('../lessons/what-is-a-stream/what-is-a-stream').then((m) => m.WhatIsAStream),
            },
            {
              slug: 'map-filter-wait',
              title: 'Map, filter, wait',
              load: () =>
                import('../lessons/map-filter-wait/map-filter-wait').then((m) => m.MapFilterWait),
            },
            {
              slug: 'switch-merge-concat-or-exhaust',
              title: 'Switch, merge, concat or exhaust?',
              load: () =>
                import('../lessons/switch-merge-concat-or-exhaust/switch-merge-concat-or-exhaust').then(
                  (m) => m.SwitchMergeConcatOrExhaust,
                ),
            },
            {
              slug: 'when-does-a-subscription-end',
              title: 'When does a subscription end?',
              load: () =>
                import('../lessons/when-does-a-subscription-end/when-does-a-subscription-end').then(
                  (m) => m.WhenDoesASubscriptionEnd,
                ),
            },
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
            {
              slug: 'use-it-without-a-mouse',
              title: 'Use it without a mouse',
              load: () =>
                import('../lessons/use-it-without-a-mouse/use-it-without-a-mouse').then(
                  (m) => m.UseItWithoutAMouse,
                ),
            },
            {
              slug: 'one-layout-every-screen',
              title: 'One layout, every screen',
              load: () =>
                import('../lessons/one-layout-every-screen/one-layout-every-screen').then(
                  (m) => m.OneLayoutEveryScreen,
                ),
            },
            {
              slug: 'animate-what-enters-and-leaves',
              title: 'Animate what enters and leaves',
              load: () =>
                import('../lessons/animate-what-enters-and-leaves/animate-what-enters-and-leaves').then(
                  (m) => m.AnimateWhatEntersAndLeaves,
                ),
            },
          ],
        },
        {
          slug: 'first-tests',
          title: 'First tests',
          question: 'What is worth testing?',
          lessons: [
            {
              slug: 'test-what-the-visitor-sees',
              title: 'Test what the visitor sees',
              load: () =>
                import('../lessons/test-what-the-visitor-sees/test-what-the-visitor-sees').then(
                  (m) => m.TestWhatTheVisitorSees,
                ),
            },
            {
              slug: 'test-a-service',
              title: 'Test a service',
              load: () =>
                import('../lessons/test-a-service/test-a-service').then((m) => m.TestAService),
            },
            {
              slug: 'fake-the-server',
              title: 'Fake the server',
              load: () =>
                import('../lessons/fake-the-server/fake-the-server').then((m) => m.FakeTheServer),
            },
            {
              slug: 'test-one-whole-journey',
              title: 'Test one whole journey',
              load: () =>
                import('../lessons/test-one-whole-journey/test-one-whole-journey').then(
                  (m) => m.TestOneWholeJourney,
                ),
            },
          ],
        },
        {
          slug: 'best-practices',
          title: 'Best practices',
          question: 'Where does this file go?',
          lessons: [
            {
              slug: 'where-does-this-file-go',
              title: 'Where does this file go?',
              load: () =>
                import('../lessons/where-does-this-file-go/where-does-this-file-go').then(
                  (m) => m.WhereDoesThisFileGo,
                ),
            },
            {
              slug: 'names-that-explain',
              title: 'Names that explain themselves',
              load: () =>
                import('../lessons/names-that-explain/names-that-explain').then(
                  (m) => m.NamesThatExplain,
                ),
            },
            {
              slug: 'what-may-import-what',
              title: 'What may import what?',
              load: () =>
                import('../lessons/what-may-import-what/what-may-import-what').then(
                  (m) => m.WhatMayImportWhat,
                ),
            },
            {
              slug: 'old-angular-new-angular',
              title: 'Old Angular, new Angular',
              load: () =>
                import('../lessons/old-angular-new-angular/old-angular-new-angular').then(
                  (m) => m.OldAngularNewAngular,
                ),
            },
            {
              slug: 'let-the-tools-catch-it',
              title: 'Let the tools catch it',
              load: () =>
                import('../lessons/let-the-tools-catch-it/let-the-tools-catch-it').then(
                  (m) => m.LetTheToolsCatchIt,
                ),
            },
            {
              slug: 'read-the-error-find-the-cause',
              title: 'Read the error, find the cause',
              load: () =>
                import('../lessons/read-the-error-find-the-cause/read-the-error-find-the-cause').then(
                  (m) => m.ReadTheErrorFindTheCause,
                ),
            },
            {
              slug: 'from-your-computer-to-the-web',
              title: 'From your computer to the web',
              load: () =>
                import('../lessons/from-your-computer-to-the-web/from-your-computer-to-the-web').then(
                  (m) => m.FromYourComputerToTheWeb,
                ),
            },
          ],
        },
      ],
    },
  ],
  finalProject: {
    slug: 'consolidation-project',
    title: 'Final project',
    question: 'A team task board that needs all nine topics',
    lessons: [
      {
        slug: 'team-task-board',
        title: 'Team task board',
        load: () =>
          import('../lessons/team-task-board/team-task-board').then((m) => m.TeamTaskBoard),
      },
    ],
  },
};
