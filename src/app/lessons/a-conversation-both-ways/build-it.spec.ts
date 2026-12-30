/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Subscription } from 'rxjs';
import { AConversationBothWays } from './a-conversation-both-ways';
import { InDepth } from './in-depth';
import { Chat } from './reconnect';
import { prices } from './rx-socket';

/** A file of this lesson from its first declaration: all of it but the imports. */
const declarations = (file: string) =>
  readFileSync(`src/app/lessons/a-conversation-both-ways/${file}`, 'utf8')
    .split(/^import[\s\S]*?from '[^']+';\n/m)
    .at(-1)!
    .trim();

/** What the browser's WebSocket does, driven by the test. */
class FakeSocket {
  static made: FakeSocket[] = [];
  readyState = 0;
  readonly sent: string[] = [];
  onopen: ((event: object) => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: ((event: object) => void) | null = null;
  onclose: ((event: { code: number; wasClean: boolean }) => void) | null = null;

  constructor(readonly url: string) {
    FakeSocket.made.push(this);
  }

  send(text: string): void {
    this.sent.push(text);
  }

  close(): void {
    this.readyState = 3;
  }

  open(): void {
    this.readyState = 1;
    this.onopen?.({});
  }

  /** The line is lost, or nothing listens: error, then close 1006. */
  drop(): void {
    this.readyState = 3;
    this.onerror?.({});
    this.onclose?.({ code: 1006, wasClean: false });
  }

  /** The server says goodbye, as wscat does on Ctrl+C. */
  end(): void {
    this.readyState = 3;
    this.onclose?.({ code: 1005, wasClean: true });
  }
}

const newest = () => FakeSocket.made.at(-1)!;
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe('A conversation both ways: the solutions', () => {
  beforeEach(() => {
    FakeSocket.made = [];
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', FakeSocket);
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the whole solution file, as it is tested', async () => {
    const fixture = TestBed.createComponent(AConversationBothWays);
    fixture.componentRef.setInput('slug', 'a-conversation-both-ways');
    await wait(0);
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );

    expect(shown).toEqual([declarations('reconnect.ts')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('2 ** this.tries++');
  });

  async function chat() {
    const fixture = TestBed.createComponent(Chat);
    await wait(0);
    const host: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!;
    const press = async (name: string) => {
      button(name).click();
      await wait(0);
    };
    const text = () => host.textContent?.replace(/\s+/g, ' ') ?? '';
    const act = async (work: () => void) => {
      work();
      await wait(0);
    };
    return { fixture, host, button, press, text, act };
  }

  it('shows what arrives, and sends only when the line is open', async () => {
    const page = await chat();
    expect(newest().url).toBe('ws://localhost:4301');
    expect(page.button('Send hello').disabled).toBe(true);

    await page.act(() => newest().open());
    await page.act(() => newest().onmessage?.({ data: 'typed in the terminal' }));
    await page.press('Send hello');

    expect(page.text()).toContain('The line is open.');
    expect(page.text()).toContain('received: typed in the terminal');
    expect(newest().sent).toEqual(['hello from the page']);
  });

  it('tries again after 1, 2 and 4 seconds plus a random part, and starts again after a success', async () => {
    const page = await chat();
    await page.act(() => newest().open());
    // Ctrl+C in wscat is a normal close; then nothing listens, and each try is lost.
    const losses = [() => newest().end(), () => newest().drop(), () => newest().drop()];

    for (const [index, delay] of [1500, 2500, 4500].entries()) {
      const before = FakeSocket.made.length;
      losses[index]();
      await wait(delay - 1);
      expect(FakeSocket.made.length).toBe(before);
      await wait(1);
      expect(FakeSocket.made.length).toBe(before + 1);
    }
    newest().open();
    newest().drop();
    await wait(10);

    expect([...page.host.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([
      'connected',
      'closed (code 1005), trying again in 1.5 s',
      'closed (code 1006), trying again in 2.5 s',
      'closed (code 1006), trying again in 4.5 s',
      'connected',
      'closed (code 1006), trying again in 1.5 s',
    ]);
  });

  it('closes the open socket when it is removed, and does not try again', async () => {
    const page = await chat();
    await page.act(() => newest().open());

    await page.press('Remove');
    const socket = newest();
    expect(socket.readyState).toBe(3);
    socket.onclose?.({ code: 1005, wasClean: true }); // the close event comes later
    await wait(60_000);

    expect(FakeSocket.made.length).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('forgets the waiting try when it is removed', async () => {
    const page = await chat();
    await page.act(() => newest().drop());

    await page.press('Remove');
    await wait(60_000);

    expect(FakeSocket.made.length).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('shows the rxjs sample of "In depth" exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(InDepth);
    await wait(0);
    const shown = [...(fixture.nativeElement as HTMLElement).querySelectorAll('code')].map((code) =>
      code.textContent?.trim(),
    );

    expect(shown).toContain(declarations('rx-socket.ts'));
  });

  it('the rxjs sample tries again after a lost line and after a normal close', async () => {
    const heard: unknown[] = [];
    const subscription: Subscription = prices().subscribe((price) => heard.push(price));
    const tryAfter = async (delay: number) => {
      const before = FakeSocket.made.length;
      await wait(delay - 1);
      expect(FakeSocket.made.length).toBe(before);
      await wait(1);
      expect(FakeSocket.made.length).toBe(before + 1);
    };

    newest().open();
    newest().end();
    await tryAfter(1500);
    newest().drop();
    await tryAfter(2500);
    newest().open();
    newest().onmessage?.({ data: '{"price":4}' });
    newest().drop();
    await tryAfter(1500); // a message arrived, so the count started again

    subscription.unsubscribe();
    await wait(60_000);
    expect(heard).toEqual([{ price: 4 }]);
    expect(FakeSocket.made.length).toBe(4);
  });
});
