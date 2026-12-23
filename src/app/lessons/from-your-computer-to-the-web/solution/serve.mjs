// node serve.mjs dist/shop/browser 8080
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const [folder, port = '8080'] = process.argv.slice(2);
const types = { '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript' };

const server = createServer(async (request, response) => {
  // Reading it as a URL removes "..", so nobody can walk out of the folder.
  let { pathname } = new URL(request.url, 'http://localhost');
  let body = await readFile(join(folder, pathname)).catch(() => null);
  if (body === null && !extname(pathname)) {
    // A page address: hand over the app, and let its router read the address.
    pathname = '/index.html';
    body = await readFile(join(folder, pathname));
  }
  if (body === null) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'content-type': types[extname(pathname)] ?? 'application/octet-stream',
  });
  response.end(body);
});

server.listen(Number(port), () => console.log(`http://localhost:${server.address().port}`));
