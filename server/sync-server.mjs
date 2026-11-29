// Servidor mínimo para demostrar la sincronización. Guarda en memoria.
// Uso: npm run server
import { createServer } from 'node:http';

const quotes = new Map();

createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  const id = req.url.match(/^\/quotes\/([\w-]+)$/)?.[1];
  const reply = (code, data) => res.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));

  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method === 'GET' && req.url === '/quotes') return reply(200, [...quotes.values()]);
  if (req.method === 'DELETE' && id) {
    quotes.delete(id);
    console.log(new Date().toLocaleTimeString(), 'DELETE', id);
    return reply(200, { ok: true });
  }
  if (req.method === 'PUT' && id) {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const quote = JSON.parse(body);
        quotes.set(id, quote);
        console.log(new Date().toLocaleTimeString(), 'PUT', quote.number, '-', quote.title);
        reply(200, { ok: true });
      } catch {
        reply(400, { error: 'JSON inválido' });
      }
    });
    return;
  }
  reply(404, { error: 'No encontrado' });
}).listen(3001, () => console.log('Servidor de sincronización en http://localhost:3001'));
