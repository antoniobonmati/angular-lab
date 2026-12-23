// The HTML the lesson wakes is what Angular's server platform writes today, not a copy by hand.
import { renderOnServer } from '../html-before-javascript/render-server';
import { boardProviders, PriceBoard } from './demo';
import { BOARD_HTML } from './server-html';

const body = (html: string) => html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));

/**
 * The server numbers templates ("t0", "t1") as one process meets them, so the numbers depend on
 * what it rendered before. Only which ones are the same counts.
 */
function renumbered(html: string): string {
  const seen: string[] = [];
  return html.replace(/"t\d+"/g, (id) => {
    if (!seen.includes(id)) seen.push(id);
    return `"t${seen.indexOf(id)}"`;
  });
}

describe('Wake only what changed: the server HTML', () => {
  it('is what the server platform writes', async () => {
    const html = body(await renderOnServer(PriceBoard, boardProviders()));

    expect(renumbered(html)).toBe(renumbered(BOARD_HTML));
  });
});
