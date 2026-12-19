// The online test copy (test.forcemultipliergame.com): the same server as worker/index.js, kept out of search engines. See online.jsonc
import live from '../worker/index.js';
export { Room } from '../worker/room.js';

export default {
  async fetch(req, env, ctx) {
    const res = await live.fetch(req, env, ctx); if (new URL(req.url).pathname.startsWith('/api/')) return res;
    const page = new Response(res.body, res), csp = page.headers.get('content-security-policy');
    page.headers.set('x-robots-tag', 'noindex, nofollow'); if (csp) page.headers.set('content-security-policy', csp.replace('wss://forcemultipliergame.com', 'wss://' + new URL(req.url).host));
    return page;
  }
};
