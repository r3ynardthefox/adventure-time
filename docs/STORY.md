# Kalandra fel! – story and quest planning

This document has four parts:

1. **The story as it exists today** (from the code).
2. **How a quest is built technically today.**
3. **A planning framework** to fill in. Most of it is deliberately blank.
4. **Constraints** every quest must respect.

Hungarian strings are quoted with an English gloss. Anything marked **OPEN** is a decision for the developer. Mechanics are described in `docs/MECHANICS.md`.

---

## Part 1. The current story

### Setting

- A small farm with a forest all around. The child lives with **Apa** (Dad) and little sister **Liza** in Dad's wooden **log cabin** at the edge of the forest (top left). There is also a **barn** with animals (top right) and a **grove** of pines, birches and bushes (bottom left, where Nagyi's cottage used to stand).
- **Inside the cabin:** a **living room** with a fireplace, firewood, a sofa, a bookshelf and a table; two doors in its back wall lead to the **kids' room** (the hero's bed and Liza's bed, a toy chest, a teddy) and **Dad's bedroom** (a double bed). The hero sleeps and wakes in the kids' room.
- **The family:** Mom and Dad live in separate houses. **Anya** (Mom) has her own house, which is planned but not in the game yet. Liza is the hero's only sibling.
- There is a fenced garden (24 plots), an apple tree, a pond and a signpost that reads "KERT" (garden).
- The opening lines frame it: "Szia, {name}! Ez itt Apa háza az erdő szélén, és itt van a kert is." ("Hi, {name}! This is Dad's house at the edge of the forest, and here is the garden too.") "A húgod, Liza is itt lakik. Ő még kicsi." ("Your little sister Liza lives here too. She is still small.")
- There is no wider story yet: no village, no journey, no problem to solve.
- The name "Kalandra fel!" ("Off to adventure!") promises adventure, but the game itself is only gardening for now.

### Characters

| Character | Role today | Personality, as shown in their lines |
|---|---|---|
| **The hero** (boy or girl, named by the child) | The player. Never speaks | Helpful; addressed warmly by name, or as "kis kertész" ("little gardener") |
| **Apa** (Dad) | Quest giver, receives gifts, teaches letters. A tall grown-up with a beard and a red checked shirt, standing by the field | Warm, patient, praising ("Ügyes vagy!", "Well done!"). Greets the child in the morning ("Jó reggelt, {name}! Jól aludtál?", "Good morning! Did you sleep well?"). Asks for help ("Segítesz nekem a kertben?", "Will you help me in the garden?"). Gets hungry and asks for apples. Cooks ("Főzök belőle tökfőzeléket.", "I'll cook pumpkin stew from it."). Reads bedtime stories ("Este mesét olvasok neked és Lizának.", "In the evening I'll read a story to you and Liza."). Reminds gently ("Ne felejtsd el megöntözni…", "Don't forget to water…") |
| **Liza** (younger sister) | Chat only. Small-kid size, smaller than the hero; blonde pigtails, purple dress; plays by the pond | Small, playful, eager to copy ("Szia! Játszol velem?", "Hi! Will you play with me?"; "Holnap én is ültetek magot!", "Tomorrow I'll plant a seed too!"). Proud of her own letter ("L, mint Liza! Ez az én betűm!", "L as in Liza! That's my letter!"). Shows off what she knows: counting to three, "A, mint alma! Ezt már tudom!" ("A as in apple! I know that one!"), the cow's moo. Notices small things ("Nézd, milyen szépen süt a nap!", "Look how nicely the sun is shining!"). Waves |
| **Animals** | Named props | Cow, horse, piglet, lamb, hen, chick (barn). Each shows its sound, its name and its first letter in a short dialog. No personalities or names of their own |

**Not in the game:** Anya (Mom; she lives in her own house, planned for later), other children, villagers, any antagonist. **Nagyi** (Grandma) was taken off the farm, but her sprite, her thatched cottage, her room style and furniture (with the cat) are kept in the code for another map later. **Öcsi** (the little brother) is gone: Liza is the only sibling. His sprite is still in `src/sprites.js`, unused.

### The tutorial quest chain

The game starts with a 4-line intro (no portrait):

1. "Szia, {name}! Ez itt Apa háza az erdő szélén, és itt van a kert is." ("Hi! This is Dad's house at the edge of the forest, and here is the garden too.")
2. "A húgod, Liza is itt lakik. Ő még kicsi." ("Your little sister Liza lives here too. She is still small.")
3. "Apa már vár rád. Menj oda hozzá!" ("Dad is waiting for you. Go to him!")
4. "Lépkedj a nyilakkal, és nyomd meg az A gombot!" ("Walk with the arrows and press the A button!")

Then 10 steps. Each step's closing lines are shown with Apa's portrait when the trigger happens.

| # | id | What the child does | What it teaches | Apa's closing lines (summary) | Trigger (`done`) |
|---|---|---|---|---|---|
| 1 | `meet` | Walks to Apa, presses A | Moving, the A button, talking | "Good morning, {name}! Did you sleep well?"; asks for help in the garden; "hoe the soil inside the fence" | Talking to Apa |
| 2 | `till` | Hoes a plot | The till action | "Well done! Let's plant a seed." "Find a seed that starts like *tehén* (cow)." "Tehén. Which seed starts the same way?" | Any plot is tilled |
| 3 | `plantT` | Picks the seed that starts like *tehén*: *tök* (pumpkin) | **Hearing the first sound**; T | "Tök! Tök and tehén both start with T." "The seed needs water." | A plot has a pumpkin seed (a wrong seed gets a gentle sound, a short "R ≠ T" hint and another try) |
| 4 | `water1` | Waters the seed | The water action; plants need water | "Now it can grow." "I'm hungry. Will you bring me three apples?" | A pumpkin plot is wet |
| 5 | `apples` | Shakes the tree, brings 3 apples | **Counting to 3**; "how many more" | Counts the apples one by one ("Egy, kettő, három! Köszönöm!"); "It's getting dark, time to sleep." "Go into the house, to the children's room, and lie down in your bed." "The children's room door has a star on it." Consumes 3 apples, +1 heart | Talking to Apa with 3+ apples |
| 6 | `sleep1` | Goes into the cabin and through the living room to the kids' room, sleeps in their own bed | Days pass by sleeping; day ordinals | "Good morning! Come out and look: the seed has sprouted." "Water it again." | Sleeping |
| 7 | `water2` | Waters the sprout | Repetition | "Well done, {name}! It'll be grown by tomorrow." "You can plant other seeds or pick apples meanwhile." "If you're tired, go to sleep." | A pumpkin plot is wet |
| 8 | `sleep2` | Sleeps again | Growth over time | "Good morning! Come out and look: the pumpkin has grown." "Pick it." | Sleeping |
| 9 | `harvest` | Picks the pumpkin | The harvest action | "Hooray! A big pumpkin!" "Take it to Dad." | A pumpkin is in the inventory |
| 10 | `giveTok` | Gives the pumpkin to Apa | **The letter T** (fanfare) | "Thank you, {name}! I'll cook pumpkin stew." "T, mint tök. T, mint tehén. Megtanultad a T betűt!" ("T as in pumpkin, T as in cow. You've learned T!") "Now you can garden freely. Plant carrots and strawberries too!" Consumes 1 pumpkin, +1 heart | Talking to Apa with a pumpkin |

Notes on how it plays:

- **Length:** sleep is only allowed in steps 6 and 8, so the tutorial ends on day 3. It can also get stuck: steps 7 and 9 accept *any* pumpkin, so if the child waters only a second, newly planted pumpkin on day 2, nothing is ripe on day 3 and sleeping is not allowed (see Known quirks in `docs/MECHANICS.md`).
- **Talking to Apa before a step is done:** he repeats the current goal. During step 5 with 1 or 2 apples he instead says how many are still needed; with none he asks the child to shake the tree and bring three.
- **The wake-up lines (steps 6 and 8):** they show Apa's portrait, but the child wakes in the kids' room and Apa is outside by the field.
- **Out of order:** a child who tills or plants early skips ahead, and the closing lines of several steps play back to back.

### After the tutorial

- Free play with no quests. Apa takes all gifts, names their letters and counts them.
- With nothing to give, he rotates through 6 chat lines: nice day; bring vegetables and he'll name the letter; remember to water; new apples every morning; a bedtime story for you and Liza tonight; go to sleep if tired.
- Liza rotates through her 7 lines.
- There is no next chapter.

---

## Part 2. How a quest is built today

Quests are data in `src/quests.js`. A quest is a sequence of steps in the `STEPS` array. The current step is `s.step`; past the end of the array the game is in free play.

Example, the apple step:

```js
{
  id: 'apples',
  goal: {
    icons: ['apple', 'apple', 'apple', 'apa'],            // picture row in the quest box
    text: 'Hozz három almát Apának!',                       // shown in a dialog on SELECT
  },
  done: (g, ev) => ev?.type === 'talk' && g.s.inv.apple >= 3,  // when is it complete?
  consume: (g) => { g.s.inv.apple -= 3; g.s.hearts++; },       // optional cost / reward
  after: [                                                     // what Apa says when it completes
    { text: 'Egy, kettő, három! Köszönöm!', count: { icon: 'apple', n: 3 } },
    { text: 'Lassan esteledik. Ideje aludni!', icons: ['moon', 'house'] },
    { text: 'Menj be a házba, a gyerekszobába, és feküdj le az ágyadba!', icons: ['house', 'bed'] },
    { text: 'A gyerekszoba ajtaján csillag van.', icons: ['star', 'bed'] },
  ],
}
```

### Building blocks available today

| Building block | Values |
|---|---|
| Events | `talk` (Apa only), `till`, `plant`, `water`, `shake`, `harvest`, `sleep` |
| State a `done` check can read | the field (tilled / wet / crop type and stage), the inventory, hearts, day |
| Line fields | `text`, `icons` (including `letter:X` cards), `count`, `fanfare`, `portrait`, and the `{name}` placeholder |

### Limits of the current system

- **One linear chain.** There are no parallel quests, no quest list and nothing to choose between.
- **Only Apa takes part.** Only talking to Apa sends an event, and every closing line gets his portrait unless the line names another one (none does today).
- **Few events.** There are no events for talking to Liza, naming furniture, entering a room, reading the sign or giving a particular gift.
- **Hard-coded special cases.** The sleep gate (`SLEEP_STEPS`), the "how many more apples" lines and the wrong-seed check (only in `plantT`) live in `game.js`, not in the quest data.

---

## Part 3. Planning framework (to fill in)

### 3.1 Story premise — OPEN

| Question | Answer |
|---|---|
| What is the big picture? (Why is the child here? What changes over the game?) | |
| What does "Kalandra fel!" ("Off to adventure!") mean in the story? Where is the adventure? | |
| Is there a problem to solve, a place to explore, something to restore or collect? | |
| How does the story end, if it ends? | |
| Tone (cozy, gently funny, a little mysterious…)? | |

### 3.2 World and places

| Place | Exists? | Purpose today | Purpose in the story (OPEN) |
|---|---|---|---|
| Farm (garden, apple tree, pond, signpost) | Yes | Core loop | |
| Dad's log cabin: living room | Yes | Furniture letters (kandalló, kanapé, könyvespolc, farakás…); doors to the two bedrooms | |
| Dad's log cabin: kids' room (shared with Liza) | Yes | Sleeping and waking, furniture letters (maci, láda…) | |
| Dad's log cabin: Dad's bedroom | Yes | Furniture letters | |
| Barn | Yes | Animal sounds and letters | |
| Grove (bottom left of the farm) | Yes | Tree names | |
| Mom's house (Anya lives there) | No (planned) | – | |
| Nagyi's cottage | No (taken off the farm; art kept in code for another map) | – | |
| Forest beyond the border | No (border only) | – | |
| Village / market | No (ROADMAP plans the market in v0.5 and the village in v0.7) | – | |
| _new place_ | | | |
| _new place_ | | | |

### 3.3 Cast

| Character | Exists? | Role | Personality | Where they are | Teaches |
|---|---|---|---|---|---|
| Hero (boy/girl) | Yes | Player | – | – | – |
| Apa (Dad) | Yes | Quest giver | Warm, patient, cooks, reads bedtime stories | Farm, by the field; lives in the log cabin | Letters, counting |
| Liza | Yes | Younger sister (the only sibling), chat only, small-kid size | Playful, proud, eager to copy | Farm, by the pond; shares the kids' room | Her letter L, counting, animal sounds (incidental) |
| Anya (Mom) | No (planned) | OPEN | OPEN | Her own house, apart from Dad's | OPEN |
| Nagyi (Grandma) | No (taken off the farm; sprite, cottage, room and furniture kept in code) | OPEN: for another map later | Warm, cooks | – | OPEN |
| Öcsi | No (removed; sprite unused) | – | – | – | – |
| Barn animals | Yes, as props | – | – | Barn | T, L, M, B, Ty, Cs |
| Dog (golden retriever, red collar) | No (idea) | OPEN: the hero's companion? | OPEN: playful, loves to jump (barks?) | OPEN | OPEN |
| _new character_ | | | | | |
| _new character_ | | | | | |
| _new character_ | | | | | |

### 3.4 Quest template

Copy this block for each new quest.

```
### Quest: <name>

- Chapter / arc:
- Goal (one sentence a 6-year-old would understand):
- Place(s):
- Characters:
- Learning target:
    - Curriculum subject (from 3.6):
    - Specific item (e.g. letter M, counting to 5, so-mi):
- How a pre-reader is guided:
    - Goal text (shown in a dialog on SELECT):
    - Goal icons (quest box):
    - Hint if stuck (what Apa / the character says when talked to early):
- Steps:
    | # | Child does | Trigger (event / state) | Closing lines (who says them) |
    |---|---|---|---|
    | 1 |  |  |  |
- Wrong answer handling (gentle hint, retry):
- Success condition:
- Reward (what changes in the world, item, unlock, praise):
- Dialog lines (Hungarian + English gloss + icons):
    1.
    2.
- Needs new mechanics or art? (list):
```

### 3.5 Chapter / arc outline

| Chapter | Working title | Place(s) | New characters | Learning focus | Main quests | New mechanic or unlock | Status |
|---|---|---|---|---|---|---|---|
| 0 | Tutorial: "T, mint tök" | Farm, Dad's cabin | Apa, Liza | Letter T, counting to 3, plant care | 10-step chain | – | Exists |
| 1 | | | | | | | OPEN |
| 2 | | | | | | | OPEN |
| 3 | | | | | | | OPEN |
| 4 | | | | | | | OPEN |
| 5 | | | | | | | OPEN |

### 3.6 Curriculum coverage checklist

Built from the curriculum table in `docs/ROADMAP.md` (NAT 2020 / kerettanterv, grade 1). Fill in the quests that cover each goal.

| Subject | Learning goal | Covered today by | Planned quest(s) |
|---|---|---|---|
| Hungarian | Hearing the first sound of a word | `plantT` seed picker (T only) | |
| Hungarian | Linking sound and letter | Apa's gift lines, furniture and animals naming themselves, "T, mint tök" | |
| Hungarian | Tracing letters | – | |
| Hungarian | Reading short words | KERT signpost only | |
| Maths | Counting up to 20 | Apple tree, counting lines (up to 8) | |
| Maths | Comparing, adding, subtracting | "Még {n} kell" in the apple step only | |
| Maths | Left/right, above/below | – | |
| Maths | Shapes, measuring with everyday objects | – | |
| Music | Steady beat, tá / ti-ti rhythms | – | |
| Music | So-mi and la | Reward chime only (passive) | |
| Environment | Plants | Crops grow with water and days; tree names | |
| Environment | Animals | Barn animals and their sounds | |
| Environment | Weather | – | |
| Environment | Seasons and folk festivals (Márton-nap, Mikulás, Farsang, Húsvét) | – | |

**Letters.** Schools teach letters in different orders, and the ROADMAP plans a letter-order setting. Use this table to plan which letter each quest teaches.

| Letter | Key word(s) used today | Taught by a quest? | Planned quest |
|---|---|---|---|
| T | tök, tehén | Yes (tutorial) | – |
| A | alma (apple), ablak, asztal | No (gifts, Liza, furniture) | |
| L | Liza, láda (chest), ló (horse) | No (Liza's chat, furniture, barn) | |
| R | répa | No (gifts, seed cards) | |
| E | eper | No (gifts, seed cards) | |
| _other letters_ | | | |

### 3.7 Household chores (ideas, not built)

The game will have household chores. Nothing below exists yet; these are ideas for the overhaul, sized for a 6–7-year-old and set in and around Dad's cabin. Each chore is one short, concrete action with a picture row, praise at the end and no penalty for skipping it.

| Chore (idea) | Where | What the child does | Learning hook |
|---|---|---|---|
| Making your bed (ágyazás) | Kids' room | Press A on your bed after waking (today A on the bed asks to sleep) | Morning routine; Á, mint ágy |
| Tidying toys into the toy chest | Kids' room | Pick up a few toys from the floor and put them in the láda | Counting ("Még kettő!", "Two more!"); L, mint láda |
| Bringing firewood | Forest edge → living room | Pick up logs at the forest edge, carry them to the fireplace | Counting to 3–5; F, mint fa; K, mint kandalló |
| Setting the table | Living room | Put a plate, cup and spoon at each place: Apa, Liza, you | One-to-one matching, counting to 3; left/right of the plate |
| Feeding the animals | Barn | Hay for the cow and horse, grain for the hens | Animals and what they eat (needs animal care, see `docs/MECHANICS.md`) |
| Watering the house plant | Living room | Water the virág with the watering can | Plants need water, like the garden |
| Helping Liza | Cabin or farm | e.g. find her teddy (maci), show her a letter | Kindness; M, mint maci |

**OPEN:** how chores are offered (a morning picture list from Apa? optional, any order?), what they give (hearts, praise, an unlock), and whether some repeat every day.

---

## Part 4. Constraints every quest must respect

### Pre-readers

- **There is no voice right now.** Nothing is read aloud and the text on screen reaches only parents and early readers, so a quest must work for a child who reads nothing: from pictures, the A-button bubble and sounds alone.
- **Every task has a picture row.** The goal must be readable from 1–4 icons. If an icon does not exist yet, it must be drawn.
- **The A-button bubble shows the next action.** New interactions need an icon for the bubble.
- **Short, concrete goals:** one action or one thing to fetch at a time.
- **Repeatable instructions:** SELECT, a tap on the quest box and talking to the quest giver show the goal again (text and icons). The icons must show *how* to do it, not only what.
- **Nothing can be heard yet.** Quests about first sounds or letter sounds need a recorded voice. Until then, compare whole words ("tök – tehén") with pictures and letter cards.

### Design pillars (from ROADMAP)

- **No failure:** no timers, no losing, no punishment. A wrong answer gets a gentle hint and another try.
- **Short sessions:** one in-game day takes about 5–10 minutes, and sleeping saves, so a quest should not force a long session.
- **Learning is the gameplay:** the learning moment should be the action itself, not a quiz on top of it.

### Hungarian grammar and wording

- **The child's name is only used on its own**, as a greeting or address ("Szia, {name}!", "Ügyes vagy, {name}!"). Never attach a suffix ("Petinek", "Petivel"): names vary and Hungarian endings depend on vowel harmony and the last letter.
- **Lines must work without a name.** `{name}` becomes "kis kertész" ("little gardener"), so a line must read naturally with either.
- **Gender-neutral lines.** The hero can be a boy or a girl. Avoid words like kisfiú/kislány, "fiam"/"lányom" or gendered praise in quest lines. Hungarian has no grammatical gender, so this is only about word choice.
- **Number forms:** use "két" before a noun ("két alma") and "kettő" on its own (helper `numberAttr`). Nouns after a number stay singular ("három alma", not "három almák").
- **Articles:** "az" before a vowel, "a" before a consonant.
- **Digraphs are single letters:** cs, dz, dzs, gy, ly, ny, sz, ty, zs (handled by `firstLetter`). "Szék" starts with Sz, not S.
- **Long and short vowels are different letters** (a / á, o / ó / ö / ő).
- **Keep sentences short and in the informal "te" form**, as in all current lines.

### Technical

- Quest content belongs in `src/quests.js`. New events or special cases need changes in `src/game.js` (see the limits in Part 2).
- **Saves are keyed by step index.** Inserting or reordering steps changes what an existing save's `step` points to.
- Every new prop that should teach a letter needs a `name` in `src/world.js`, and it must be reachable: the tile in front of it must be free to stand on.
