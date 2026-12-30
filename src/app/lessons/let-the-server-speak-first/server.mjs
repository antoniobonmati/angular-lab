// A practice server. Start it with: node server.mjs
import { createServer } from 'node:http';

const steps = ['order-placed', 'order-paid', 'order-shipped'];
const history = [];
const open = new Set();

const write = (response, { id, type, order }) =>
  response.write(`id: ${id}\nevent: ${type}\ndata: ${JSON.stringify({ order })}\n\n`);

// Every two seconds the next thing happens to an order.
setInterval(() => {
  const count = history.length;
  const event = {
    id: count + 1,
    type: steps[count % 3],
    order: Math.floor(count / 3) + 1,
  };
  history.push(event);
  for (const response of open) write(response, event);
}, 2000);

const server = createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', '*');

  if (request.url === '/orders/stream') {
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
    });
    response.write('retry: 1000\n\n');
    // A page that comes back says what it saw last; send what it missed.
    const last = Number(request.headers['last-event-id'] ?? history.length);
    for (const event of history.slice(last)) write(response, event);
    open.add(response);
    request.on('close', () => open.delete(response));
    return;
  }

  if (request.url === '/drop') for (const response of open) response.end();
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ events: history.length, open: open.size }));
});

server.listen(4300, () => console.log('Orders on http://localhost:4300'));
