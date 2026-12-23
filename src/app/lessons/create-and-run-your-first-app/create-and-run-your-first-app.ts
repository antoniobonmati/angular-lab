import { Component, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { App } from './new-project/app';

@Component({
  selector: 'app-create-and-run-your-first-app',
  imports: [App, BuildIt, CodeSample, Experiment],
  templateUrl: './create-and-run-your-first-app.html',
  styleUrls: ['../../lesson/lesson.css', './first-component.css'],
})
export class CreateAndRunYourFirstApp {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);

  protected readonly commands = `npm install -g @angular/cli@22
ng new my-first-app
cd my-first-app
ng serve`;

  protected readonly tree = `my-first-app/
  src/
    index.html    the page the browser loads
    main.ts       starts your app with App
    styles.css    styles for the whole page
    app/
      app.ts      the code of the App component
      app.html    what App shows
      app.css     how App looks (empty)
  package.json    the packages the project uses`;

  protected readonly indexCode = `<body>
  <app-root></app-root>
</body>`;

  // new-project/app.ts and app.html, which the stage runs. The spec checks they are the same.
  protected readonly appCode = `@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('my-first-app');
}`;

  protected readonly templateCode = `<h1>Hello, {{ title() }}</h1>
<p>Congratulations! Your app is running. 🎉</p>`;

  // solution/app.html, run by build-it.spec.ts.
  protected readonly solutionCode = `<h1>Hello, I am Ada</h1>
<p>I am building my first Angular app.</p>`;

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
