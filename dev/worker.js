// `npm run dev` runs this instead of worker/index.js: the same server, with the debug menu added to the page
import live from '../worker/index.js';
import debug from './debug.js';
export { Room } from '../worker/room.js';

export default {
  async fetch(req, env, ctx) {
    const { pathname } = new URL(req.url);
    if (pathname === '/debug.js') return new Response(debug, { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' } });
    const res = await live.fetch(req, env, ctx);
    return pathname === '/' ? new HTMLRewriter().on('body', { element: e => e.append('<script src="/debug.js"></script>', { html: true }) }).transform(res) : res;
  }
};
