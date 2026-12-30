# Live data and event-driven Angular

Twelve lessons in a new group, Live, of the Deep knowledge level: from polling to Server-Sent Events to event-driven design.
Branch: `feat/live-data`, from `feat/three-levels` · Delivery: local commits, `ask-on-risk` · Rules: `AGENTS.md`, "Adding a lesson" and "The demo event server" in `README.md`.

## Specs

- S1: "Do we have options for polling, websocects and event driven archichetrure? in advanded options?" The site had none.
- S2: "I meant Server-Sent Events: that derives for event drivent so build it! i use more lessons make it more specific if you consider it".
- S3 (every lesson): the shape of `streams-into-signals/`: one question answered by a number (`Experiment`), with a legend that starts "How many" or "Which position"; a switch that changes the answer and asks for a new prediction; real code running in the demo, never simulated counts; why; "The code behind it"; "In depth"; "Now build it". English, short plain sentences, no metaphor that needs explaining. Works by keyboard, at 390 and 1440 px, in both themes, and stops everything it started when the visitor leaves.
- S4 (truth): each claim about Angular, `EventSource`, `WebSocket` or RxJS is checked in `claims.spec.ts`, in the installed source, or against the HTML/WebSocket specification or a real browser. What cannot be checked is not said.
- S5 (now build it): works in the visitor's own new Angular project. For events they run the practice server, `src/app/lessons/let-the-server-speak-first/server.mjs` (`node server.mjs`, port 4300), which the lesson "Let the server speak first" shows in full; later lessons link to it with `routerLink="/learn/live-data/let-the-server-speak-first"`. Its addresses: `/orders/stream` (named events `order-placed`, `order-paid`, `order-shipped`, data `{"order":1}`, ids, one every 2 s, replay after `Last-Event-ID`), `/drop` (ends every connection), anything else answers `{"events":n,"open":n}`. The solution uses the real `EventSource`; tests replace the global with `DemoEventServer.connect`.
- S6 (no overlap): "Streams into signals" already teaches `toSignal`/`toObservable`; "Which response wins the race?" teaches cancelled requests; "When does a subscription end?" teaches unsubscribing. Link or say it in one line; do not teach it again.

### Live data (`live-data`)

- S7 `ask-every-few-seconds`: polling. The server's value changes a few times; the page asks on a timer. How many of the requests bring something new? Switch: ask less often, and see a change missed or late. In depth: a slow answer and overlapping requests (`exhaustMap`, or waiting after the answer), a hidden tab (`document.visibilityState`), waiting longer after failures, stopping when the component goes, `httpResource.reload()`.
- S8 `let-the-server-speak-first`: `EventSource`. How many requests bring five updates? Switch: the same updates by polling. In depth: `text/event-stream`, one way only, wrapping it in `resource({ stream })` (say its stability as the installed version states it), only text, no custom headers and what to do about signing in, prerendering has no `EventSource`. Build it introduces and shows `server.mjs`.
- S9 `a-conversation-both-ways`: `WebSocket`. After the line drops, how many times does the browser connect again by itself? 0. Switch: with our own reconnect. In depth: `readyState` before `send()`, growing waits with a random part, `close` codes, messages have no names or ids so you design them, `webSocket()` from `rxjs/webSocket`, authentication and origin. The build-it needs a WebSocket server the visitor can start without writing one; check that it works before promising it.
- S10 `polling-sse-or-websocket`: choosing. The same small scenario over the three; how many requests or connections each takes, measured by the demo. A table by direction, freshness, reconnecting, server cost and what a proxy sees; start from the simplest that is fresh enough. Build it: put the source of the data behind one Angular token, so a component does not know which of the three it is.

### Server-Sent Events (`server-sent-events`)

- S11 `what-an-event-looks-like`: the wire format. Given a raw stream, how many events does the page get? A comment, an event without data and one without its final blank line are not events. Switch: add the missing blank line. In depth: `data`, `event`, `id`, `retry`, comments as heartbeat, several data lines, JSON and validating it, since the server's text is not typed.
- S12 `give-every-event-a-name`: named events. `onmessage` is listening and three events arrive, two of them named; how many does it hear? Switch: `addEventListener` for the names. In depth: a typed map of events in TypeScript with a discriminated union, one stream with several names, a name nobody listens to is silent, new names do not break old pages.
- S13 `close-what-you-open`: closing. The visitor opens and leaves the page three times; how many connections stay open? Switch: `DestroyRef`/Observable teardown closes it. In depth: Angular does not close it for you, six connections per site over HTTP/1.1 and not over HTTP/2, what `close()` does and that it fires no event, hidden pages, `takeUntilDestroyed` on a wrapped source.
- S14 `come-back-without-losing-events`: reconnecting. Events happen while the line is down; how many does the page miss? Switch: the server sends ids and replays after `Last-Event-ID`. In depth: `error` with `readyState` CONNECTING or CLOSED, `retry:`, when the browser gives up, showing "reconnecting" to people, the server must keep its recent events, loading a fresh copy when the gap is too big.

### Event-driven Angular (`event-driven`)

- S15 `say-what-happened`: an event against a command. An order is paid and several parts of the page react; how many of them does the sender know? 0. Switch: the version that calls each one. In depth: names in the past tense, a typed event stream in a service, `Subject` keeps nothing for who arrives late, output against event bus: one parent and child need only an output, when a bus makes code hard to follow, who may publish, and what the same words mean on the backend in two sentences.
- S16 `build-the-state-from-events`: events in, state out. A list of events goes through one reducer; what is the state, as a number? Switch: the same events in another order, or one left out. In depth: a pure reducer, a signal holds the last value and not the events (so reduce in the listener, never through a signal of the last event), a snapshot first and then events, `computed` for what derives.
- S17 `one-connection-many-readers`: sharing. Three components show the same live data; how many connections? Switch: one shared in a service with `share()` or a root service. In depth: `share` against `shareReplay({ bufferSize: 1, refCount: true })`, who closes it and when, a late reader, a second tab is another connection (`BroadcastChannel` in one line).
- S18 `the-same-event-twice`: delivered at least once. After reconnecting, the server sends an event again; how much does the total say? Switch: ignore ids already seen. In depth: why at least once and not exactly once, `lastEventId` and an id in the data, events that set against events that add, keeping the seen ids small, events out of order and a version number.

## Tasks

- [x] L1 (S2, S5) Syllabus, `DemoEventServer`, its comparison with the real `EventSource`, the practice server, a level map with four groups. Route: parent inline. Commit: `feat: add a Live group and a demo event server`.
- [ ] L2 (S3-S10) Topic Live data. Route: gentle-ai-worker, own worktree.
- [ ] L3 (S3-S6, S11-S14) Topic Server-Sent Events. Route: gentle-ai-worker, own worktree.
- [ ] L4 (S3-S6, S15-S18) Topic Event-driven Angular. Route: gentle-ai-worker, own worktree.
- [ ] L5 (all) Merge, full checks, claims verified by an independent reader, screenshots, docs. Route: parent; gentle-ai-verify.

## Log

- L1 (owner requests, verbatim): "Do we have options for polling, websocects and event driven archichetrure? in advanded options?"; then, to a proposal of one topic Live data with five lessons: "I meant Server-Sent Events: that derives for event drivent so build it! i use more lessons make it more specific if you consider it".
- L2: Read as twelve lessons in three topics, so they fill one group like the others. The level goes from nine topics to twelve; its final project keeps the first nine.
