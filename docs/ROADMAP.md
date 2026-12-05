# Kalandra fel! – plan and roadmap

## Constraints
- **Target device:** iPhone 13 mini, in Safari or added to the home screen. Portrait, touch.
- **Team:** one developer. **Budget:** zero. Any art, sound or voice that doesn't exist as a free asset is generated.
- **Release:** a static site on GitHub Pages.

## Design pillars
1. **Works without reading.** Every task is a row of pictures; the action the A button will do is always shown above the player. (There is no voice right now; see *Voiceover removed* below.)
2. **No failure.** No timers, no losing, no punishments. A wrong answer gets a gentle hint and another try.
3. **Short sessions.** One in-game day takes about 5–10 minutes, and going to bed saves the game, so there is a natural place to stop.
4. **Learning is the gameplay.** Picking seeds is phonics, giving apples is counting, the reward chime is so-mi.
5. **Reading grows into the game.** Later versions show only words made from letters the child has already learned.

## Technical decisions (v0.2)
| Topic | Decision | Why |
|---|---|---|
| Engine | Plain JS and Canvas 2D, no build step | GitHub Pages hosting, instant load, nothing to install |
| Resolution | GBA-sized view whose width matches the phone exactly at a whole-number scale (iPhone 13 mini: 225×225 at 5×), so the screen fills the full width edge to edge | Handheld-RPG look; pixels stay sharp |
| Art style | GBA-era RPG conventions in 3/4 view (ground seen from above, everything standing on it seen from the side, depth-sorted so you can walk behind tree tops): big-headed characters in three sizes (grown-ups 16×30, the hero 16×24, small children 16×18), three tree kinds (oak, pine, birch), side-view bushes, rocks and fences, 3–4 shade colour ramps, soft ground borders, bumpy tree canopies, framed wooden dialog boxes, text in a smooth rounded font (not pixels) with a soft shadow. Original art only: no assets copied or traced from existing games | Matches the cozy handheld feel while keeping the project free of copyright problems |
| Controls | Game Boy layout: D-pad, A, B, SELECT, START, plus tapping the screen | What you asked for; the tap support helps the youngest players |
| Art | Generated in code (`sprites.js`) with one palette | Free, consistent, easy to change |
| Font | Hand-made bitmap font with á é í ó ö ő ú ü ű | Most free pixel fonts lack ő and ű |
| Voice | None for now (browser text-to-speech in hu-HU was tried and removed) | It sounded too robotic; a natural voice needs pre-made audio files |
| Audio | Web Audio synthesis | Free, tiny, retro sound |
| Saving | localStorage on the device | No accounts, GDPR-friendly |

## Curriculum mapping (NAT 2020 / kerettanterv, grade 1)
Check the details at kerettanterv.oh.gov.hu. Because schools teach the letters in different orders depending on the reading book they use, the **order the letters are taught in will become a setting**.

| Subject | Mechanic in the game | Status |
|---|---|---|
| Hungarian: hearing the first sound of a word | Seed picker ("which one starts like *tehén*?"), with seed packets marked T t, R r, E e | ✅ v0.1 (T) |
| Hungarian: linking sound and letter | Apa names the letter of every gift ("Répa! R betűvel kezdődik"); furniture in the rooms shows its name and first letter, digraphs included (*szék – Sz*) | ✅ v0.1, rooms in v0.6 |
| Hungarian: tracing letters | Trace letters on signs and seed packets with a finger | ⏳ |
| Hungarian: reading short words | Name signs, market labels, decodable words | ⏳ |
| Maths: counting up to 20 | Shaking apples, handing them over with a counting animation | ✅ v0.1 |
| Maths: comparing, adding, subtracting | Market: prices shown as dot icons, "one more / one fewer", giving change | ⏳ |
| Maths: left/right, above/below | Apa's directions ("the left of the well") | ⏳ |
| Maths: shapes, measuring with everyday objects | Building fences and garden beds measured in steps | ⏳ |
| Music: steady beat, tá / ti-ti rhythms | Hens pecking in rhythm; watering in time with the beat | ⏳ |
| Music: so-mi and la | Reward chime (so-mi-so-do) ✅; an animal choir echo game | ⏳ |
| Environment (part of other subjects in grades 1–2): seasons, plants, animals, weather | Crops grow day by day ✅; farm animals in the barn with their sounds ✅; seasons, weather, folk festivals (Márton-nap, Mikulás, Farsang, Húsvét) | ⏳ |

## Milestones
- **v0.1 – vertical slice ✅ (this version)**
  Farm map, Nagyi, a 10-step tutorial quest that teaches T, sowing / watering / harvesting, the apple tree, sleeping and days, saving, settings, voice, music.
- **v0.2 – GBA-style art ✅** (240×160 screen, redrawn characters, terrain, house, tree, forest, signpost with a first word to read: KERT)
- **Bigger village with rooms ✅** (your home, Nagyi's thatched cottage and a barn, all with rooms inside. Walk into a door to go in. You sleep in your own bed. Every piece of furniture and every animal shows its name and first letter: *ágy – Á*, *kemence – K*, *tehén – T* ("Múú!"), *tyúk – Ty*)
- **Characters in three sizes ✅** (Nagyi is a tall grown-up; Öcsi, your little brother, is smaller than you. He plays by the pond, waves, and chats: counting, animal sounds, first letters)
- **Choose your hero ✅** (boy or girl, and a name typed with the phone's own keyboard. Nagyi and Öcsi then greet the child by name. It can be changed later in the settings without losing the garden)
- **Smooth text ✅** (all words on screen use a round, easy-to-read font drawn at the phone's full resolution; the pictures stay pixel art)
- **Washed-out palette ✅** (soft, low-saturation colours across the game, buttons and app icon)
- **Voiceover removed ✅** (the browser's text-to-speech voice sounded robotic, so all narration is gone for now; the mechanics will change anyway. Feedback that was only spoken, such as tree and furniture names and the goal reminder, now opens a short dialog; a wrong seed shows a letter hint, menu cards show their word, and a tap on a card chooses it at once. Pre-readers rely on the pictures alone.)
  - Possible later: a natural recorded or neural voice. Piper's Hungarian voices (anna, berta, imre) are CC0, but the lines would have to be pre-generated as audio files (roughly 10–25 MB), and lines built while playing (the child's name, counting) would need recorded pieces or a shorter version.
- **Family and Dad's house ✅** (the hero has a father, Apa, a mother, Anya, and one younger sister, Liza. Mom and Dad live in separate houses. Dad's house is a wooden log cabin at the edge of the forest with a living room (fireplace, sofa, bookshelf, firewood), a kids' room the hero shares with Liza, and Dad's bedroom; the bedrooms open from doors in the living room's back wall. You sleep and wake in the kids' room. Apa is now the quest giver and takes the harvest; Liza, small like Öcsi was, plays by the pond and chats ("L, mint Liza!"). Nagyi and her cottage left the farm (the art is kept for another map) and a grove grows where the cottage stood; Öcsi is gone)
  - Planned: **household chores** (making your bed, tidying toys into the chest, bringing firewood, setting the table, feeding the animals, watering the house plant, helping Liza; ideas in `docs/STORY.md`, 3.7) and **Mom's house**, where Anya lives.
- **v0.3 – playtesting**
  - Watch 3–5 first graders play *without help*. Note where they get stuck and what they tap.
  - See how far children get with pictures alone, and list the lines that most need a voice.
  - Track simple numbers per step: time taken, wrong answers, how often they asked to see the task again.
- **v0.4 – letters system**
  - A letter-order setting and a list of learned letters.
  - One "letter quest" pattern reused for each new letter (a key picture and seeds).
  - Recorded letter *sounds* (browser text-to-speech only knew letter names). Record them yourself on a phone, as `.m4a`/`.mp3`.
  - Letter tracing on a touch screen.
- **v0.5 – market and maths**
  - A market stand selling for coins, comparing amounts, adding and subtracting within 10 and then 20.
- **v0.6 – music**
  - A rhythm mini-game with tá / ti-ti, and an echo game with so-mi-la.
- **v0.7 – seasons and the village**
  - Seasons, weather, new characters (animals), festivals.
- **v1.0**
  - A parent/teacher page (progress, letter order), offline support (service worker), polish.

## Free tools if you want to go beyond code-drawn art
- **Pixel editors:** Pixelorama, LibreSprite, Piskel (all free).
- **Map editors:** Tiled, LDtk. Export the map as text or JSON for `world.js`.
- **Sound effects:** jsfxr / Bfxr; **music:** BeepBox, Bosca Ceoil Blue.
- **Voice:** Piper TTS (free, offline; the Hungarian voices anna, berta and imre are CC0; generate the audio files ahead of time) or recordings of your own voice.
- **Traditional rhymes and folk songs** are public domain (*Csiga-biga gyere ki*, *Lánc, lánc, eszterlánc*…), but arrangements and recordings are not. Arrange them yourself.

## Known limits in v0.1
- There is no voice (see *Voiceover removed*). A child who can't read gets the pictures, the A-button bubble and the sound effects only.
- The quests compare whole words ("tök – tehén") because text-to-speech could only say letter *names* ("té"), not letter *sounds* ("t").
- Seeds are unlimited and there's no money yet.
- There's no offline support yet (no service worker).
