# Force Multiplier

**[Play it free at forcemultipliergame.com](https://forcemultipliergame.com)**: no ads, no sign-up, no cookies, no tracking.

![Three screens from Force Multiplier: the title, a squad facing a huge enemy column, and a boss](public/share.png)

A lane shooter for the browser. Your squad holds the bottom of the screen and fires by itself: grab +1 banners, pick up Gatling guns, mow down the marching columns, break padlocks for big bonuses and beat a different boss in each of 20 stages, from a quiet village to a neon city. There are shared high scores for today and all time.

**Two looks:** the classic one, and a lo-fi one with slow music and a Japanese room around the game ([play it](https://forcemultipliergame.com/?look=lofi)). Same rules, same high scores.

**Play with friends:** up to four squads share one wide road, each on their own phone or computer. Start a party and send the link. Teams have a high-score board of their own.

## How it's built

- **No framework, no build step, no dependencies in the page.** Plain JavaScript on a canvas. Every sprite, animation and note of music is generated in code, so the game's code is about 100 KB compressed, with no sprite sheets or sound files to download.
- **Private by design.** No cookies, analytics, ads or accounts. A player is a random id in their own browser, and the server stores only a hash of it, the name they choose, their score and when. See the [privacy page](https://forcemultipliergame.com/privacy).
- **Free to run.** One [Cloudflare Worker](https://developers.cloudflare.com/workers/) serves the game and a small score API, with [D1](https://developers.cloudflare.com/d1/) (SQLite) for the high scores. Everything fits in Cloudflare's free plan, so the only cost is the domain.
- **Hard to cheat, hard to abuse.** The server follows each game stage by stage and refuses scores that come too fast for the time played. [Turnstile](https://developers.cloudflare.com/turnstile/) checks that a person is posting, two layers of rate limiting turn floods away, and names are filtered for rudeness and links.
- **Online parties without a game server to look after.** Each party is a [Durable Object](https://developers.cloudflare.com/durable-objects/) that plays by the very same files as the browser, so every screen agrees. See [the plan](docs/multiplayer-plan.md).
- **Works offline.** A small service worker keeps a copy, and it installs to a phone's home screen.

## Make your own

Fork it, change the theme, and put it on your own free Cloudflare account: everything you need is below. Please give your version its own name (see the licence). Bug reports and pull requests are welcome.

## Run it

```
npm install          # once
npm run dev          # http://localhost:8787, with a local database and the debug menu
npm run dev:phone    # the same, also reachable from a phone on your wifi at http://<this computer's address>:8787
```

The **DEV** button (or the ` key) opens the debug menu: jump to any stage, boss or story screen, add soldiers, speed up, or play without taking losses.

### Try a party on your own

Start the game as above, choose **Play with friends**, then **Start a party**. In a second terminal, send in simulated friends. They join over a real connection, as other phones would, and play by themselves:

```
npm run friends -- 482913          # three friends join your party (use your own code)
npm run friends -- 482913 2 150    # two friends, with a 150 ms delay
npm run friends                    # they start the party and give you the link
```

The DEV menu can add a delay to your own connection. `npm run test:party` plays whole parties without you and checks that every screen agrees with the server. It takes about a minute and a half. `npm run test:limits` checks what keeps parties inside the free daily allowance, and `npm run test:teams` the party high scores.

## Put it live

Only `public/` is ever uploaded as the site. Scores are protected three ways: Turnstile (Cloudflare's invisible check that a person is posting), a rate limit in the server, and a rate-limit rule at Cloudflare's edge that turns floods away before they reach the server.

```
npx wrangler login                              # once: approve in the browser
npx wrangler d1 create force-multiplier-scores     # once: copy the id into wrangler.jsonc
npx wrangler secret put TURNSTILE_SECRET        # once: the secret key of the Turnstile widget
npx wrangler secret put PARTY_PASS              # once: the password for starting parties after 60% of the day's free allowance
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
| `public/js/theme.js` | Which look is on, every colour and the fonts. Start here for a look or edition of your own |
| `public/js/core.js` | Canvas setup, drawing and text helpers |
| `public/js/sprites.js` | Soldiers, enemies and bosses. `BOSSES` lists every boss; art functions mark their moving parts with `part()` |
| `public/js/scenery.js` | Roadside scenery for each place |
| `public/js/stages.js` | The 20 places, in order: colours, scenery, weather, music and boss |
| `public/js/audio.js` | Sound effects and the soundtrack |
| `public/js/game.js` | Level generation, rules and the update loop |
| `public/js/party.js` | Parties of two to four squads on a wider road: their stages, going down and getting up, and computer-controlled friends |
| `public/js/net.js` | Playing online: the connection, hiding the delay, and the party screens |
| `public/js/draw.js` | Rendering |
| `public/js/story.js` | `SCENES` has one short screen per stage, so lines are easy to edit |
| `public/js/ui.js` | Menus, high scores, input and the main loop |
| `public/js/lofi.js` | The lo-fi look: its room, window views, music and softer sounds. Only fetched when that look is on |
| `worker/` | The score server: `index.js` handles requests, `rules.js` decides which scores and names are allowed |
| `worker/room.js`, `worker/sim.js` | One online party. The room runs the same game files as the browser, and its copy decides what happens |
| `worker/limits.js` | Shares out the free daily allowance for parties: 60% for anyone, the rest for people with the password |
| `worker/teams.js` | The party board: each team's furthest stage, then the score per player |
| `migrations/` | The database tables |
| `dev/` | The debug menu. Never deployed |
| `tools/balance-sim.mjs` | A bot that plays every stage to check difficulty |
| `tools/party-sim.mjs` | The same for parties |
| `tools/score-test.mjs` | Tests for the score server (`npm test`) |
| `tools/party-test.mjs`, `tools/limits-test.mjs`, `tools/teams-test.mjs`, `tools/friends.mjs` | Tests for online parties, their limits and their high scores, and simulated friends to play with. All use `tools/player.mjs` |

## Adding a look

A look changes colours, pictures and sound, never the rules, so every look shares the same game and high scores.

1. Add its name to `LOOKS` in `public/js/theme.js`, and its colours to `C`.
2. Put anything bigger in `public/js/<name>.js`. It loads last and only when that look is on, so it can replace functions such as `sched` (the music) or wrap `draw`. `lofi.js` is the example.
3. Open the game with `?look=<name>`. The title screen's button switches between classic and lo-fi; give it a list once there are three.

## Making your own edition

For a game under your own name, branch from the core game and change only what the theme needs: `public/js/theme.js` for colours and fonts, `public/js/stages.js` and `public/js/scenery.js` for the places, `public/js/sprites.js` for the characters and `public/js/audio.js` for the music. Leave the rules in `public/js/game.js` alone so gameplay improvements merge cleanly into every edition.

## Checking balance

```
node tools/balance-sim.mjs 20        # stages 1 to 20
node tools/balance-sim.mjs 8 5 20    # stages 5 to 8, 20 runs each
BOT=camp node tools/balance-sim.mjs  # a bot that never leaves the march
```

Run it after any change to enemies, bosses or scoring. The usual bot holds the lane with the march and dives for +1s, lockboxes and guns when the column is pinned far up the road. A healthy result is that bot clearing stages 1 to 16 nearly every time and losing one or two runs in six from stage 17 on, while `BOT=camp` loses everywhere: holding the lane alone must never be enough. "In front of the march" is the share of the time the bot had to stand there; it should climb from about half to about three quarters.

The march is set by `THICK` (soldiers a second) and `HOLD` (their health as a share of the army's firepower) at the top of the march section in `public/js/game.js`.

After changing points or stage lengths, check that `scoreMax` and `STAGE_MIN` in `worker/rules.js` still leave room for a very good run.

For parties, `node tools/party-sim.mjs 4 1,10,20 6` plays three stages six times each with four computer-controlled squads. Add `idle`, `lane` or `pack` to see how a badly run team does: `lane` and `pack` should lose.

## Notes

- A player is a random id kept in their browser. The database holds only a hash of it, their name, best score, stage and the time.
- Fonts: Lilita One and Rubik, under the SIL Open Font License (`public/fonts/LICENCE.txt`).
- Music and art are original to this project. The Guzla Studios dog is drawn in code too, in `public/js/splash.js`.
- Made by Ben Noon, with [Claude Code](https://claude.com/claude-code) writing most of the code.

## Licence

Copyright © 2026 Ben Noon.

The game is free software under the GNU General Public License, version 3 or (at your option) any later version: see `LICENSE`. You may copy, change and share it, even sell it. Anyone who shares a changed version must share their source under the same licence.

Under section 7 of that licence, it gives no right to the names "Force Multiplier" or "Guzla Studios", or to the Guzla Studios dog as a logo: a changed version should go out under its own name and branding. The fonts keep their own licence (above).

<p align="center"><img src="docs/guzla-studios-dog.png" width="180" alt="The Guzla Studios dog, a golden retriever with love hearts"><br><sub>Guzla Studios</sub></p>
