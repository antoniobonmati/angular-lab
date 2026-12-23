import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-messages',
  template: `
    <button type="button" class="add" (click)="add()">Add a message</button>
    <ul>
      @for (message of messages(); track message) {
        <li animate.enter="entering" animate.leave="leaving">
          <span>Message {{ message }}</span>
          <button
            type="button"
            [attr.aria-label]="'Dismiss message ' + message"
            (click)="dismiss(message)"
          >
            Dismiss
          </button>
        </li>
      }
    </ul>
  `,
  styles: `
    .entering {
      animation: fade 0.4s ease;
    }

    .leaving {
      animation: fade 0.4s ease reverse forwards;
    }

    @keyframes fade {
      from {
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .entering,
      .leaving {
        animation: none;
      }
    }
  `,
})
export class Messages {
  private latest = 1;
  protected readonly messages = signal([1]);

  protected add(): void {
    const message = ++this.latest;
    this.messages.update((messages) => [...messages, message]);
  }

  protected dismiss(message: number): void {
    this.messages.update((messages) => messages.filter((other) => other !== message));
  }
}
