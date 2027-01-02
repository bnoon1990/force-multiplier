# Changelog

What changed in each version, newest first. The number goes up by 0.1 for something new to play with (1.2 to 1.3) and by 0.0.1 for fixes (1.2.0 to 1.2.1).

## 1.3.4 (2027-01-02)

- If you reach stage 3 or further and press Retry or Menu before adding your score to the high scores, the game asks first. Before, the score was lost without a word.

## 1.3.3 (2026-12-22)

- If the high scores can't be reached, the game says so and lets you try again. Before, it went to the table as if your score had been saved. A score that can't go on the shared table is kept on your device, and you are told.
- Steering with the keys: pressing left before letting go of right no longer stops the squad, A and D work with Caps Lock on, and the squad no longer keeps moving if you switch windows with a key held down.
- The game opens without a connection after one visit instead of two.
- Opening the same party in two tabs no longer makes them push each other out over and over. The newest one keeps the squad.

## 1.3.2 (2026-12-21)

- Fallen enemies keep their own colours, in shadow, instead of turning black. They fall faster and start to fade as soon as they are hit.

## 1.3.1 (2026-12-21)

- The game runs smoothly on iPhones with iOS 26. A quirk in Apple's browser engine, which every iPhone browser uses, made the enemy and the sparks very slow to draw.
- Enemies turn dark as soon as they fall, clear away in about half the time and lie under those still standing, so the front line is easy to see.

## 1.3 (2026-12-19)

### A lo-fi look
- A second look for the game, with colours at dusk and slow, quiet music. Switch from the title screen, or share it with `?look=lofi`. The choice is remembered on your device. The rules and the high scores are the same in both.
- On a wide window the game becomes an arcade machine in a Japanese room. The view from the window changes with each stage, the tape player shows the tune, and the dog is asleep by the lamp.
- Lo-fi has no screen shake or bright flashes, and the gunfire is very quiet.

## 1.2.1 (2026-12-19)

- In a party, a notice at the top of the screen says when someone joins, leaves, drops out or comes back, in the lobby, during a stage and between stages. It used to be small text over their squad, often off the side of a phone's screen. A connection lost for less than two seconds isn't mentioned.

## 1.2 (2026-12-19)

### Party high scores
- Parties have a board of their own, beside the solo one, for today and all time. It ranks by the stage a party reached, then by score per player, so a pair can beat a party of four.
- One name for the whole team, up to 24 characters, chosen by whoever has been in the party longest. A run counts from stage 1 to the first defeat, with at least two people playing.
- After a defeat a party can try the stage again for fun, or start again from stage 1 for another go at the board.

### Who is playing
- A small robot sits beside the name of any squad the computer is playing: computer teammates, and friends who have left or lost their connection. When someone takes over a computer's squad, the game says who is here.

### Fixes
- On smaller phones the how-to-play text on the title screen no longer runs into the Play button.
- The version number is on the About page.

## 1.1 (2026-12-19)

### Play with friends
- Online parties for up to four squads on one wide road, each on their own phone or computer. Start a party and send the link or the six-digit code.
- The road, the marches and the bosses grow with the party. On a phone the view follows your squad, and a strip along the top shows the whole road.
- If your squad falls, a friend can stand by your flag to bring you back.
- Computer teammates can fill the empty places. If someone loses their connection the computer plays for them until they are back.
- The server plays the game and every screen follows it, so the screens agree and the party carries on if anyone leaves.

## 1.0 (2026-12-18)

The first public version, at forcemultipliergame.com.

### About and privacy
- A short About and privacy page, linked from the title screen and the big-screen panel: what the game keeps (very little), Cloudflare's part, and an email address for having a name removed.
- Names on the board are now up to 20 characters: room for a nickname, an @handle or an emoji, and less room for abuse than before.
- A robots.txt, a sitemap and a short description of the game for search engines, plus a line about the game beside the scores on big screens.

### Free software
- The game is free software under the GNU GPL, version 3 or later. Anyone may copy, change and share it, as long as changed versions stay open too and go out under another name.

### A new name: Force Multiplier
- The game is now called Force Multiplier, a military term for whatever makes an army hit harder, which is exactly what the ×2 gates do. "Strength in numbers" is its tagline. The title art, page title, share image, installed-app name and internal names have all changed. Saved scores and settings on players' devices are kept.
- A cleaner icon: a bold gold ×2 on the game's blue, crisp from a 16-pixel browser tab up to a phone's home screen, with a version for Android that leaves room to be cropped.

### Opening
- A short Guzla Studios splash plays as soon as the game opens. A line-drawn golden retriever barks hello twice, gives a cheeky eyebrow waggle, then drinks a whole funnel of water. His head nods with each glug, his belly swells round, and he finishes with a little burp and a float of love hearts. A tap or a key skips it. Browsers often keep sound off until the first tap, so on a first visit he may bark silently.

### Offline
- The game now keeps a copy of its own files (a service worker, in sw.js). Every load still fetches the latest version, but with no connection the kept copy is used, so after one visit it opens and plays offline. Only the high scores need the internet. Works in Chrome, Safari, Firefox and Edge, over https or on localhost.

### Big screens and tips
- On a big screen the space left of the game shows today's top ten and the keys, to balance the coffee cup on the right.
- A quiet "Buy me a coffee" link sits under the buttons on the title and game-over screens on phones and tablets, and the coffee cup's pop-up gets a real "Buy me an actual coffee" button. All of these stay hidden until TIP_URL in js/ui.js is set.

### Fat load
- The surge is now a "Fat load incoming!": the march pauses and one solid block of weak purple soldiers in rather bell-shaped helmets marches down its lane, 12 abreast and up to 87 ranks deep, a quarter faster than the march. It is more than you can hold on your own, so it surges down the road until you grab the Gatling gun that drops just before it. Then each shot cuts through several and you drive the whole load back.

### Fair scores
- The game checks in with the server at the end of each stage, so a run can't claim stages faster than they can be played, or more points than a stage can give.

### The march
- One lane at a time now holds a solid column of foot soldiers from the start of a stage to its end, in place of short rushes and full-width hordes. It changes lane every few segments
- Much thicker, and it grows through the campaign: about 50 soldiers a second on stage 1, about 170 by stage 20, with up to a thousand on screen
- It's about time, not just power: the column carries enough health that you have to stand in front of it about half the time on stage 1 and about three quarters by stage 20. The rest of the time is yours to dive for +1s, lockboxes and Gatling guns, which you need to keep up
- Lockboxes come down a lane next to the march and take about two seconds of fire to open, so each one is a short, risky dive
- It comes in waves: each one is thicker than you can mow down, so it pushes down the road, and between waves you push it back
- Shots fly right off the screen but get less accurate with distance, like real ones: near the squad every shot hits, far up the road most pass through the gaps. So the column stands thick up the road and thins as it nears
- Every soldier aims into the lane in front of the squad, so all the fire lands on the column
- Fall behind and the march gets harder to hold; get ahead and it gets easier, but never by the whole gap
- Before each surge a Gatling gun comes down another lane, then the column doubles for a few seconds (this replaces the full-width horde)
- Side groups in other lanes are smaller
- The most a run can score on the high-score table is raised to match the extra soldiers

### Coffee
- On a big screen with a mouse, a coffee cup to the right of the game: "Buy me 0.0000001% of a cup of coffee". Clicking it pauses the game and says thanks.

### Haze
- The haze far up the road is softer and drawn under the soldiers, so the road fades into the distance while the march, +1 banners and boxes stay sharp right to the top

### Title screen
- The places tour behind a dark veil, so the logo, the battle and the how-to-play box stand out; the box has a thin outline

### High scores
- Two tables, Today and All time, with a tab for each. Today starts fresh every day at midnight in the UK
- The end of a game is simpler: it says where your score would land ("That's #3 today and #12 of all time") and asks for your name on the high scores
- Turnstile, Cloudflare's invisible check that a person is posting, protects every score. It only shows a box to tick when Cloudflare is unsure

## 0.9: Dopamine Rush (2026-12-17)

Never public.

- New name, icon and share image
- Shared high scores on Cloudflare. The server checks each score against the length of the run, and refuses rude names and links
- Fonts are served with the game, so the page loads nothing from other sites
- A debug menu for development (`npm run dev`), never on the live site

### The road to Neon City
- 20 different places instead of five that repeat: four in the countryside, four in the wilds, four at the edge of the city and eight districts of Neon City, with rain, neon signs, flying cars, holograms and searchlights
- A boss for every stage, 13 of them new, from the Iron Bull to the Last Train. Enemies in the city wear lit visors
- Brutes and bosses are animated in moving parts: they walk with each foot landing in step, wind up, swing from the shoulder and recover. Those without a weapon ram, bite, snap or dive
- The story is now a single animated screen between stages with one or two short sentences, on the same screen as your score and a 20-step road. One tap to go on
- The Warlord's tower stands on the horizon from stage 1 and gets closer every time
- A new city music track; the title screen tours the places; bonus stages stay in the city

### Core upgrade
- Drawn at full screen resolution: every soldier, enemy, boss and stage is redrawn as smooth, bright art in place of the old 160x288 pixels
- Five to seven times as many enemies, in three uniforms: tight batches rush down one lane at a time, and full-width hordes fill the road
- Bosses and brutes no longer shoot. They march up to the squad, raise an axe while the ground glows, and take out a big share of whoever is still standing there. Move aside to dodge
- The game says where you are: "Stage 1 of 20", a 20-step road after each win, and numbered bonus stages once the story is over
- Lockboxes dent, crack, leak light and burst as they are shot; bosses and brutes scorch, lose pieces, smoke and limp as they weaken
- The boss halfway through a stage is now a Red Captain
- Seven death animations for soldiers and three for brutes, picked at random; your own losses fall too
- Up to 60 of your squad on screen (was 24), starting with 10 instead of 5, and more +1 banners in two columns
- About four times as many shots, up to 130 a second (was 34)
- Gatling guns: a power-up that arrives before each horde and the last boss, and sometimes drops from brutes. For nine seconds every soldier fires about four times as fast; pick up another to add time
- High-score names can be messages of up to 48 characters, with upper and lower case, punctuation and emoji
- New strip along the bottom shows the next score to pass and calls out each one you beat
- Roadside scenery is laid out in tidy rows
- Soldiers are worth 2 points instead of 10, because there are so many more, so old and new high scores stay comparable
- All colours and fonts live in `js/theme.js`, ready for themed editions

## 0.8 (2026-12-14)

Versions 0.1 to 0.8 were called Pixel Legion.

- 20-stage campaign in four acts, with a story line before each stage, an intro and an ending
- Stage 20 final boss: the Warlord returns, bigger, cycling through every boss attack
- Endless mode after the ending; clearing the campaign adds 5,000 points and a crown on the high-score table
- Difficulty rises more gently after stage 10
- Code split into `css/` and `js/` files

## 0.7 (2026-12-14)
- Trance soundtrack: five stage tracks, a boss track and a chilled menu version, with layers that build during each stage
- Thick enemy hordes and full-width HORDE! waves; bullets carry damage through
- A different boss per stage: Warlord, Sand Worm, Yeti, Mech, Golem
- Animation pass: muzzle flash and recoil, knockback, boss death explosions, squad cheer

## 0.6 (2026-12-13)
- Themed stages, evolving music, pause menu, end run, scoring and a 10-character high-score table

## 0.5 (2026-12-13)
- Bigger outlined sprites and text, +1 banners, padlocked bonus stacks

## 0.4 (2026-12-13)
- +1 recruit streams, enemy swarms, locked crates, first chiptune soundtrack

## 0.3 (2026-12-13)
- Squad fixed at the bottom with auto-fire; brutes and bosses

## 0.1 (2026-12-13)
- First playable lane runner with number gates
