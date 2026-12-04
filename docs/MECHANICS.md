# Kalandra fel! – current mechanics (as of v0.8)

This document describes what the code does **today**, as a starting point for the mechanics overhaul. It does not propose changes, except in the clearly marked "Questions for the overhaul" section.

Hungarian strings are quoted with an English gloss. "The child" means the player. Functions named in backticks live in `src/game.js` unless another file is given.

---

## 1. Overview: the core loop

- The child walks around a small farm and presses **A** on whatever is in front of them. The action depends on the tile; there are no tools to choose.
- **Garden loop:** till a plot → plant (choose 1 of 3 seeds) → water → sleep. A watered crop grows one stage per night. After 2 watered nights it is ripe and gives 1 item when harvested.
- **Apple tree:** up to 5 apples a day, one per press.
- **Giving:** the child gives the harvest and apples to Nagyi (Grandma). She names each item's first letter, counts the items aloud (when there are 2–8 of one kind) and adds hearts.
- **Tutorial:** a 10-step quest chain teaches the letter T with a pumpkin ("tök") and a cow ("tehén"). It ends on day 3 (or can get stuck; see "Known quirks").
- **After the tutorial:** open free play with no goals. The same loop repeats.
- **Nothing costs anything and nothing can be lost.** Hearts are a score with no use.

---

## 2. Controls

### Buttons

| Game button | On screen | Keyboard |
|---|---|---|
| D-pad | One touch zone; direction from the angle to its centre, 10% dead zone, the finger can slide between directions | Arrows, WASD |
| A | Red round button | Z, J, Space |
| B | Blue round button | X, K |
| START | Small pill | Enter |
| SELECT | Small pill | Shift, Backspace |

Tapping the game screen is also recorded (in game pixels).

### What each input does, by mode

| Mode | Input and effect |
|---|---|
| Title | A, START or any tap starts the game |
| Character creation | See section 13 |
| Picker open | Left/right cycle cards (wraps) and speak the word. A confirms. B or START cancels (if cancellable). Tap a card to select and hear it; tap it again to confirm. Tap outside to cancel. Up/down do nothing |
| Dialog open | A shows the whole line, or goes to the next line. B replays the voice. Tap on the speaker button replays; a tap anywhere else counts as A |
| Busy (fades, sleep) | All input ignored |
| Walking (play) | D-pad moves. A does the current action. START opens settings. SELECT, or a tap on the bottom-left quest box area, repeats the goal |

- **B does nothing while walking.**
- **There is no tap-to-move or tap-to-act.** Taps on the world do nothing.
- Keys typed into the name field are not passed to the game.

---

## 3. World and maps

All maps are text grids in `src/world.js`, one character per 16 px tile. The view is 3/4 (ground from above, tall things from the side, depth-sorted).

### Screen size

The view fills the phone width at a whole-number scale: 220–320 game px wide, at least 160 tall, up to square. On the iPhone 13 mini it is 225 px wide at 5× (1125 device px); the height depends on the space above the buttons, at most 225 (square). The camera follows the player and is clamped to the map; maps smaller than the view are centred.

### Maps

| Map | Size (tiles) | Contents |
|---|---|---|
| Farm | 30×24 | Your home (top left), barn (top right), Nagyi's cottage (bottom left), fenced field (centre), pond (bottom right), apple tree, 5 other trees, 3 bushes, 3 rocks, 1 signpost, flowers, paths, forest border |
| Home | 10×9 | Your bed (the only bed you can sleep in) and named furniture |
| Nagyi's cottage | 10×9 | Named furniture and the cat. Nagyi herself is never inside |
| Barn | 12×9 | Animals (as furniture) and named objects |

### Farm tiles

| Kind | Tiles | Walkable | Interaction |
|---|---|---|---|
| Grass, flowers, path | `.` `,` `=` | Yes | None |
| Field plot | `p` | Yes | Farming (section 5) |
| Forest border | `B` | No | None |
| Buildings | `H` | No | None |
| Doors | `D` home, `N` Nagyi, `R` barn (2 tiles) | No (walk into them to go through) | Enter |
| Apple tree | `T` at (10,5) | No (trunk only) | Shake (section 6) |
| Other trees | `P` pine, `Y` birch, `Q` oak | No | Says its name: "Ez egy fenyőfa / nyírfa / tölgyfa." ("This is a pine / birch / oak.") |
| Signpost | `S` at (7,11) | No | Reads "KERT" (section 9) |
| Pond | `~` | No | Splash sound and particles only. Not a water source |
| Fence, bush, rock | `F` `u` `o` | No | None |

### Field

- 6×4 = **24 plots** (columns 12–17, rows 11–14), inside a fence with one gate on the west side.
- Only `p` tiles can be farmed. The field cannot grow.

### Doors

- Two ways through: press A facing a door, or walk into it.
- A short fade, then the player appears beside the matching door on the other map, and the game saves.
- In rooms, the exit is the tile below the door mat (shown with a blinking arrow).

### Room furniture

Every piece with a name says its name and first letter when you press A (see `nameThing`, section 9). Unnamed pieces (rugs, barn stalls) do nothing.

| Room | Named pieces (gloss) |
|---|---|
| Home | ágy (bed: opens sleep instead), szekrény (wardrobe), óra (clock), ablak ×2 (window), kályha (stove), asztal (table), szék ×2 (chair), virág (flower) |
| Nagyi's cottage | kemence (clay oven), cica (cat, "Miau!"), polc (shelf), óra, ablak, ágy (decoration only, not sleepable), asztal, szék ×2, láda (chest, does not store anything), virág |
| Barn | tehén (cow, "Múú!"), ló (horse, "Nyihaha!"), széna (hay), vályú (trough), patkó (horseshoe), ablak ×2, malac (piglet, "Röf, röf!"), bárány (lamb, "Bee!"), tyúk (hen, "Kot-kot-kodács!"), csibe (chick, "Csip-csip!") |

**Bug:** in the barn, the horseshoe and both windows hang on the wall above tiles that are blocked by the cow, the hay and the trough, so they can never be activated.

---

## 4. Characters

| Character | Where | Size | Behaviour | Gameplay role |
|---|---|---|---|---|
| Hero (boy or girl) | Player | 16×24 | Walks in 4 directions at 52 px/s (about 3 tiles/s). No running | The player |
| Nagyi (Grandma) | Farm, tile (6,12), west of the field near the signpost | 16×30 | Stands still, slow breathing bob | Quest giver, gift receiver, free chat |
| Öcsi (little brother) | Farm, tile (18,16), by the pond | 16×18 | Stands still, waves twice every 3 s, high voice (pitch 1.5) | Chat only, 6 rotating lines. No gameplay effect |
| Animals and the cat | Barn and Nagyi's cottage | Various | Idle animation (blink, peck) | Named furniture: sound + name + first letter |

- NPCs exist only on the farm. They never move and have no schedules.
- NPCs block the bottom half of their tile.

### Movement details (for anyone changing feel)

- One direction at a time. When several are held: left wins, then right, up, down.
- Facing updates even when blocked.
- Hitbox: a 10×6 px box at the feet.
- **Corner assist:** when blocked, the player slides up to 6 px sideways into a gap.
- **Target tile** = the tile under the feet plus one step in the facing direction. Facing an NPC uses a small probe in front of the feet, with some tolerance.

### The context action

Every frame, `contextAction()` decides what A would do, in this priority order. The bubble above the player shows the action's icon; plot actions also get a blinking frame on the target tile.

| # | Condition | Bubble icon | A does |
|---|---|---|---|
| 1 | Facing an NPC | speech | Talk (Nagyi or Öcsi) |
| 2 | Door tile | house | Go through |
| 3 | The home bed | moon | Ask to sleep, or "not sleepy yet" during the tutorial |
| 4 | Named furniture | speech | Say its name and first letter |
| 5 | Apple tree with apples | apple | Shake (1 apple) |
| 5b | Apple tree, empty | none | Gentle "wrong" sound + "Elfogyott az alma. Holnap újra lesz!" ("The apples are gone. There'll be more tomorrow!") |
| 6 | Other tree | speech | Say its name |
| 7 | Signpost | speech | Read "KERT" |
| 8 | Pond | none | Splash |
| 9 | Plot | hoe / seed / hand / can / none | Till / plant / harvest / water / "Ezt már megöntözted." ("You already watered this.") |
| – | Anything else | – | Nothing |

**Every A action saves the game**, including ones that do nothing useful.

---

## 5. Farming

### Plot state

Each plot is `{ tilled, wet, crop: null | {type, stage} }`.

| Plot state | A does | Notes |
|---|---|---|
| Not tilled | Till | Tilled soil never reverts |
| Tilled, no crop | Open the seed picker | Empty soil cannot be watered |
| Crop, stage 2 (ripe) | Harvest | Checked before watering, so ripe crops are never watered |
| Crop, not wet | Water | Unlimited, free, no watering can item |
| Crop, already wet | Spoken reminder only | |

### Crops

| Key | Word (gloss) | Letter | Stages | Watered nights to ripe | Harvest yield |
|---|---|---|---|---|---|
| `tok` | tök (pumpkin) | T | 0 seed → 1 sprout → 2 ripe | 2 | 1 |
| `repa` | répa (carrot) | R | same | 2 | 1 |
| `eper` | eper (strawberry) | E | same | 2 | 1 |

- All crops behave identically. There are no per-crop times, prices, seasons or quality.
- Stages 0 and 1 use the **same sprite for every crop**, so you cannot see what is planted until it is ripe.
- Ripe crops stay ripe forever. Nothing spoils, wilts or dies.

### Watering

- Watering sets `wet = true`. At night every wet crop below stage 2 grows one stage, then **all plots dry out**.
- An unwatered crop simply does not grow that night. There is no penalty.

### Planting: the seed picker (`openSeedPicker`)

- Always offers all 3 crops, **in random order** each time. Each card shows the crop and its letter ("T t", "R r", "E e").
- Highlighting a card speaks its word. Confirm with A or a second tap.
- **Seeds are unlimited and free.**
- **During tutorial step `plantT` only**, the prompt is "Melyik mag kezdődik úgy, mint a tehén?" ("Which seed starts like cow?"). A wrong pick plays a gentle sound and says, for example, "Ez a répa. Répa, tehén: nem ugyanúgy kezdődnek. Próbáld újra!" ("This is the carrot. Carrot, cow: they don't start the same. Try again!"). The picker stays open; tries are unlimited and not recorded.
- At all other times any seed is accepted ("Melyik magot ülteted el?", "Which seed will you plant?").
- Note: the cards print the letter, so a child who knows T can match by sight rather than by sound.

### Harvesting

The plot is emptied (stays tilled), the item goes into the inventory (+1), and the word is spoken ("Tök!").

---

## 6. Apple tree

- One apple tree, at farm tile (10,5). It starts each day with **5 apples** (`MAX_APPLES`), drawn on the sprite.
- Each A press: 1 apple into the inventory, the tree shakes, and the voice says the **new total in the inventory** ("Három!", "Three!"), not how many were picked today. Number words go up to 20; above that the code falls back to digits.
- When empty: gentle sound + "come back tomorrow".
- **Refill:** set back to exactly 5 at sleep. Apples do not accumulate on the tree.

---

## 7. Inventory, hearts, days and sleep

### Inventory

- `inv = { apple, tok, repa, eper }`: plain counters with no cap, no slots and no item selection.
- Shown top right, one box per item with a count above 0.
- The **only way to spend items is to give them to Nagyi**. There is no eating, selling, cooking or storing.

### Hearts

- Start at 0. Shown top left once above 0.
- Earned: +1 in tutorial step `apples`, +1 in step `giveTok`, and in free play **+1 per item given** to Nagyi.
- **Hearts never decrease, unlock nothing and cannot be spent.**

### Days

- `day` starts at 1 and **changes only by sleeping**. There is no clock, no time of day and no change in the sky. Nothing forces bedtime.
- The HUD always shows a sun and the day number.

### Sleep

- Only from the bed in your own home.
- **During the tutorial**, sleep is allowed only in steps `sleep1` and `sleep2`. Otherwise: "Még nem vagy álmos! Előbb ezt csináld:" ("You're not sleepy yet! Do this first:") + the current goal.
- **In free play**, sleep is always allowed and always voluntary.
- A picker asks "Elmész aludni?" ("Going to sleep?"): "Igen, megyek aludni." (Yes) / "Még nem." (Not yet).
- **The night (`night()`)**, in this order: watered crops grow one stage; all plots dry; the apple tree refills to 5; `day + 1`.
- Then: wake beside the bed, save, a "N. nap" ("Day N") banner, the voice says the ordinal ("Második nap.", "Second day."). If no quest step completes: "Jó reggelt! Nézd meg, mi nőtt a kertben!" ("Good morning! Look what grew in the garden!").
- Sleep is the only way crops grow and the tree refills.

---

## 8. Talking and gifts

### Nagyi (`talkNagyi`)

1. Talking sends a `talk` event to the quest system. If that completes the current step, the step's closing lines play and nothing else happens.
2. **During the tutorial**, if the step did not complete:
   - In step `apples` with 1 or 2 apples she says how many more are needed, e.g. "Már van két almád. Még egy kell!" ("You already have two apples. One more needed!"). With none she says "Rázd meg a fát, és hozz három almát!" ("Shake the tree and bring three apples!").
   - Otherwise she repeats the current goal.
3. **In free play**, she takes **all** gifts at once, in the order apple, tök, répa, eper. For each kind:
   - The count goes to 0 and hearts go up by the count.
   - **2–8 items:** a counting line. Icons appear one by one every 0.8 s while the number words are spoken: "Egy, kettő, három alma! A betűvel kezdődik. Köszönöm!" ("One, two, three apples! It starts with A. Thank you!").
   - **1 item, or more than 8:** a plain line, e.g. "Répa! R betűvel kezdődik. Köszönöm!" ("Carrot! It starts with R. Thank you!"). Above 8 nothing is counted aloud.
   - If there was nothing to give, she says the next of 6 rotating chat lines (`FREE_CHAT`).
- The child cannot choose what to give. Nagyi reacts the same way to any amount or mix.

### Öcsi (`talkOcsi`)

Cycles through 6 lines (`OCSI_CHAT`): introduction, counting three apples, the cow says moo, "A, mint alma!" ("A as in apple!"), "Holnap én is ültetek magot!" ("Tomorrow I'll plant a seed too!"), and a line about the sun. No events, no effect on the game.

The chat counters for both characters are **not saved**, so they restart (and Öcsi introduces himself again) after every reload.

---

## 9. Learning content per subject

Curriculum subjects follow the table in `docs/ROADMAP.md` (NAT 2020 / kerettanterv, grade 1).

| Element in the game | What it does | Curriculum subject | Depth today |
|---|---|---|---|
| Seed picker in step `plantT` | "Which seed starts like tehén?", with a spoken comparison on a wrong pick | Hungarian: hearing the first sound of a word | One letter (T), one time |
| Tutorial lines `till`, `plantT`, `giveTok` | "Tök and tehén both start with T"; "T, mint tök. T, mint tehén. Megtanultad a T betűt!" ("T as in pumpkin, T as in cow. You've learned the letter T!") | Hungarian: linking sound and letter | T only |
| Nagyi's gift lines | Names the first letter of every gift (A, T, R, E) | Hungarian: linking sound and letter | Repeats on every gift |
| Furniture and animals (`nameThing`) | "{sound} Ez egy {name}. {L} betűvel kezdődik." ("This is a {name}. It starts with {L}."), with a letter card popping up | Hungarian: linking sound and letter | Letters A, Á, B, C, Cs, K, L, M, Ó, P, Sz, T, Ty, V. Digraphs handled |
| Letter cards in picture rows, letters on seed cards | Visual letter shapes | Hungarian: linking sound and letter | Passive |
| Signpost "KERT" | Says "A táblán ez áll: kert. K, e, r, t: kert." ("The sign says: kert. K, e, r, t: kert.", garden), with K, E, R, T letter cards | Hungarian: reading short words | The only reading moment |
| Shaking the apple tree | Speaks the running inventory total | Maths: counting up to 20 | Every shake |
| Counting lines | Icons revealed one by one with number words (apples step, Öcsi, gifts of 2–8) | Maths: counting up to 20 | Up to 8 |
| "Még {n} kell" in step `apples` | How many more are needed | Maths: comparing, adding, subtracting | One moment in the tutorial |
| Day banner and welcome line | Ordinal numbers ("Második nap") | Maths (ordinals; not listed in ROADMAP) | Every morning |
| Reward chime (so-mi-so-do) and pentatonic music | Background exposure | Music: so-mi and la | Passive, no task |
| Crops growing with water, sleep and days | Plants need water and time | Environment: plants | The core loop |
| Animals with their sounds | "Múú!", "Bee!"… | Environment: animals | Barn and cat |
| Tree names | fenyőfa, nyírfa, tölgyfa (the apple tree is shaken, never named; "almafa" appears only in one Nagyi chat line) | Environment: plants | Name only, no letter line |
| Greetings, helping Grandma, family | "Szia", "Jó reggelt", "Köszönöm", "tökfőzelék" (pumpkin stew) | Everyday Hungarian (no ROADMAP row) | Incidental |

**Not present at all:** letter tracing, reading words beyond KERT, adding/subtracting tasks, money, left/right or above/below, shapes, measuring, rhythm (tá / ti-ti), songs or rhymes, seasons, weather, festivals.

**Known limit:** the text-to-speech engine says letter *names* ("té"), not letter *sounds*. That is why quests compare whole words (tök – tehén).

---

## 10. Quest system

All quest data is in `src/quests.js`; the engine is `emit()` and `autoCheck()` in `src/game.js`.

### A step

```js
{
  id: 'apples',
  goal: { icons: [...], text: '...', voice: '...' },  // shown in the quest box, spoken on SELECT
  done: (game, ev) => ...,      // true when the step is complete
  consume: (game) => { ... },   // optional: take items, give hearts
  after: [ ...lines ],          // dialog shown when the step completes
}
```

- `s.step` is an index into the `STEPS` array. When it passes the end, `curStep()` returns null: that is free play.
- **Events** sent with `emit(ev)`: `talk` (Nagyi only), `till`, `plant`, `water`, `shake`, `harvest`, `sleep`. Most `done` checks look at the **state** (e.g. "any plot is tilled"), not at the event. `shake` is sent but nothing listens for it.
- **When `done` returns true:** `consume` runs → `step + 1` → save → success chime → the quest box is told to bounce (rarely seen, because the box is hidden while the closing dialog is open) → after 0.7 s the `after` lines play, **all with Nagyi's portrait** (a line could name another portrait, but none does) → when they close, `autoCheck()` tests the next step with no event.
- **Chaining:** because of `autoCheck`, a step that is already satisfied completes straight away. A child who tills or plants early skips ahead, and the closing lines of several steps then play back to back.

### The quest box

- A yellow box at the bottom left with a red "!" and the step's goal icons. Hidden in free play and while a dialog, picker or fade is running.
- SELECT, or a tap on the quest box while it is shown, speaks the goal voice. In free play there is no box, so only SELECT works, and it speaks "Szabadon kertészkedhetsz! Ültess, öntözz, és vidd a termést Nagyinak!" ("You can garden freely! Plant, water and take the harvest to Nagyi!").

### The tutorial chain

The 10 steps (`meet`, `till`, `plantT`, `water1`, `apples`, `sleep1`, `water2`, `sleep2`, `harvest`, `giveTok`) are listed in full in `docs/STORY.md`.

---

## 11. Dialog and pictures

### A line

`{ text, voice?, icons?, count?: {icon, n, then}, fanfare?, portrait?, pitch? }`

- `text` is shown; `voice` is spoken (defaults to `text`).
- `icons` is the **picture sentence** shown above the box. `letter:X` makes a letter card.
- `count` makes a counting line (icons appear one at a time, number words spoken, then `then`).
- `fanfare` plays a fanfare. `portrait` puts a face on the left (`nagyi`, `ocsi`). `pitch` changes the voice pitch.
- `{name}` is replaced by the child's name, or "kis kertész" ("little gardener") if none was given.

### Behaviour

- `showDialog(lines, onDone, delay)` opens a dialog after a short delay (0.25 s default; 0.7 s after a quest step; 0 for talking).
- Text types out at 40 characters a second. The voice starts at once.
- A or a tap: show the whole line, then go to the next. Counting lines cannot be skipped until counting ends.
- B or the speaker button replays the voice.
- There is no "skip all". Walking and actions are blocked while a dialog is open.

### Picker

A dimmed window with prompt icons, a "?" mark and a row of picture cards. The cards show no words (seed cards also show their letter); each card's word is spoken when it is highlighted. Used for seeds, sleep, settings and the restart confirmation. The handler can return `false` to keep the picker open (wrong seed, settings toggles).

### Other feedback

- Pop-up icons float up and fade; particles for tilling, watering and the pond; the tree shakes.
- The bubble above the player shows the A action (section 4). It speaks nothing.

---

## 12. Menus, saving, audio and speech

### Settings menu (START)

Spoken prompt: "Beállítások" ("Settings"). Options (spoken when highlighted):

| Option | Effect |
|---|---|
| "Hang: bekapcsolva" / "Hang: kikapcsolva" (sound on / off) | Mutes everything, **narration included** |
| "Zene: bekapcsolva" / "Zene: kikapcsolva" (music on / off) | Toggles the music |
| Ki vagy te? (Who are you?) | Opens character creation; garden and progress are kept |
| Újrakezdés (start over) | Confirmation: "Biztosan elölről kezded? Minden elveszik." ("Are you sure? Everything will be lost.") Keeps sound/music settings; pre-fills the old hero and name |
| Vissza a játékhoz (back to the game) | Closes the menu |

### Saving

- One slot in `localStorage`, key `betukert-save-v1` (the game's old name, kept so saves still load), with `v: 1`.
- **Saved:** day, step, hearts, apples on the tree, inventory, the 24 plots (as an array, so the field can move on the map), map, position, facing, sound, music, hero, name.
- **Not saved:** chat rotation, the current dialog.
- **When:** after every A action, every quest step, planting, doors, sleep, gifts, settings changes, character creation, and when the page is hidden. Plain walking does not save.
- Loading merges the save over defaults and migrates two older save formats. There is no other versioning, export or import.

### Audio

- All sound is synthesised (Web Audio). Effects: select, confirm, pop, till, plant, water, harvest, success (so-mi-so-do), fanfare, wrong (a gentle falling pair), sleep, shake, splash.
- **Music:** one original 8-bar pentatonic tune (do-re-mi-so-la), about 17 s, looping. It starts with the game (not on the title) and ducks while the narrator speaks.
- **There are no songs, rhymes or lyrics**, although the README mentions "songs".

### Speech

- Browser text-to-speech, hu-HU (the first Hungarian voice the device offers), rate 0.9, pitch 1.08 (Öcsi 1.5).
- A new line interrupts the old one; counting uses a queue.
- The first tap or key says "Kalandra fel!".
- No warning if the device has no Hungarian voice.

---

## 13. Character creation (`src/create.js`)

1. **Hero:** "Ki vagy te? Kisfiú vagy kislány? Koppints a képre!" ("Who are you? Little boy or little girl? Tap the picture!"). Two cards, Fiú (boy) and Lány (girl). Tap once to hear, tap again (or A / START) to choose; left/right switch cards. B goes back where there is somewhere to go back to (the title on a new game, or the game from the settings menu).
2. **Name:** a real text field near the top of the screen so the phone keyboard opens ("Hogy hívnak?", "What's your name?"). Buttons "◀ Vissza" (back) and "Kész ✓" (done).
   - Up to 12 characters; extra spaces removed; each word capitalised.
   - The first "Kész" with an empty name shakes the field and explains; a second press accepts no name, and the game then says "kis kertész" ("little gardener").
3. The hero and name are saved. Names are only ever used on their own ("Szia, Peti!"), never with Hungarian endings.

It runs on a new game, after "Start over", and from the settings menu.

### Title screen

The "KALANDRA FEL!" logo, Öcsi, the hero (both the boy and the girl before one is chosen) and Nagyi at 2×, a pumpkin and a T card, and a blinking START (or FOLYTATÁS, "Continue", if a save exists). Version "v0.8".

On start: a new game (or step 0 on day 1) gets the 3-line intro; otherwise "Szia, {name}! Folytassuk! {Ordinal} nap van." ("Hi! Let's continue! It's day N.") plus the current goal.

---

## 14. Limits and gaps

What does **not** exist in the code today:

### Economy and resources
- No money, prices, shop or market (ROADMAP v0.5 plans one).
- Seeds and water are unlimited and free.
- Items have one use: giving them to Nagyi. No eating, cooking, selling, crafting or storage.
- Hearts have no use.
- No trade-offs: there is never a reason to choose one crop or action over another.

### Time
- No clock, no time of day, no day/night look, no energy or stamina.
- No seasons, weather or festivals (ROADMAP v0.7).
- Days pass only when the child chooses to sleep (or the tutorial asks).

### Farming depth
- All 3 crops are identical apart from their letter. Same art until ripe.
- No per-crop growth time, multi-harvest crops, quality, weeds, pests or fertiliser.
- The field cannot grow; grass cannot be tilled.
- No tools, tool choice or upgrades.

### Failure and challenge
- No failure of any kind (a design pillar). Crops never die, nothing spoils.
- Wrong answers exist only in one tutorial step and are not recorded.
- Nothing gets harder over time.

### Progression
- One quest chain (T), finished on day 3. After that: no goals, no new letters, no unlocks, no new places or characters.
- No list of learned letters, no letter-order setting (ROADMAP v0.4).
- The quest box disappears in free play.

### World and characters
- Animals are furniture: no feeding, care or produce (milk, eggs, wool).
- The pond, bushes and rocks have no use: no fishing, foraging or mining.
- NPCs never move, have no schedules, are only on the farm, and have no individual friendship.
- Only 4 maps.

### Learning
- Only T is taught on purpose. Other letters appear only incidentally.
- No tracing, no word reading beyond KERT, no arithmetic tasks, no left/right, no shapes or measuring, no rhythm or singing.
- Text-to-speech says letter names, not sounds.

### Meta
- One save slot, no parent/teacher view, no progress tracking, no offline support.

### Known quirks
- The tutorial's wake-up lines (closing lines of `sleep1` and `sleep2`) carry Nagyi's portrait although she is not there.
- Öcsi re-introduces himself after every reload.
- Shaking the tree counts the inventory total, not today's apples.
- Barn horseshoe and windows cannot be reached.
- **Possible dead end in the tutorial:** steps `water2` and `harvest` check for *any* pumpkin, not the sprout from day 1. If the child plants a second pumpkin on day 2 and waters only that one, `sleep2` ripens nothing, and step `harvest` waits for a ripe pumpkin while sleeping is not allowed. The only way out is "Újrakezdés".
- Turning sound off also silences narration, which pre-readers need.
- ROADMAP's milestone numbers (v0.3–v1.0 still ahead) do not match the "v0.8" on the title screen; its "Font" row is out of date.

---

## 15. Questions for the overhaul

Neutral questions to decide before planning. None of these have answers yet.

1. **Core goal:** what is the child working toward in a session, and across many sessions (a story, a collection, a growing farm, helping characters, something else)?
2. **Session shape:** should one in-game day still map to one short session (5–10 minutes)? Does a day end only when the child chooses, or is there a clock?
3. **Resources:** should seeds, water or anything else become limited? If so, how does a pre-reader understand a cost without reading numbers?
4. **Rewards:** what do hearts (or any new currency) buy or unlock? Should there be one currency, several, or none?
5. **Failure and challenge:** the pillar says "no failure". Is there room for gentle consequences (a plant waiting longer, a character being sad) or must everything stay consequence-free? How does difficulty grow?
6. **Progression:** what unlocks over time (letters, crops, places, characters, tools, rooms)? What is the order, and is it tied to the letter-order setting?
7. **How learning ties into play:** should every learning moment be a gate (you must answer to continue), an optional bonus, or woven into normal actions (choosing seeds by sound, paying by counting)?
8. **Wrong answers:** should they be tracked (for adapting difficulty or a parent view) and should the game adapt to them?
9. **Variety between crops:** should crops differ (time, yield, look while growing, uses) so that choices matter, or stay identical so only the letter matters?
10. **Animals and the world:** should animals, the pond, bushes and other places become part of the loop (care, produce, foraging)? Which ones first?
11. **Characters:** should NPCs move, visit other places, or have their own requests and relationships? How many characters can a pre-reader keep track of?
12. **Free play vs. guidance:** after a quest ends, should the child always have a visible next goal, or is unguided free play wanted?

---

## 16. Code map

| Mechanic | File | Main functions / data |
|---|---|---|
| Game state, save/load, migration | `src/game.js` | `newState`, `save`, `load`, `SAVE_KEY`, `MAX_APPLES`, `SPEED` |
| Start, welcome, restart | `src/game.js` | `startGame`, `welcome`, `openCreate`, `restart` |
| Quest engine | `src/game.js` | `emit`, `autoCheck`, `remindGoal`, `curStep` |
| Quest content, crops, gifts, chat, number words | `src/quests.js` | `STEPS`, `CROPS`, `GIFTS`, `INTRO`, `FREE_CHAT`, `OCSI_CHAT`, `FREE_GOAL`, `numberWord`, `ordinal`, `firstLetter`, `NO_NAME` |
| Movement, collision, doors | `src/game.js` | `movePlayer`, `blocked`, `feetTile`, `target`, `facingNpc`, `goThrough` |
| Actions (what A does) | `src/game.js` | `contextAction`, `doAction`, `nameThing` |
| Farming, seed picker | `src/game.js` | `doAction` (till/water/harvest), `openSeedPicker` |
| Sleep and night | `src/game.js` | `sleepAllowed`, `askSleep`, `notSleepy`, `goSleep`, `night` |
| Talking and gifts | `src/game.js` | `talkNagyi`, `talkOcsi` |
| Dialog and picker | `src/game.js` | `showDialog`, `startLine`, `sayLine`, `updateDialog`, `renderDialog`, `showPicker`, `updatePicker`, `renderPicker` |
| Settings menu | `src/game.js` | `openMenu` |
| HUD, quest box, banner, title | `src/game.js` | `renderHUD`, `renderBanner`, `renderTitle` |
| Maps, tiles, furniture, doors, NPC positions, trees | `src/world.js` | `FARM`, `ROOM_ROWS`, `BARN_ROWS`, `HOME_FURN`, `NAGYI_FURN`, `BARN_FURN`, `MAPS`, `arrival`, `START`, `WAKE`, `FIELD_KEYS`, `TREE_KINDS` |
| Character creation | `src/create.js` | hero cards, name field, `cleanName`, `MAX_NAME` |
| Input | `src/input.js` | key map, D-pad, taps |
| Sound effects and music | `src/audio.js` | `sfx`, music scheduler, ducking |
| Speech | `src/speech.js` | `say`, `stopSpeech`, `unlockSpeech` |
| Screen sizing, game loop | `src/main.js` | view size calculation, `dt` cap |
| Text rendering | `src/text.js` | smooth font layer |
| Title logo | `src/logo.js` | `drawLogo` |
| Pixel art | `src/sprites.js`, `src/buildings.js`, `src/gfx.js`, `src/palette.js`, `src/font.js` | sprites, icons, letter cards |
