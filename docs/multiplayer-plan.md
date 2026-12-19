# Multiplayer plan: up to four squads on one wide road

Status, 19 December 2026: live, with online parties for up to four (steps 1 to 6 below, apart from what is listed here). Not built: quick match, the QR code, fixed shouts and the TV view. This page is the plan as it was written, with results added.

## The short version

- **It is feasible, and it fits the current setup.** Each party gets its own small game server: a Cloudflare Durable Object, inside the Worker that already serves the game.
- **The server plays the game and the browsers show it.** Nobody's phone is "the host", so a locked phone or a lost signal can't end the game for everyone.
- **The road gets wider with each player:** 3 lanes alone, then 5, 7 and 9. Nine lanes fit on a laptop or TV. A phone shows about 40% of them and follows your squad.
- **Cost:** free up to roughly 9 to 18 hours of party play a day. Beyond that it is $5 a month plus small change.
- **The hard part is the balance**, not the server or the performance.

## What others have done

| Game | What it shares with this idea | What is different |
| --- | --- | --- |
| [Vampire Survivors online](https://poncle.games/vs-online-faq) | 4-player co-op against hordes, host or join with a room code | Free roaming, no lanes. No random matching. Not on phones at launch |
| [Neon Surge](https://www.crazygames.com/game/neon-surge-wrr) | In the browser, 2 to 4 players, one shared horde, room code or invite link | An arena shooter, no lanes or growing army |
| [Dead Raid](https://www.moddb.com/games/dead-raid) | In the browser, 1 to 4 players, phone and desktop, room codes | A zombie shooter, no lanes or growing army |

I found no co-op game of this type (lanes, a growing squad, +1s and lockboxes), and none where the stage widens with each player. That is a handful of searches, not proof that none exists. Codes, links and four-player hordes are well proven. The wide shared road is the part that would set this game apart.

## Measurements

Made on an Apple M4 with the game's real code. "Four-player load" is today's code with 4 times the fire and 3 times the horde.

| Question | Result |
| --- | --- |
| Server work for a four-player load, stage 20, 30 steps a second | 0.35 ms a step on average, about 1% of one core. The slowest 1% of steps took 1.7 ms or more, out of 33 ms available |
| Traffic to each player, sending everyone's position as JSON | 208 KB a second |
| Traffic to each player, sending only changes | 4 KB a second, about 15 MB an hour |
| Drawing today's busiest scene at phone shape | 3.8 ms a frame |
| Drawing 5,000 enemies, 1,100 shots and 4 squads at 1920x1080 | 9.0 ms a frame, out of 16.7 ms available at 60 frames a second |

Measured since, with the finished server and four simulated players on one computer, over the whole of stage 1:

| Question | Result |
| --- | --- |
| Traffic to each player | 3.9 KB a second |
| Enemies out of place on screen, compared with the server | 0.2 game units on average with no delay, 0.4 with 200 ms. A soldier is 12 wide. None missing, none left behind |
| +1s seen caught on screen that the server counted differently | 1 or 2 in 130 with no delay, 1 in 50 on the online test copy (16 ms), about 1 in 5 with 200 ms and an uneven signal. The server's count always wins, so nothing adds up |

Not yet measured: a real phone, an old laptop, and Cloudflare's own servers, which will be slower than an M4. A laptop half as fast would miss 60 frames a second in the very worst scene, so wide view needs a lighter setting that draws fewer bodies and sparks.

## The server

### Options

| Option | For | Against |
| --- | --- | --- |
| **A. The server plays the game (recommended)** | Survives anyone leaving. Scores can be trusted. One version of the truth | The game rules must run without a screen |
| B. One player's browser plays the game, the server passes messages on | Least server code | If the host's phone locks, everyone freezes. The host can cheat. The host uploads to all the others |
| C. Every browser plays the same game from the same inputs | Almost no traffic | One tiny difference between Safari and Chrome and the games drift apart. `game.js` calls `Math.random()` 60-odd times, each a possible cause |
| D. Browsers connect directly to each other | Little server cost | Some home and mobile networks block it, so it needs a paid relay as a fallback, and it still has B's problems |

Vampire Survivors shares the enemies out between the players' machines, lets each machine predict their movement, and corrects positions about [once a second](https://coherence.io/blog/tradecraft/vampire-survivors-online-coop-case-study). This plan uses the same prediction idea, with a server in charge. The balance bot already runs the rules without a screen, so option A is a smaller step than it sounds.

### How it fits together

```
 phone, laptop, TV                Cloudflare Worker             Durable Object "room 482913"
 ------------------               -----------------             ----------------------------
 your finger moves you at once    /api/party   make a room      runs the rules 40 times a second
 sends "I'm heading to x"   --->  /api/party/482913         ->  squads, horde, pickups, boss, score
 draws horde from its own   <---  WebSocket, passed through  <-  sends changes 20 times a second
 prediction + corrections                                       saves progress after each stage
```

- **You send** only where you want to go, when it changes, at most 15 times a second, and the first move of each drag at once. The server limits your speed, so a hacked browser gains little.
- **You receive** who appeared, who died, who is out of place, all four squads, pickups and the boss.
- **Your own squad never lags.** It moves on your screen at once. Your friends' squads are drawn where they should be by now, and glide to their true place.
- **Everything coming down the road is drawn slightly ahead,** by the delay to the server. What you see yourself catch is then what the server sees you catch.
- **+1s show as caught at once** and the server confirms them a moment later.
- **Hits are decided on the server.** Your shots and sparks show at once, and an enemy falls when the server says so.
- **The room lives near whoever opens it.** Cloudflare places it by the first request. Friends in one country should notice nothing. A friend across the world will see delay on pickups.

### WebSocket or UDP

UDP is the fastest way to send game data. The gain comes when a message is lost: UDP skips it, while a WebSocket holds back everything behind it until it is sent again. On a good connection the two are about equal, because a WebSocket stays open and makes no new request for each message.

- Browsers can't use plain UDP. They offer it through WebRTC or WebTransport.
- I found no sign that Cloudflare's rooms accept either yet. Inbound TCP came first, in private beta, and UDP is [reported to be next](https://infoq.com/news/2026/08/workers-inbound-tcp-grpc).
- UDP today would mean renting and looking after a separate server, in one place, for everyone.

So: start with a WebSocket, and keep sending and receiving in `net.js` alone so it can be swapped. Each screen moves the horde by itself, which covers most short hitches. Change only if tests on mobile signal show a real problem.

### When things go wrong

| Event | What happens |
| --- | --- |
| Phone locks or signal drops | The computer plays the squad until the stage ends. The browser reconnects by itself, and reloading the page puts you back in your own squad |
| Someone leaves for good | The computer plays their squad to the end of the stage, with a small robot beside their name, the same as any computer teammate. A notice at the top of every screen says they left. The next stage is built for the players left |
| The person who made the party leaves | Nothing. Anyone in the party can press Start |
| Between stages | The next stage starts when everyone is ready, or 20 seconds after the first person is. Nobody is in charge, so nobody can hold the others up |
| Everyone leaves the page, to send the link for example | The party is kept for 10 minutes |
| You deploy a new version mid-game | By default Cloudflare resets a busy room [after 5 minutes](https://developers.cloudflare.com/durable-objects/deployments/durable-objects-code-updates/). This can be raised to 24 hours. Rooms also restart from the last finished stage |
| The free allowance runs out | Parties stop until midnight UTC with a clear message. Single player and the high scores carry on |

### Cost

From [Cloudflare's prices](https://developers.cloudflare.com/durable-objects/platform/pricing/). One room-hour is one party playing for an hour, whatever its size.

| | Free plan | Paid, $5 a month |
| --- | --- | --- |
| Server time | 28 room-hours a day | 868 room-hours a month included, then about $0.006 each, billed in blocks of $12.50 (about 2,170 room-hours) |
| Messages from four players | About 9 room-hours a day if all four never stop moving, about double in normal play | About 87 room-hours a month included, then about $0.002 each |

A full 20-stage run is about 45 minutes of play. So the free plan covers at least 11 full runs a day, and 870 room-hours in a month on the paid plan comes to about $7.

**Check this first:** Cloudflare counts 20 incoming messages as one request "for billing". The table shows that note on the free plan too, but if the free daily limit counted every message, it would last under an hour a day. One test settles it. If so, set `MSGS_PER_REQ` in `worker/limits.js` to 1.

### Staying inside the free allowance

On Cloudflare's free plan, parties stop when the day's allowance is used. Nothing is charged. `worker/limits.js` shares the allowance out, and `npm run test:limits` checks all of this:

- **The first 60% of each day is open to anyone.** After that, starting a party needs a password, and so does the next stage of a public party already under way. Joining never needs it. The password is the secret `PARTY_PASS`, and there can be several, with commas between.
- **Idle parties close** after 5 minutes with nobody playing, 10 in the lobby. Without this, one forgotten tab could use over 80% of a day.
- **Strangers are limited** to 3 open parties from one address, 12 public parties in all, and 3 hours each. Starting one needs the same human check as a score.
- **Made-up codes** are turned away before they wake a room. A browser may send at most 250 messages in 10 seconds.
- **The off switch** is `PARTIES` in `wrangler.jsonc`.

Cloudflare also has a [spending limit](https://developers.cloudflare.com/durable-objects/platform/spend-management/) for Durable Objects, so a paid plan need not be open-ended.

## Getting into a game

Keep Play as it is, one tap. Add one button below it rather than a "single or multiplayer" screen, so the many people playing alone don't get an extra step.

```
 TITLE                     PLAY WITH FRIENDS              PARTY
 [ Play ]                  [ Start a party ]              482 913
 [ Play with friends ] ->  [ _ _ _  _ _ _ ] [ Join ]  ->  [ Share link ]   (QR code on big screens)
 [ High scores ]           [ Quick match ]                Ben, Sam, ...    [ Start ]
```

- **Start a party** makes the room and the code at once. Share link opens the phone's own share sheet.
- **The link** goes straight to the party. Friends never type the code.
- **Six digits** are easy to read out over voice chat and type on a phone. Codes die with the party, and the existing rate limit stops people guessing them.
- **Quick match** fills open parties first. After 15 seconds it starts with whoever is there, and others can drop in between stages. With few players online it will often find nobody, so hide it until there is enough traffic. When nobody is around, ask: "Nobody's around right now", with **Play with computer teammates** and **Keep waiting**. Never put someone with computer teammates without asking.
- **No chat.** Names already pass the name filter. A few fixed shouts ("Help left!", "Gun here!") cover the rest and need no moderating.

## The road

| Players | Lanes | Road width in game units | Share a phone sees |
| --- | --- | --- | --- |
| 1 | 3 | 160 (today) | 100% |
| 2 | 5 | 232 | 69% |
| 3 | 7 | 304 | 53% |
| 4 | 9 | 376 | 43% |

- A 16:9 screen shows 512 units at today's scale, so even nine lanes fit with scenery at both sides. A 4:3 screen shows 384, which just fits.
- On a phone the view follows your squad. A strip along the top shows every lane, how far each march has come, and where your friends are. Arrows at the screen edge flash when a lane is in trouble. Without these, phone players can't know where to go.
- Big screens see more, which is an advantage. In a co-op game that is useful: the person on the TV calls the shots.
- Each squad gets its own colour and name tag. Today every squad is blue.
- Single player keeps its portrait shape and its balance, so high scores stay fair.

**Worth adding: a TV view.** Open the link on a TV or laptop as a screen only, with everyone playing on their phones. It is one more viewer in the room, so it is cheap to add.

## The balance

Today `HOLD` sets how much of one squad's time the march needs: 51% at stage 1, up to 72% at stage 20. Multiplayer keeps that share per player but splits it unevenly, so it can't be held by everyone standing alone. These were the stage 20 starting figures. The test bots have since corrected them (see the end of this section).

| Players | Marches at once | Strength of each, in squads needed | Spare for pickups |
| --- | --- | --- | --- |
| 2 | One heavy, or two light, taking turns | 1.4, or 0.7 + 0.7 | 0.6 of a squad |
| 3 | One heavy and one light | 1.4 + 0.7 | 0.9 |
| 4 | **Two heavy lanes, far apart** | 1.4 + 1.4 | 1.2 |

This is your two hammered lanes. Each needs two squads at its peak, and four players have about one squad's worth of time to spare for +1s, guns and lockboxes. At stage 1 the heavy lanes are about 1.0 each, so new players have room to learn.

- **Enemy health** follows the whole team's firepower, so one weak player doesn't sink a strong team.
- **Damage to a squad** stays as it is, per squad. An enemy that gets through goes for the nearest squad, so an empty lane hurts whoever is closest.
- **Pickups** appear at about 85% of the solo rate per player, spread across the free lanes. Each belongs to whoever gets there first.
- **Fat loads** come down two lanes at once with four players, with only one Gatling gun.
- **Bosses** get 0.85 times the health per player and swing at the nearest squad. Stages with three or four players get two mid-stage bosses.
- **If your squad is wiped out** you are down, not out. A friend stands on your flag for 3 seconds and gives you a quarter of their soldiers. The run ends when everyone is down.
- **Scores** go on a separate co-op table. *Built (`worker/teams.js`): the player who has been in the party longest gives the team one name, up to 24 characters. Teams are ranked by stage, then by score per player, so a pair can beat a group of four. A run counts from stage 1 to the first defeat, with at least two people.*

**After testing,** the heavy marches ask a little less: 1.1 squads with two players, 1.3 with three or four at stage 20. Each fat load now brings its own Gatling gun, because two loads and one gun was unfair rather than hard. Results, 8 to 10 runs a stage:

| Team | Result |
| --- | --- |
| 2, 3 or 4 good squads, on a sample of stages from 1 to 16 | Won 71 of 72 |
| Stages 17 to 20 | 2 squads won 6 to 9 in 10. 3 and 4 squads won 8 or 9 in 10 |
| Four, one of them doing nothing, stages 1, 5 and 10 | Won 24 of 24 |
| Four, each holding a march and never leaving it | Won 3 of 8 at stage 1, none later |
| Four, all bunched together | Won 1 of 8 at stage 1, none at stage 10 |

Bots are not people. Expect to adjust these again after playing with friends. Run `node tools/party-sim.mjs` after any change.

The balance bot becomes four bots. A healthy result:
- Four good bots clear stages 1 to 16 nearly every time, and lose one or two runs in six after that.
- Four bots that each hold their own lane lose.
- Four bots that bunch up in one lane lose.
- Three good bots and one that does nothing still clear the early stages.

## Changes to the code

| Part | Change |
| --- | --- |
| `game.js` | The biggest job. The rules assume one squad (`px`, `count`, `gunT`) and mix in sound and sparks. Split them into `rules.js`, which handles a list of squads and reports events, and the sound and sparks that react to them. Single player uses the same rules with one squad |
| Shot collisions | Shots check every enemy in their row. Sort enemies by lane as well, or nine lanes do wasted work |
| `core.js`, `draw.js`, `stages.js` | The road is fixed at 160 wide with 3 lanes. Make the width a setting, add a camera, skip what is off screen, and build wider road tiles |
| `net.js` (new) | Connection, prediction, corrections and rejoining |
| `ui.js` | The party screens, and controller support. Today the squad goes to wherever your finger is on the screen. With a moving view, dragging must move the squad by the distance you drag, or holding a finger near the edge would send it running |
| `worker/room.js` (new) | The room. `npm run dev` runs it on your computer, with no Cloudflare account |
| `sw.js`, `privacy.html` | Keep offline play working for single player, and say what a party stores |

## Order of work

Each step can be played, and stopped after, without touching the live game.

1. **Split the rules out.** Single player must play exactly as before, shown by the balance bot and a side-by-side check. *Half done: the rules handle a list of squads, and single player is identical step for step. Sound and sparks are still mixed in.*
2. **Widen the road.** Four squads on one computer, three of them bots. This answers the real question, whether it is fun, before any network code exists. *Done.*
3. **Balance it** with the four-bot test. *Done for bots.*
4. **Add the room** and play it over your wifi with `npm run dev:phone`: laptop and phones together. *Done. Tested with simulated players and real browsers, not yet with people.*
5. **Add the party screens,** rejoining, and the co-op table. *Done.*
6. **Test on Cloudflare** at a separate address, for server speed, delay and the message count above. *Done: 16 to 29 ms there and back from a UK home connection, no errors. After 112,000 messages in two minutes parties still worked, but Cloudflare's own count had not caught up, so the 20 to 1 question is still open.*
7. **Quick match and TV view,** if people are playing parties.

## PlayStation 5

**Recommendation: stay in the browser. Use PlayStation party chat for the voices and play on a phone or laptop.**

- **Party chat works alongside it today.** Friends can be in a party on the PS5 or in the [PlayStation App](https://www.playstation.com/en-gb/support/games/playstation-app-features/), and the PS5 can make a [party link](https://www.playstation.com/en-gb/support/games/ps5-party-voice-chat/) to send round. Post the game link in the same chat. Still to test: game sound and party voice together on one iPhone.
- **Playing on the PS5 itself is not dependable.** It has no browser app, only a hidden one [reached through other menus](https://www.online-tech-tips.com/the-hidden-ps5-web-browser-how-to-access-and-use-it/), with no mouse or keyboard support. I found no evidence of how it handles controllers or a game like this. Try the live game on yours before deciding anything.
- **Xbox is easier.** Edge comes [installed on Series X and S](https://www.microsoft.com/en-us/edge/learning-center/how-to-use-microsoft-edge-on-xbox). Adding controller support is a small job, and helps laptops plugged into TVs too.
- **A real PS5 game is a separate project.** You would join PlayStation Partners. One [2022 report](https://80.lv/articles/sony-loaning-out-ps5-dev-kits-to-developers-free-of-charge) says that needs a company or, in Europe, a sole trader, plus a company-style email, a fixed IP address and a pitch, and that approved newcomers can borrow a dev kit free. Check the current rules, including whether the UK counts. I would expect to rebuild the game in an engine Sony supports, such as Unity or Godot through a porting company, then pass Sony's checks. The GPL licence would also need care: you can license your own code differently, but not code other people contribute.

Consider it only if the browser version takes off.
