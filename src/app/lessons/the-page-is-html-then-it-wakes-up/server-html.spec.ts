// The HTML the lesson wakes is what Angular's server platform writes today, not a copy by hand.
import { renderOnServer } from '../html-before-javascript/render-server';
import { counterProviders, PressCounter } from './demo';
import { NO_REPLAY_HTML, REPLAY_HTML } from './server-html';

const body = (html: string) => html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));

describe('The page is HTML, then it wakes up: the server HTML', () => {
  it.each([
    [true, REPLAY_HTML],
    [false, NO_REPLAY_HTML],
  ])('is what the server platform writes (replay: %s)', async (replay, html) => {
    expect(body(await renderOnServer(PressCounter, counterProviders(replay)))).toBe(html);
  });
});
