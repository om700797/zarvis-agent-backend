import http from 'node:http';
import crypto from 'node:crypto';
import { runTurn } from './agent.js';
import { store } from './store.js';
import { TOOLS } from './tools.js';

const PORT = +process.env.PORT || 8787;
const TOKEN = process.env.AUTH_TOKEN || '';
if (!TOKEN) { console.error('AUTH_TOKEN is required'); process.exit(1); }

const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
const body = (req) => new Promise((ok, no) => {
  let s = ''; req.on('data', (c) => { s += c; if (s.length > 1e6) { no(new Error('too large')); req.destroy(); } });
  req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } });
});
const authed = (req) => {
  const a = Buffer.from((req.headers.authorization || '').replace(/^Bearer /, ''));
  const b = Buffer.from(TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/health') return send(res, 200, { ok: true });
    if (!authed(req)) return send(res, 401, { error: 'unauthorized' });
    const m = req.method, p = url.pathname;
    if (m === 'GET' && p === '/v1/tools') return send(res, 200, { tools: TOOLS });
    if (m === 'POST' && p === '/v1/agent') return send(res, 200, await runTurn(await body(req)));
    if (m === 'GET' && p === '/v1/memory') return send(res, 200, store.get().memory);
    if (m === 'PUT' && p === '/v1/memory') { const b = await body(req); store.setMemory(b.key, b.value); return send(res, 200, { ok: true }); }
    if (m === 'DELETE' && p.startsWith('/v1/memory/')) { store.delMemory(decodeURIComponent(p.slice(11))); return send(res, 200, { ok: true }); }
    if (m === 'GET' && p === '/v1/persona') return send(res, 200, store.get().persona);
    if (m === 'PUT' && p === '/v1/persona') { store.setPersona(await body(req)); return send(res, 200, store.get().persona); }
    if (m === 'DELETE' && p === '/v1/history') { store.clearHistory(); return send(res, 200, { ok: true }); }
    send(res, 404, { error: 'not found' });
  } catch (e) { send(res, e.status || 400, { error: e.message }); }
}).listen(PORT, () => console.log('listening on ' + PORT));
