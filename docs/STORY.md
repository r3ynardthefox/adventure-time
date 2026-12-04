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

- A small farm with a forest all around. The child has their **own house**, Nagyi's thatched **cottage** and a **barn** with animals.
- There is a fenced garden (24 plots), an apple tree, a pond and a signpost that reads "KERT" (garden).
- The opening line frames it: "Szia, {name}! Ez itt a te saját kerted." ("Hi, {name}! This is your very own garden.")
- There is no wider story yet: no village, no journey, no problem to solve.
- The name "Kalandra fel!" ("Off to adventure!") promises adventure, but the game itself is only gardening for now.

### Characters

| Character | Role today | Personality, as shown in their lines |
|---|---|---|
| **The hero** (boy or girl, named by the child) | The player. Never speaks | Helpful; addressed warmly by name, or as "kis kertész" ("little gardener") |
| **Nagyi** (Grandma) | Quest giver, receives gifts, teaches letters | Warm, patient, praising ("Ügyes vagy!", "Well done!"). Asks for help ("Segítesz nekem a kertben?", "Will you help me in the garden?"). Gets hungry and asks for apples. Cooks ("Főzök belőle tökfőzeléket.", "I'll cook pumpkin stew from it."). Has a cat ("A házamban alszik a cicám.", "My cat sleeps in my house."). Reminds gently ("Ne felejtsd el megöntözni…", "Don't forget to water…") |
| **Öcsi** (little brother) | Chat only | Small, proud, eager to copy ("Még kicsi vagyok!", "I'm still small!"; "Holnap én is ültetek magot!", "Tomorrow I'll plant a seed too!"). Shows off what he knows: counting to three, "A, mint alma! Ezt már tudom!" ("A as in apple! I know that one!"), the cow's moo. Notices small things ("Nézd, milyen szépen süt a nap!", "Look how nicely the sun is shining!"). High voice, waves |
| **Animals** | Named props | Cow, horse, piglet, lamb, hen, chick (barn) and the cat (Nagyi's house). Each says its sound, its name and its first letter. No personalities or names of their own |

**Not in the game:** parents, other children, villagers, any antagonist.

### The tutorial quest chain

The game starts with a 3-line intro (no portrait):

1. "Szia, {name}! Ez itt a te saját kerted." ("Hi! This is your very own garden.")
2. "Nagyi már vár rád. Menj oda hozzá!" ("Nagyi is waiting for you. Go to her!")
3. "Lépkedj a nyilakkal, és nyomd meg az A gombot!" ("Walk with the arrows and press the A button!")

Then 10 steps. Each step's closing lines are shown with Nagyi's portrait when the trigger happens.

| # | id | What the child does | What it teaches | Nagyi's closing lines (summary) | Trigger (`done`) |
|---|---|---|---|---|---|
| 1 | `meet` | Walks to Nagyi, presses A | Moving, the A button, talking | Introduces herself; asks for help in the garden; "hoe the soil inside the fence" | Talking to Nagyi |
| 2 | `till` | Hoes a plot | The till action | "Well done! Let's plant a seed." "Find a seed that starts like *tehén* (cow). Hear it? Tehén." | Any plot is tilled |
| 3 | `plantT` | Picks the seed that starts like *tehén*: *tök* (pumpkin) | **Hearing the first sound**; T | "Tök! Tök and tehén both start with T." "The seed needs water." | A plot has a pumpkin seed (wrong seeds get a spoken hint and another try) |
| 4 | `water1` | Waters the seed | The water action; plants need water | "Now it can grow." "I'm hungry. Will you bring me three apples?" | A pumpkin plot is wet |
| 5 | `apples` | Shakes the tree, brings 3 apples | **Counting to 3**; "how many more" | Counts the apples one by one ("Egy, kettő, három! Köszönöm!"); "It's getting dark, time to sleep. Go into your house and lie down." Consumes 3 apples, +1 heart | Talking to Nagyi with 3+ apples |
| 6 | `sleep1` | Goes home, sleeps | Days pass by sleeping; day ordinals | "Good morning! The seed has sprouted." "Water it again." | Sleeping |
| 7 | `water2` | Waters the sprout | Repetition | "Well done, {name}! It'll be grown by tomorrow." "You can plant other seeds or pick apples meanwhile." "If you're tired, go to sleep." | A pumpkin plot is wet |
| 8 | `sleep2` | Sleeps again | Growth over time | "Good morning! The pumpkin has grown." "Pick it." | Sleeping |
| 9 | `harvest` | Picks the pumpkin | The harvest action | "Hooray! A big pumpkin!" "Take it to Nagyi." | A pumpkin is in the inventory |
| 10 | `giveTok` | Gives the pumpkin to Nagyi | **The letter T** (fanfare) | "Thank you, {name}! I'll cook pumpkin stew." "T, mint tök. T, mint tehén. Megtanultad a T betűt!" ("T as in pumpkin, T as in cow. You've learned T!") "Now you can garden freely. Plant carrots and strawberries too!" Consumes 1 pumpkin, +1 heart | Talking to Nagyi with a pumpkin |

Notes on how it plays:

- **Length:** sleep is only allowed in steps 6 and 8, so the tutorial ends on day 3. It can also get stuck: steps 7 and 9 accept *any* pumpkin, so if the child waters only a second, newly planted pumpkin on day 2, nothing is ripe on day 3 and sleeping is not allowed (see Known quirks in `docs/MECHANICS.md`).
- **Talking to Nagyi before a step is done:** she repeats the current goal. During step 5 with 1 or 2 apples she instead says how many are still needed; with none she asks the child to shake the tree and bring three.
- **The wake-up lines (steps 6 and 8):** they show Nagyi's portrait, but the child wakes alone in their own house.
- **Out of order:** a child who tills or plants early skips ahead, and the closing lines of several steps play back to back.

### After the tutorial

- Free play with no quests. Nagyi takes all gifts, names their letters and counts them.
- With nothing to give, she rotates through 6 chat lines: nice day; bring vegetables and she'll name the letter; remember to water; new apples every morning; come visit her cat; go to sleep if tired.
- Öcsi rotates through his 6 lines.
- There is no next chapter.

---

## Part 2. How a quest is built today

Quests are data in `src/quests.js`. A quest is a sequence of steps in the `STEPS` array. The current step is `s.step`; past the end of the array the game is in free play.

Example, the apple step:

```js
{
  id: 'apples',
  goal: {
    icons: ['apple', 'apple', 'apple', 'nagyi'],          // picture row in the quest box
    text: 'Hozz három almát Nagyinak!',                     // shown
    voice: 'Hozz három almát Nagyinak! Állj a fa elé, és rázd meg az A gombbal!', // spoken on SELECT
  },
  done: (g, ev) => ev?.type === 'talk' && g.s.inv.apple >= 3,  // when is it complete?
  consume: (g) => { g.s.inv.apple -= 3; g.s.hearts++; },       // optional cost / reward
  after: [                                                     // what Nagyi says when it completes
    { text: 'Egy, kettő, három! Köszönöm!', count: { icon: 'apple', n: 3, then: 'Köszönöm!' } },
    { text: 'Lassan esteledik. Ideje aludni!', icons: ['moon', 'house'] },
    { text: 'Menj be a házadba, és feküdj le az ágyba!', icons: ['house', 'bed'] },
  ],
}
```

### Building blocks available today

| Building block | Values |
|---|---|
| Events | `talk` (Nagyi only), `till`, `plant`, `water`, `shake`, `harvest`, `sleep` |
| State a `done` check can read | the field (tilled / wet / crop type and stage), the inventory, hearts, day |
| Line fields | `text`, `voice`, `icons` (including `letter:X` cards), `count`, `fanfare`, `portrait`, `pitch`, and the `{name}` placeholder |

### Limits of the current system

- **One linear chain.** There are no parallel quests, no quest list and nothing to choose between.
- **Only Nagyi takes part.** Only talking to Nagyi sends an event, and every closing line gets her portrait unless the line names another one (none does today).
- **Few events.** There are no events for talking to Öcsi, naming furniture, entering a room, reading the sign or giving a particular gift.
- **Hard-coded special cases.** The sleep gate (`SLEEP_STEPS`), the "how many more apples" lines and the wrong-seed hint (only in `plantT`) live in `game.js`, not in the quest data.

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
| Your home | Yes | Sleeping, furniture letters | |
| Nagyi's cottage | Yes | Furniture letters, the cat | |
| Barn | Yes | Animal sounds and letters | |
| Forest beyond the border | No (border only) | – | |
| Village / market | No (ROADMAP plans the market in v0.5 and the village in v0.7) | – | |
| _new place_ | | | |
| _new place_ | | | |

### 3.3 Cast

| Character | Exists? | Role | Personality | Voice (pitch) | Where they are | Teaches |
|---|---|---|---|---|---|---|
| Hero (boy/girl) | Yes | Player | – | – | – | – |
| Nagyi | Yes | Quest giver | Warm, patient, cooks | 1.08 (default) | Farm, by the field | Letters, counting |
| Öcsi | Yes | Little brother, chat only | Proud, eager, small | 1.5 | Farm, by the pond | Counting, animal sounds (incidental) |
| Cat (cica) | Yes, as a prop | – | – | – | Nagyi's cottage | C |
| Barn animals | Yes, as props | – | – | – | Barn | T, L, M, B, Ty, Cs |
| Dog (golden retriever, red collar) | No (idea) | OPEN: the hero's companion? | OPEN: playful, loves to jump | – (barks?) | OPEN | OPEN |
| _new character_ | | | | | | |
| _new character_ | | | | | | |
| _new character_ | | | | | | |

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
    - Spoken goal (voice):
    - Goal icons (quest box):
    - Hint if stuck (what Nagyi / the character says when talked to early):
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
| 0 | Tutorial: "T, mint tök" | Farm, home | Nagyi, Öcsi | Letter T, counting to 3, plant care | 10-step chain | – | Exists |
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
| Hungarian | Linking sound and letter | Nagyi's gift lines, furniture and animals naming themselves, "T, mint tök" | |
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
| A | alma (apple), ablak, asztal | No (gifts, Öcsi, furniture) | |
| R | répa | No (gifts, seed cards) | |
| E | eper | No (gifts, seed cards) | |
| _other letters_ | | | |

---

## Part 4. Constraints every quest must respect

### Pre-readers

- **Every line is spoken.** The text on screen is for parents and early readers only, so a quest must work for a child who reads nothing.
- **Every task has a picture row.** The goal must be readable from 1–4 icons. If an icon does not exist yet, it must be drawn.
- **The A-button bubble shows the next action.** New interactions need an icon for the bubble.
- **Short, concrete goals:** one action or one thing to fetch at a time.
- **Repeatable instructions:** SELECT and talking to the quest giver repeat the goal. Make sure the goal voice includes *how* to do it ("Állj … elé, és nyomd meg az A gombot!", "Stand in front of … and press A!").
- **Text-to-speech says letter names, not sounds.** Compare whole words ("tök – tehén") rather than isolated sounds, until recorded letter sounds exist.

### Design pillars (from ROADMAP)

- **No failure:** no timers, no losing, no punishment. A wrong answer gets a gentle hint and another try.
- **Short sessions:** one in-game day takes about 5–10 minutes, and sleeping saves, so a quest should not force a long session.
- **Learning is the gameplay:** the learning moment should be the action itself, not a quiz on top of it.

### Hungarian grammar and wording

- **The child's name is only used on its own**, as a greeting or address ("Szia, {name}!", "Ügyes vagy, {name}!"). Never attach a suffix ("Petinek", "Petivel"): names vary and Hungarian endings depend on vowel harmony and the last letter.
- **Lines must work without a name.** `{name}` becomes "kis kertész" ("little gardener"), so a line must read naturally with either.
- **Gender-neutral lines.** The hero can be a boy or a girl. Avoid words like kisfiú/kislány, "fiam"/"lányom" or gendered praise in quest lines. Hungarian has no grammatical gender, so this is only about word choice.
- **Number forms:** use "két" before a noun ("két alma") and "kettő" on its own (helper `numberAttr`). Nouns after a number stay singular ("három alma", not "három almák").
- **Articles:** "az" before a vowel, "a" before a consonant (helper `withArticle`).
- **Digraphs are single letters:** cs, dz, dzs, gy, ly, ny, sz, ty, zs (handled by `firstLetter`). "Szék" starts with Sz, not S.
- **Long and short vowels are different letters** (a / á, o / ó / ö / ő).
- **Keep sentences short and in the informal "te" form**, as in all current lines.

### Technical

- Quest content belongs in `src/quests.js`. New events or special cases need changes in `src/game.js` (see the limits in Part 2).
- **Saves are keyed by step index.** Inserting or reordering steps changes what an existing save's `step` points to.
- Every new prop that should teach a letter needs a `name` in `src/world.js`, and it must be reachable: the tile in front of it must be free to stand on.
