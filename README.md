# Force Multiplier

A free, ad-free lane shooter for the browser. Your squad holds the bottom of the screen and fires by itself: grab +1 banners, pick up Gatling guns, mow down the red hordes, break padlocks for big bonuses and beat a different boss in each of 20 stages, from a quiet village to a neon city.

Everything is generated in code: sprites, animation and soundtrack. There is no build step.

## Run it

```
npm install          # once
npm run dev          # http://localhost:8787, with a local database and the debug menu
npm run dev:phone    # the same, also reachable from a phone on your wifi at http://<this computer's address>:8787
```

The **DEV** button (or the ` key) opens the debug menu: jump to any stage, boss or story screen, add soldiers, speed up, or play without taking losses.

## Put it live

Only `public/` is ever uploaded as the site. Scores are protected three ways: Turnstile (Cloudflare's invisible check that a person is posting), a rate limit in the server, and a rate-limit rule at Cloudflare's edge that turns floods away before they reach the server.

```
npx wrangler login                              # once: approve in the browser
npx wrangler d1 create force-multiplier-scores     # once: copy the id into wrangler.jsonc
npx wrangler secret put TURNSTILE_SECRET        # once: the secret key of the Turnstile widget
npm test && npm run deploy
npx wrangler logout                             # when done
```

Once, in the Cloudflare dashboard:
- Turnstile: add a widget for the game's address, mode Managed, and put its site key in `TURNSTILE_KEY` in `wrangler.jsonc`.
- Security, WAF, Rate limiting rules: when the URI path starts with `/api/`, 50 requests in 10 seconds from one IP blocks it for 10 seconds. Only score calls use the Worker's free daily allowance, so this stops floods before they reach it, and is far more than anyone playing makes (a game is a handful of score calls). The free plan can only match on the path.
- SSL/TLS: Always Use HTTPS on, minimum TLS 1.2. DNS: DNSSEC on. A proxied `www` record (AAAA `100::`) and the "Redirect from WWW to root" redirect rule.

Tips go to Ko-fi: the address is `TIP_URL` near the end of `public/js/ui.js`, and `.github/FUNDING.yml` shows the same page as GitHub's Sponsor button. With `TIP_URL` empty, no tip link shows anywhere.

To remove a score from both tables:

```
npx wrangler d1 execute DB --remote --command "DELETE FROM scores WHERE name = 'the name'; DELETE FROM today WHERE name = 'the name'"
```

## Files

| File | What it is |
| --- | --- |
| `public/` | The game. Everything in here is on the live site |
| `public/js/theme.js` | Every colour and the fonts. Start here for a themed edition |
| `public/js/core.js` | Canvas setup, drawing and text helpers |
| `public/js/sprites.js` | Soldiers, enemies and bosses. `BOSSES` lists every boss; art functions mark their moving parts with `part()` |
| `public/js/scenery.js` | Roadside scenery for each place |
| `public/js/stages.js` | The 20 places, in order: colours, scenery, weather, music and boss |
| `public/js/audio.js` | Sound effects and the soundtrack |
| `public/js/game.js` | Level generation, rules and the update loop |
| `public/js/draw.js` | Rendering |
| `public/js/story.js` | `SCENES` has one short screen per stage, so lines are easy to edit |
| `public/js/ui.js` | Menus, high scores, input and the main loop |
| `worker/` | The score server: `index.js` handles requests, `rules.js` decides which scores and names are allowed |
| `migrations/` | The database tables |
| `dev/` | The debug menu. Never deployed |
| `tools/balance-sim.mjs` | A bot that plays every stage to check difficulty |
| `tools/score-test.mjs` | Tests for the score server (`npm test`) |

## Making a themed edition

Branch from the core game and change only what the theme needs: `public/js/theme.js` for colours and fonts, `public/js/stages.js` and `public/js/scenery.js` for the places, `public/js/sprites.js` for the characters and `public/js/audio.js` for the music. Leave the rules in `public/js/game.js` alone so gameplay improvements merge cleanly into every edition.

## Checking balance

```
node tools/balance-sim.mjs 20        # stages 1 to 20
node tools/balance-sim.mjs 8 5 20    # stages 5 to 8, 20 runs each
BOT=camp node tools/balance-sim.mjs  # a bot that never leaves the march
```

Run it after any change to enemies, bosses or scoring. The usual bot holds the lane with the march and dives for +1s, lockboxes and guns when the column is pinned far up the road. A healthy result is that bot clearing stages 1 to 16 nearly every time and losing one or two runs in six from stage 17 on, while `BOT=camp` loses everywhere: holding the lane alone must never be enough. "In front of the march" is the share of the time the bot had to stand there; it should climb from about half to about three quarters.

The march is set by `THICK` (soldiers a second) and `HOLD` (their health as a share of the army's firepower) at the top of the march section in `public/js/game.js`.

After changing points or stage lengths, check that `scoreMax` and `STAGE_MIN` in `worker/rules.js` still leave room for a very good run.

## Notes

- A player is a random id kept in their browser. The database holds only a hash of it, their name, best score, stage and the time.
- Fonts: Lilita One and Rubik, under the SIL Open Font License (`public/fonts/LICENCE.txt`).
- Music and art are original to this project.

## Licence

Copyright © 2026 Ben Noon.

The game is free software under the GNU General Public License, version 3 or (at your option) any later version: see `LICENSE`. You may copy, change and share it, even sell it. Anyone who shares a changed version must share their source under the same licence.

Under section 7 of that licence, it gives no right to the names "Force Multiplier" or "Guzla Studios": a changed version should go out under a different name. The fonts keep their own licence (above).
