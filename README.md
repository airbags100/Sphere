# New Year Sphere

A word game played on a spinning sphere. Tap touching tiles to spell words against a New Year's resolution, race a clock, and climb a ladder. Two people can play side by side on separate spheres that share one lexicon.

Static site: plain HTML, CSS and JavaScript. No build step, no dependencies, no network calls.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page structure, the three screens, script order, error banner |
| `style.css` | Layout, colours, two-sphere staging rules |
| `words.js` | Lexicon, resolutions, the letter pool and prefix index |
| `game.js` | Constants, helpers, letter values, tile tiers, per-sphere lettering |
| `game2.js` | Geometry of the sphere, rendering, spin and tap input |
| `game3.js` | Setup screen, match flow, clock, scoring, hints |
| `board.js` | Ladder storage, sorting, results and leaderboard pages |
| `manifest.webmanifest` | Home screen name, colours and icons for the installed app |
| `sw.js` | Service worker: network-first cache of the page shell, so a dropped connection still loads it |
| `icon-180.png`, `icon-192.png`, `icon-512.png` | App icons, 180 for iOS, 192 and 512 for Android and the manifest |
| `icon-maskable-512.png` | Android adaptive icon with the sphere inside the safe zone |

Load them in that order. `board.js` last, because it binds the ladder buttons and owns the stored ladder.

## Running it

Open `index.html` in a browser. Any static host works, including GitHub Pages: upload the twelve files to the repository root and enable Pages.

To try it locally without a host:

```
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Playing

### Main screen

1. Type a nickname, at least 2 characters. It is never prefilled or remembered in the box.
2. Choose a match length: 10 Minute (the default), 5 Minute, or Unlimited.
3. Choose a resolution, or type your own, or press Surprise me.
4. Press Play for one sphere, 2-Sphere for two, or Just watch to spin without scoring.

### The sphere

Drag to spin it. Tap a tile, then tap a touching tile, and keep chaining. Chains run from 3 to 10 letters. Press Submit to score the word, Clear to start over, Hint to light up the first tile of a word you have not claimed.

Letters on the back of the sphere are dimmed; only front-facing tiles can be tapped.

### Two spheres (2-Sphere)

The 2-Sphere button opens both spheres side by side, each with its own nickname box and its own Start.

- One Start locks that sphere and waits.
- The clock starts only when both Starts have been pressed.
- The two spheres hold the same slot values and the same gold and neon tiers, so neither player has the richer sphere.
- Each sphere deals its own letters: the pool is shuffled, turned and topped up with lexicon-weighted letters, so the two alphabets differ. A word claimed on one sphere cannot be scored on the other, because one lexicon serves both.

### Clock

Match length is set on the main screen and carries into the match. The clock counts down for 5 Minute and 10 Minute and counts up for Unlimited. Time running out ends the match and posts the result. End Match ends it early and posts it too.

## Scoring

A word scores the sum of its tile values, multiplied by each tile's tier (Cyan 1, Lime 2, Gold 3, Neon 4), plus:

- 3 points for any valid word, 6 if it is one of the resolution's items
- 3 points for 5 or 6 letters, 6 for 7 or 8, 10 for 9 or 10
- 3 points when every tile shares the same tier colour
- 2 points per pentagon tile in the chain

A word counts once per match. Spent tiles are replaced with fresh letters drawn from the shared lexicon.

## Ladder

Two boards, one for solo runs and one for 2-Sphere duels, and each is split by match length. Every player keeps one rung per board and length, replaced only by a better run; the arrow shows the climb since their last attempt.

The ladder lives in this browser's local storage. It is per device, not shared between visitors. A shared global board would need a hosted database.

Storage keys: `ny_sphere_ladder1` for the ladder, `ny_sphere_nick` for the last name written (never used to prefill a box).

## I wish...

A password field on the main screen, kept for housekeeping:

- `Codex5.0` clears the ladder and opens every rung again.
- `Codex5.0 nick` forgets the stored nickname.
- Anything else returns a resolution idea.

## How the lettering works

`words.js` holds the base letter pool and the lexicon. `sphereLayout()` in `game.js` deals it per sphere: shuffle, random rotation, three lexicon-weighted swaps, then a floor of nine vowels so words stay possible. `fillSphere()` applies the layout, and `newTile()` replaces a spent tile with a fresh letter weighted by how often it appears in the lexicon.

Because the deal happens per sphere at the start of a match, the letters on screen cannot all belong to one sphere's arrangement.

## On a phone (Android and iOS)

The same site runs on Android and iOS. Nothing to install from a store: the page is a progressive web app, so it can be added to the home screen and then opens full screen with no address bar.

### Add it to the home screen

Android, Chrome: open the site, tap the three-dot menu, then Add to Home screen (or Install app).

iOS, Safari: open the site, tap Share, then Add to Home Screen. It must be Safari; Chrome on iOS cannot add a home screen app.

The installed app is titled Sphere. It starts on the main screen and keeps the dark theme, and it needs a connection the first time, then the shell is cached for later.

### What changes on a small screen

- The countdown folds to a single strip during a match, so the sphere keeps the height.
- The side ladder panel hides; the trophy button in the header opens the full ladder, and Back returns to the match without losing the clock or the chain.
- Two spheres sit side by side at roughly 150 to 175 pixels each on a phone in portrait, and the HUD drops to two columns. The zoom buttons enlarge the sphere if the letters are too small to read.
- Buttons are at least 36 pixels tall, and text inputs are 16 pixels, which stops iOS from zooming in when a field is focused.
- Safe area insets keep the header clear of the notch and the home bar.
- In landscape the countdown hides, the HUD goes back to one row, and the page scrolls a little to reach the buttons.

### Files a host must serve as-is

The service worker only registers over https (or localhost), which GitHub Pages satisfies. Serve the folder over http rather than opening the file directly, or the manifest and worker are ignored.

## Browser support

Needs a modern browser: canvas 2D, pointer events, `replaceChildren`, optional chaining, `visualViewport`. Works on phones; the two-sphere view is tightest on narrow screens, where the zoom buttons help.
