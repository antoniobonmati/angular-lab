import { Component } from '@angular/core';
import { CURRICULUM, FINAL_PROJECT } from '../curriculum';
import { OpeningQuestion } from './opening-question';
import { TopicTree } from './topic-tree';

@Component({
  selector: 'app-home-page',
  imports: [OpeningQuestion, TopicTree],
  template: `
    <app-opening-question />
    <div class="intro">
      <h2>See what Angular does with your code</h2>
      <p>
        Predict the result, run it, and watch the answer appear on a live diagram. Free, no account.
        Your progress stays in this browser.
      </p>
    </div>
    <app-topic-tree [groups]="groups" [finalProject]="finalProject" />
  `,
  styles: `
    :host {
      display: block;
      max-width: 1440px;
      margin: auto;
      padding: clamp(4px, 1vw, 12px) clamp(16px, 4vw, 56px) 72px;
    }

    .intro {
      max-width: 42rem;
      margin: clamp(48px, 8vw, 88px) auto 0;
      text-align: center;
    }

    h2 {
      font-size: clamp(2.1rem, 4.4vw, 3.4rem);
      line-height: 1.08;
      letter-spacing: -0.025em;
      text-wrap: balance;
    }

    p {
      max-width: 36rem;
      margin: 18px auto 26px;
      color: var(--soft);
      font-size: 1.1rem;
    }

    @media (max-width: 860px) {
      .intro {
        margin-inline: 0;
        text-align: left;
      }

      p {
        margin-inline: 0;
      }
    }
  `,
})
export class HomePage {
  protected readonly groups = CURRICULUM;
  protected readonly finalProject = FINAL_PROJECT;
}
