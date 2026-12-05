# Kalandra fel! 🌱

A cozy retro farming RPG for Hungarian 1st graders (ages 6–7). The player lives with Apa (Dad) and little sister Liza in a log cabin at the edge of the forest, grows vegetables, helps Apa in the garden, plays with Liza and learns letters, counting and songs along the way. It is built for children who **can't read yet**: every instruction appears as a row of pictures. There is no voice for now, so the words on screen are for a grown-up or an early reader.

- Runs in the browser and is built for a portrait phone screen (tested on an emulated iPhone 13 mini).
- Plain JavaScript and Canvas: no engine, no build step, no dependencies.
- A Game Boy Advance–sized screen (about 225–240 × 160–225 pixels, sized to fill the phone width with sharp whole-number scaling) in a GBA-era handheld RPG art style. All the art is original.
- All art, the sound effects and the music are generated in code. The one outside asset is the title logo's font, [Luckiest Guy](https://fonts.google.com/specimen/Luckiest+Guy) by Astigmatic (Apache License 2.0, in `fonts/`).

## Playing

| Button | Keyboard | Action |
|---|---|---|
| D-pad | arrow keys / WASD | walk, choose in menus |
| **A** | Z / J / Space | do the action shown in the bubble above the player; next line of dialog |
| **B** | X / K | close a menu; go back |
| SELECT | Shift | show the current task again |
| START | Enter | settings (sound, music, start over) |

You can also tap the screen directly: tap a picture card to choose it, tap a dialog box to move on, and tap the yellow task box (bottom left) to see the task again.

**On iPhone:** turn off silent mode so you can hear the sounds and music. Use **Share → Add to Home Screen** to play full screen like an app. Progress saves automatically on the device; there is no account and nothing is uploaded.

## Running locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

ES modules don't work from `file://`, so you need a local server. To test on your phone, open `http://<your-computer-ip>:8000` while both devices are on the same Wi-Fi.

## Publishing on GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages → Build and deployment**, set Source to *Deploy from a branch*, choose branch `main` and folder `/ (root)`.
3. After about a minute the game is live at `https://<username>.github.io/<repo>/`.

The `.nojekyll` file is already included, so GitHub serves the files as they are.

## Project structure

```
index.html            page with the console layout
css/style.css         buttons, D-pad, safe areas for the iPhone notch
src/main.js           startup: screen scaling, input, audio unlock, game loop
src/game.js           game logic: movement, actions, dialog, picker, rendering
src/quests.js         ALL quest text and quest steps (content as data)
src/world.js          the maps (farm and rooms, one character per tile), doors, furniture
src/sprites.js        pixel art: characters, ground, trees, icons
src/create.js         the start screens: choose boy or girl, type a name (phone keyboard)
src/buildings.js      pixel art: Dad's log cabin, barn, room walls and floors, furniture
src/gfx.js            mini pixel-art toolkit (shapes, auto-outline)
src/logo.js           the title logo (cartoon letters on an arch)
src/text.js           on-screen text: a smooth rounded font drawn at full screen resolution
src/font.js           bitmap font (only for the pixel letters inside icons)
src/audio.js          sound effects and an original pentatonic tune (Web Audio)
src/input.js          touch buttons, keyboard, screen taps
tools/sheet.html      sprite and font preview (open via the local server)
tools/make-icons.*    regenerate the app icons from the sprites
docs/ROADMAP.md       plan, curriculum mapping, next steps
```

**To add a quest,** edit `src/quests.js`. Each step has a `goal` (pictures and a short text), a `done(game, event)` check and the `after` lines Apa says when the step is complete.

**To draw a sprite,** add a 16×16 string grid in `src/sprites.js` using the palette letters from `src/palette.js`, then open `tools/sheet.html` to preview it.
