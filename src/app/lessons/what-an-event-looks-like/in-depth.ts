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
          <code>message</code>. <code>id</code> is the event's id, and the browser remembers the
          last one; an empty <code>id</code> forgets it. <code>retry</code> says how long to wait
          before connecting again, in milliseconds, and only digits count. The blank line ends the
          event.
        </p>
        <app-code-sample [code]="fieldsCode" mark="retry: 500" />
      </section>

      <section>
        <h3>One space after the colon</h3>
        <p>
          <code>data: 1</code> and <code>data:1</code> are the same: the browser takes one space off
          after the colon, and no more. With two spaces, <code>data:&nbsp;&nbsp;1</code>, one of
          them arrives: the text is a space and then <code>1</code>.
        </p>
      </section>

      <section>
        <h3>Comments are for the browser to ignore</h3>
        <p>
          A line that starts with a colon is a comment. The page never sees it. Servers send one now
          and then, so that the connection is not silent while nothing happens.
        </p>
      </section>

      <section>
        <h3>Several data lines are one event</h3>
        <p>
          Two <code>data</code> lines before the blank line arrive as one event, joined with a
          newline. A server uses this to send text that has line breaks: one <code>data</code> line
          for each line of the text.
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
        <h3>An unfinished event</h3>
        <p>
          The page gets no event before its blank line. If the connection ends first, the browser
          throws the unfinished event away. A server may send one event in several pieces: the
          browser puts them together and waits for the blank line.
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
