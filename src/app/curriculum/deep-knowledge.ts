// The Deep knowledge level: one file per level, so each can grow on its own (S28).
import type { Level } from '../curriculum';

export const DEEP_KNOWLEDGE: Level = {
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
              load: () =>
                import('../lessons/when-computed-runs-again/when-computed-runs-again').then(
                  (m) => m.WhenComputedRunsAgain,
                ),
            },
            {
              slug: 'choice-that-resets',
              title: 'A choice that resets when its list changes',
              load: () =>
                import('../lessons/choice-that-resets/choice-that-resets').then(
                  (m) => m.ChoiceThatResets,
                ),
            },
            {
              slug: 'when-an-effect-is-wrong',
              title: 'When an effect is the wrong tool',
              load: () =>
                import('../lessons/when-an-effect-is-wrong/when-an-effect-is-wrong').then(
                  (m) => m.WhenAnEffectIsWrong,
                ),
            },
            {
              slug: 'what-re-renders',
              title: 'What makes a component re-render?',
              load: () =>
                import('../lessons/what-re-renders/what-re-renders').then((m) => m.WhatReRenders),
            },
            {
              slug: 'where-does-this-state-live',
              title: 'Where does this state live?',
              load: () =>
                import('../lessons/where-does-this-state-live/where-does-this-state-live').then(
                  (m) => m.WhereDoesThisStateLive,
                ),
            },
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
              load: () =>
                import('../lessons/inputs-outputs-two-way/inputs-outputs-two-way').then(
                  (m) => m.InputsOutputsTwoWay,
                ),
            },
            {
              slug: 'content-projection',
              title: 'Let the parent fill the gaps',
              load: () =>
                import('../lessons/content-projection/content-projection').then(
                  (m) => m.ContentProjection,
                ),
            },
            {
              slug: 'reach-into-your-template',
              title: 'Reach into your own template',
              load: () =>
                import('../lessons/reach-into-your-template/reach-into-your-template').then(
                  (m) => m.ReachIntoYourTemplate,
                ),
            },
            {
              slug: 'transform-values-for-display',
              title: 'Transform values for display',
              load: () =>
                import('../lessons/transform-values-for-display/transform-values-for-display').then(
                  (m) => m.TransformValuesForDisplay,
                ),
            },
            {
              slug: 'behavior-without-inheritance',
              title: 'Add behavior without inheritance',
              load: () =>
                import('../lessons/behavior-without-inheritance/behavior-without-inheritance').then(
                  (m) => m.BehaviorWithoutInheritance,
                ),
            },
            {
              slug: 'guide-focus-announce-changes',
              title: 'Guide focus, announce changes',
              load: () =>
                import('../lessons/guide-focus-announce-changes/guide-focus-announce-changes').then(
                  (m) => m.GuideFocusAnnounceChanges,
                ),
            },
            {
              slug: 'stop-xss-at-the-template',
              title: 'Stop XSS at the template',
              load: () =>
                import('../lessons/stop-xss-at-the-template/stop-xss-at-the-template').then(
                  (m) => m.StopXssAtTheTemplate,
                ),
            },
            {
              slug: 'open-a-dialog-from-code',
              title: 'Open a dialog from code',
              load: () =>
                import('../lessons/open-a-dialog-from-code/open-a-dialog-from-code').then(
                  (m) => m.OpenADialogFromCode,
                ),
            },
          ],
        },
        {
          slug: 'signal-forms',
          title: 'Signal Forms',
          question: 'Where does a validation error live?',
          lessons: [
            {
              slug: 'a-form-is-a-signal',
              title: 'A form is a signal',
              load: () =>
                import('../lessons/a-form-is-a-signal/a-form-is-a-signal').then(
                  (m) => m.AFormIsASignal,
                ),
            },
            {
              slug: 'rules-across-fields',
              title: 'Rules that depend on another field',
              load: () =>
                import('../lessons/rules-across-fields/rules-across-fields').then(
                  (m) => m.RulesAcrossFields,
                ),
            },
            {
              slug: 'ask-the-server',
              title: 'Ask the server if a name is free',
              load: () =>
                import('../lessons/ask-the-server/ask-the-server').then((m) => m.AskTheServer),
            },
            {
              slug: 'lists-of-fields',
              title: 'Lists of fields',
              load: () =>
                import('../lessons/lists-of-fields/lists-of-fields').then((m) => m.ListsOfFields),
            },
            {
              slug: 'your-own-control',
              title: 'Build your own control',
              load: () =>
                import('../lessons/your-own-control/your-own-control').then(
                  (m) => m.YourOwnControl,
                ),
            },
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
            {
              slug: 'two-injector-trees',
              title: 'Two injector trees, one lookup',
              load: () =>
                import('../lessons/two-injector-trees/two-injector-trees').then(
                  (m) => m.TwoInjectorTrees,
                ),
            },
            {
              slug: 'where-the-search-stops',
              title: 'Where the search starts and stops',
              load: () =>
                import('../lessons/where-the-search-stops/where-the-search-stops').then(
                  (m) => m.WhereTheSearchStops,
                ),
            },
            {
              slug: 'inject-a-non-class',
              title: 'Inject something that is not a class',
              load: () =>
                import('../lessons/inject-a-non-class/inject-a-non-class').then(
                  (m) => m.InjectANonClass,
                ),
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
                import('../lessons/how-many-instances/how-many-instances').then(
                  (m) => m.HowManyInstances,
                ),
            },
            {
              slug: 'when-an-instance-dies',
              title: 'When does an instance die?',
              load: () =>
                import('../lessons/when-an-instance-dies/when-an-instance-dies').then(
                  (m) => m.WhenAnInstanceDies,
                ),
            },
            {
              slug: 'private-to-the-view',
              title: 'Private to the view',
              load: () =>
                import('../lessons/private-to-the-view/private-to-the-view').then(
                  (m) => m.PrivateToTheView,
                ),
            },
            {
              slug: 'swap-the-class',
              title: 'Swap the class, keep the name',
              load: () =>
                import('../lessons/swap-the-class/swap-the-class').then((m) => m.SwapTheClass),
            },
            {
              slug: 'multi-providers',
              title: 'Many values, one token',
              load: () =>
                import('../lessons/multi-providers/multi-providers').then((m) => m.MultiProviders),
            },
          ],
        },
        {
          slug: 'routing',
          title: 'Routing',
          question: 'Why did my component not reload?',
          lessons: [
            {
              slug: 'share-a-store',
              title: 'Share a store across child routes',
              load: () =>
                import('../lessons/share-a-store/share-a-store').then((m) => m.ShareAStore),
            },
            {
              slug: 'same-component-new-parameter',
              title: 'Same component, new parameter',
              load: () =>
                import('../lessons/same-component-new-parameter/same-component-new-parameter').then(
                  (m) => m.SameComponentNewParameter,
                ),
            },
            {
              slug: 'lazy-routes',
              title: 'Load a route only when needed',
              load: () => import('../lessons/lazy-routes/lazy-routes').then((m) => m.LazyRoutes),
            },
            {
              slug: 'guard-a-visit',
              title: 'Stop or redirect a visit',
              load: () =>
                import('../lessons/guard-a-visit/guard-a-visit').then((m) => m.GuardAVisit),
            },
            {
              slug: 'animate-between-pages',
              title: 'Animate between pages',
              load: () =>
                import('../lessons/animate-between-pages/animate-between-pages').then(
                  (m) => m.AnimateBetweenPages,
                ),
            },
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
            {
              slug: 'which-response-wins',
              title: 'Which response wins the race?',
              load: () =>
                import('../lessons/which-response-wins/which-response-wins').then(
                  (m) => m.WhichResponseWins,
                ),
            },
            {
              slug: 'event-loop-what-runs-first',
              title: 'The event loop: what runs first?',
              load: () =>
                import('../lessons/event-loop-what-runs-first/event-loop-what-runs-first').then(
                  (m) => m.EventLoopWhatRunsFirst,
                ),
            },
            {
              slug: 'what-await-really-does',
              title: 'What does await really do?',
              load: () =>
                import('../lessons/what-await-really-does/what-await-really-does').then(
                  (m) => m.WhatAwaitReallyDoes,
                ),
            },
            {
              slug: 'one-long-task-freezes',
              title: 'Why does one slow task freeze the page?',
              load: () =>
                import('../lessons/one-long-task-freezes/one-long-task-freezes').then(
                  (m) => m.OneLongTaskFreezes,
                ),
            },
            {
              slug: 'what-every-request-carries',
              title: 'What every request carries',
              load: () =>
                import('../lessons/what-every-request-carries/what-every-request-carries').then(
                  (m) => m.WhatEveryRequestCarries,
                ),
            },
            {
              slug: 'failures-in-one-place',
              title: 'Handle every failure in one place',
              load: () =>
                import('../lessons/failures-in-one-place/failures-in-one-place').then(
                  (m) => m.FailuresInOnePlace,
                ),
            },
            {
              slug: 'streams-into-signals',
              title: 'Streams into signals',
              load: () =>
                import('../lessons/streams-into-signals/streams-into-signals').then(
                  (m) => m.StreamsIntoSignals,
                ),
            },
          ],
        },
        {
          slug: 'performance',
          title: 'Performance',
          question: 'What loads before anyone sees it?',
          lessons: [
            {
              slug: 'find-what-is-slow-first',
              title: 'Find what is slow first',
              load: () =>
                import('../lessons/find-what-is-slow-first/find-what-is-slow-first').then(
                  (m) => m.FindWhatIsSlowFirst,
                ),
            },
            {
              slug: 'load-when-seen',
              title: 'Load it when it is seen',
              load: () =>
                import('../lessons/load-when-seen/load-when-seen').then((m) => m.LoadWhenSeen),
            },
            {
              slug: 'show-images-without-slowing-the-page',
              title: 'Show images without slowing the page',
              load: () =>
                import('../lessons/show-images-without-slowing-the-page/show-images-without-slowing-the-page').then(
                  (m) => m.ShowImagesWithoutSlowingThePage,
                ),
            },
            {
              slug: 'html-before-javascript',
              title: 'HTML before JavaScript',
              load: () =>
                import('../lessons/html-before-javascript/html-before-javascript').then(
                  (m) => m.HtmlBeforeJavascript,
                ),
            },
            {
              slug: 'the-page-is-html-then-it-wakes-up',
              title: 'The page is HTML, then it wakes up',
              load: () =>
                import('../lessons/the-page-is-html-then-it-wakes-up/the-page-is-html-then-it-wakes-up').then(
                  (m) => m.ThePageIsHtmlThenItWakesUp,
                ),
            },
            {
              slug: 'wake-only-what-changed',
              title: 'Wake only what changed',
              load: () =>
                import('../lessons/wake-only-what-changed/wake-only-what-changed').then(
                  (m) => m.WakeOnlyWhatChanged,
                ),
            },
            {
              slug: 'renders-without-zones',
              title: 'Renders without zones',
              load: () =>
                import('../lessons/renders-without-zones/renders-without-zones').then(
                  (m) => m.RendersWithoutZones,
                ),
            },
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
              load: () =>
                import('../lessons/replace-one-provider/replace-one-provider').then(
                  (m) => m.ReplaceOneProvider,
                ),
            },
            {
              slug: 'test-a-route',
              title: 'Test a route with its guards',
              load: () => import('../lessons/test-a-route/test-a-route').then((m) => m.TestARoute),
            },
          ],
        },
      ],
    },
    {
      title: 'Live',
      topics: [
        {
          slug: 'live-data',
          title: 'Live data',
          question: 'Who speaks first, page or server?',
          lessons: [
            {
              slug: 'ask-every-few-seconds',
              title: 'Ask again every few seconds',
              load: () =>
                import('../lessons/ask-every-few-seconds/ask-every-few-seconds').then(
                  (m) => m.AskEveryFewSeconds,
                ),
            },
            {
              slug: 'let-the-server-speak-first',
              title: 'Let the server speak first',
              load: () =>
                import('../lessons/let-the-server-speak-first/let-the-server-speak-first').then(
                  (m) => m.LetTheServerSpeakFirst,
                ),
            },
            {
              slug: 'a-conversation-both-ways',
              title: 'A conversation both ways',
              load: () =>
                import('../lessons/a-conversation-both-ways/a-conversation-both-ways').then(
                  (m) => m.AConversationBothWays,
                ),
            },
            {
              slug: 'polling-sse-or-websocket',
              title: 'Polling, SSE or WebSocket?',
              load: () =>
                import('../lessons/polling-sse-or-websocket/polling-sse-or-websocket').then(
                  (m) => m.PollingSseOrWebsocket,
                ),
            },
          ],
        },
        {
          slug: 'server-sent-events',
          title: 'Server-Sent Events',
          question: 'What happens when the line drops?',
          lessons: [
            {
              slug: 'what-an-event-looks-like',
              title: 'What an event looks like',
              load: () =>
                import('../lessons/what-an-event-looks-like/what-an-event-looks-like').then(
                  (m) => m.WhatAnEventLooksLike,
                ),
            },
            {
              slug: 'give-every-event-a-name',
              title: 'Give every event a name',
              load: () =>
                import('../lessons/give-every-event-a-name/give-every-event-a-name').then(
                  (m) => m.GiveEveryEventAName,
                ),
            },
            {
              slug: 'close-what-you-open',
              title: 'Close what you open',
              load: () =>
                import('../lessons/close-what-you-open/close-what-you-open').then(
                  (m) => m.CloseWhatYouOpen,
                ),
            },
            {
              slug: 'come-back-without-losing-events',
              title: 'Come back without losing events',
              load: () =>
                import('../lessons/come-back-without-losing-events/come-back-without-losing-events').then(
                  (m) => m.ComeBackWithoutLosingEvents,
                ),
            },
          ],
        },
        {
          slug: 'event-driven',
          title: 'Event-driven Angular',
          question: 'Who needs to know that it happened?',
          lessons: [
            {
              slug: 'say-what-happened',
              title: 'Say what happened, not what to do',
              load: () =>
                import('../lessons/say-what-happened/say-what-happened').then(
                  (m) => m.SayWhatHappened,
                ),
            },
            {
              slug: 'build-the-state-from-events',
              title: 'Build the state from events',
              load: () =>
                import('../lessons/build-the-state-from-events/build-the-state-from-events').then(
                  (m) => m.BuildTheStateFromEvents,
                ),
            },
            {
              slug: 'one-connection-many-readers',
              title: 'One connection, many readers',
              load: () =>
                import('../lessons/one-connection-many-readers/one-connection-many-readers').then(
                  (m) => m.OneConnectionManyReaders,
                ),
            },
            {
              slug: 'the-same-event-twice',
              title: 'The same event twice',
              load: () =>
                import('../lessons/the-same-event-twice/the-same-event-twice').then(
                  (m) => m.TheSameEventTwice,
                ),
            },
          ],
        },
      ],
    },
  ],
  finalProject: {
    slug: 'final-project',
    title: 'Final project',
    question: 'One app from the first nine topics',
    lessons: [
      {
        slug: 'conference-planner',
        title: 'Conference planner',
        load: () =>
          import('../lessons/conference-planner/conference-planner').then(
            (m) => m.ConferencePlanner,
          ),
      },
    ],
  },
};
