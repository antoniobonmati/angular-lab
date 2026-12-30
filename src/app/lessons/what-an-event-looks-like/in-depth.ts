import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Four fields, and a blank line</h3>
        <p>
          A field is a line like <code>data: hello</code>. <code>data</code> is the text of the
          event. <code>event</code> gives it a name; without one, the page hears it as
          <code>message</code>. <code>id</code> marks what the page has seen; an empty
          <code>id</code> forgets the last one. <code>retry</code> says how long to wait before
          connecting again, in milliseconds, and only digits count. The blank line sends the event.
        </p>
        <app-code-sample [code]="fieldsCode" mark="retry: 500" />
      </section>

      <section>
        <h3>One space after the colon</h3>
        <p>
          <code>data: 1</code> and <code>data:1</code> are the same: the browser takes one space off
          after the colon, and no more. <code>data: 1</code> arrives with two spaces.
        </p>
      </section>

      <section>
        <h3>Comments are for the browser to ignore</h3>
        <p>
          A line that starts with a colon is a comment. The page never sees it. Servers send one now
          and then so that something crosses the line while nothing happens.
        </p>
      </section>

      <section>
        <h3>Several data lines are one event</h3>
        <p>
          Two <code>data</code> lines before the blank line arrive as one event, joined with a
          newline. That is also how a long event stays readable on the server.
        </p>
        <app-code-sample [code]="multilineCode" mark="data: two" />
      </section>

      <section>
        <h3>The text is not typed</h3>
        <p>
          <code>event.data</code> is a string, whatever the server meant to send. Parse it, then
          check what you got, before the page trusts it.
        </p>
        <app-code-sample [code]="jsonCode" mark="JSON.parse(data)" />
      </section>

      <section>
        <h3>An event that never ends</h3>
        <p>
          Nothing arrives before the blank line. If the connection ends first, the browser throws
          the unfinished text away. A stream cut into small chunks still works: the browser waits
          for the end, however late it comes.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly fieldsCode = `id: 41
event: order-paid
retry: 500
data: {"order":1}`;

  protected readonly multilineCode = `data: one
data: two

// the page hears one event: "one\\ntwo"`;

  protected readonly jsonCode = `source.onmessage = ({ data }) => {
  const parsed: unknown = JSON.parse(data);
  if (typeof parsed === 'object' && parsed !== null && 'order' in parsed) {
    const { order } = parsed as { order: unknown };
    if (typeof order === 'number') {
      latest.set(order);
    }
  }
};`;
}
