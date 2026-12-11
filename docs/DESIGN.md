# Kalandra fel! – design (mechanics rebuilt from scratch)

This document holds the new design. The mechanics are being rebuilt from scratch: `docs/MECHANICS.md` describes the v0.8 prototype, whose mechanics were placeholders, and none of them carry over unless a decision here brings them back.

Anything marked **OPEN** is for the developer to decide. The constraints in `docs/STORY.md` Part 4 (pre-readers, Hungarian wording, gender-neutral lines) still apply.

---

## 1. Decisions

| Topic | Decision | Date |
|---|---|---|
| Player | A first grader who can already read words of 4–5 letters. An adult is around to help when asked. This replaces ROADMAP pillar 1 ("works without reading") | 2026-12-05 |
| Progression | Story chapters | 2026-12-05 |
| Requests | Only people make requests (Apa, Liza and other people later); animals never do. The developer writes every request | 2026-12-05 |
| Voice | None. The game stays silent: pictures, letter shapes and sound effects only | 2026-12-05 |
| Time | A gentle clock: the day moves on by itself and evening comes, with no penalty (details in section 4) | 2026-12-05 |
| Typing | The iPhone's own keyboard. The game does not draw a keyboard of its own | 2026-12-05 |
| Setbacks | No losing, gentle setbacks: nothing is lost for good, and a mistake only costs time (waiting for the allowance, walking slower, no eggs today). This replaces ROADMAP pillar 2 ("no failure") | 2026-12-05 |
| Seasons | The game has its own calendar with exact dates (month and day), not tied to the real date. Each in-game day moves it on by one day, and the seasons and festivals follow it (6.10). This replaces "follow the real calendar" (2026-12-05) | 2026-12-10 |
| Calendar | Real month lengths (28–31 days), so festivals keep their real dates. The game starts in early spring (for example március 1). The date shows next to the clock, and each house has a wall calendar (6.10) | 2026-12-11 |
| Family | Apa and Anya are divorced and live apart: Apa in the log cabin on the farm, Anya in the village. The children (the hero and Liza) switch between the two houses every 3–4 days (6.13) | 2026-12-05 |
| Week | The game has its own named weekdays (hétfő to vasárnap). House switches and market days fall on fixed weekdays (6.13) | 2026-12-06 |
| Switch days | The children are at Apa's from szerda 15:00 to szombat 18:00, and at Anya's the rest of the week. The parent they're going to fetches them and gives the allowance. The market is open on szombat, during the stay at Apa's, and on kedd, during the stay at Anya's (6.6, 6.7, 6.13) | 2026-12-11 |
| Village | The whole village is on the map, but only Anya's house and the market are playable for now. A few villagers run the market stalls, and the village has a school with a teacher (6.7) | 2026-12-07 |
| Hero | The child still chooses a boy or a girl hero in character creation. Lines stay gender-neutral, and Liza is the little sister either way | 2026-12-07 |

### What "no voice" means for learning

- **Works without sound:** recognising letter shapes ("find the T"), matching a letter to a picture the child can already name, counting, comparing amounts, sorting, matching pairs, shapes, sizes, colours, left/right, above/below, patterns.
- **Doesn't work without sound:** teaching what a letter *sounds* like, or hearing the first sound of a word. A letter task can only build on sounds the child already learned at school.
- The player already reads short words, so this matters less: the game can show words she can read, and an adult can read longer text with her.

---

## 2. How we work: content first, then mechanics

1. Agree on the request format (section 3).
2. Write chapter 1: the place, the story problem, and 5–10 requests (section 5).
3. List the smallest set of actions and systems that makes those requests playable (section 7). Nothing gets built unless a request needs it.
4. Each later chapter adds only what's new.

---

## 3. Request template

Copy this block for each request.

```
### Request: <short name>

- Chapter:
- Asked by:        (a person)
- Picture row:     (1–4 icons shown over their head and in the quest box)
- Child does:      (in plain words: "bring 3 eggs", "find the cup with a T")
- Where:
- Done when:
- Wrong attempt:   (what happens: a gentle hint, try again?)
- Time of day:     (any / morning only / …; does it wait until tomorrow?)
- Schedule:        (chores only: every day, every other day, or when the mess has built up)
- Reward:          (what the person does or gives, what opens up; a chore gives a thank-you)
- Learning goal:   (curriculum item, see docs/STORY.md 3.6)
- Lines:           (Hungarian + English gloss + icons)
    1.
    2.
- Notes:
```

---

## 4. The gentle clock (partly decided)

| Question | Answer |
|---|---|
| How many real minutes is one day? | About 15 minutes from waking (7:00) to bedtime (20:00), a little over a minute per in-game hour. She can go to bed early when everything is done |
| Does time stop while a dialog or picker is open? | Yes. Time stops in dialogs, menus and the spelling and maths minigames; it runs only while she walks and acts |
| Does time run indoors? | |
| How does the child know evening has come (the sky darkens, Apa calls them in, something else)? | Three ways: a clock on the inventory page (START menu), the sky getting darker, and Apa (or Anya, at her house) calling her in |
| What kind of clock: hands, numbers, or a sun and moon? | A round clock with hands, next to the weekday and the date on the inventory page, so she practises reading a real clock. Each house also has a wall calendar (6.10) |
| When does the day start, and do its 15 minutes run until bedtime (20:00) or until midnight? | She wakes at 7:00, and the 15 minutes run until bedtime at 20:00. The clock keeps the same pace after that, so staying up until midnight adds about 5 more minutes |
| What happens if they keep playing after dark? | See 6.11 (tiredness) |
| How does the day end (going to bed, automatically, something else)? | She goes to bed (bedtime is 20:00). If she doesn't, the day ends at midnight: she falls asleep wherever she is and wakes up in her bed, tired |
| Is an unfinished request still there tomorrow? | It depends on the request: some wait (the garden), some belong to a time of day (setting the table for dinner) and go away. Each request says which in its *Time of day* field |
| Does the time of day change anything else (who is where, what can be done)? | |

---

## 5. Chapters

### Outline

| # | Working title | Place(s) | People | Story problem | Learning focus | Status |
|---|---|---|---|---|---|---|
| 1 | | | | | | OPEN |
| 2 | | | | | | OPEN |
| 3 | | | | | | OPEN |

### Chapter 1 — OPEN

- Working title:
- Place(s):
- People:
- Story problem:
- How it starts:
- How it ends:
- What opens up at the end:

#### Requests

(Copy the template from section 3.)

---

## 6. Mechanics ideas (brainstorm, 2026-12-05)

The developer's ideas, worked out in rounds of questions. Items under **Decided** are settled; every question is still OPEN. Lines marked *Suggestion* are Claude's.

### 6.1 Two actions on every object

- **A** interacts with the object. **B** shows a label above it with the object's full word, not only its first letter.
- **Decided:**
  - **A on an object with no use right now** (a bookshelf, a rock) gives a small reaction: a sound and a little wiggle.
  - **B labels only the object in front of the hero.**
  - **The label stays up until she moves away** from the object or presses B again, so there's no rush to read it.
- Questions:
  - B also means "back" in menus. Is that fine?
  - On touch: does tapping an object show its label?

### 6.2 Inventory

- An inventory of usable items. The highlighted item shows its name in a label ("highlighted" with the D-pad or a tap, since phones have no hover).
- **Decided:**
  - **The inventory is a page of the START menu**, next to the settings.
  - **Every item is used the same way:** she picks an item in the inventory to hold it, then A uses or gives the held item. This includes tools: to water, she first picks the watering can.
  - **SELECT switches the held item** to the next one, and the new item's name shows in a label as it switches. The current task is shown by tapping the quest box instead.
- Questions:
  - Is there a limit (slots, how many plates you can carry at once)? This also decides how much she can pack for a house switch (6.13).
  - Where does the held item show on screen?
  - What does A do on a plot or object when she holds the wrong item, or nothing?

### 6.3 Spelling minigame

- In suitable tasks the child spells a word: as an answer to a question, or to ask another character for something. Examples: choose a seed card, then type its name before planting; say what to buy at the store.
- The player reads words of 4–5 letters, so words start at that length. Count *letters*, not keys: "tányér" is t-á-ny-é-r, 5 letters.
- **Decided:**
  - **Typing uses the iPhone's own keyboard.** Digraphs (cs, sz, ny…) are typed as two keys. The text field turns off autocorrect and word suggestions, as the name field in character creation already does (`index.html`: `autocorrect="off"`, `autocomplete="off"`, `spellcheck="false"`). The Hungarian keyboard has to be added on the iPhone (Settings → General → Keyboard → Keyboards).
  - **Accents are strict.** "repa" is not accepted for "répa"; the game shows which letter needs an accent (as at school, a and á are different letters).
  - **A wrong word:** after she presses Done, the right letters stay, the wrong ones are marked, and she tries again.
  - **No help from the game.** She asks a grown-up.
- The keyboard covers the bottom half of the screen, so the question and its picture must sit above it, like the name field does.
- Without a voice she knows the word only from its picture, so each picture needs one clear name (répa, not sárgarépa).
- Questions:
  - Should words get longer as she gets better?
  - Capital letters: is "Répa" the same as "répa"? (The iPhone capitalises the first letter unless the field turns that off.)
  - Is there an easier version for longer or new words: fill in one missing letter, or put the given letters in order?

### 6.4 Handing in items

- Finishing a fetch request means giving X items from the inventory. It can include an addition or subtraction question with a typed answer.
- The same maths minigame is used for paying at the market (6.6).
- **Decided:**
  - **The numbers come from the situation.** Apa wants 3 plates and she has 5: `5 − 3 = _`. The seeds cost 5 Ft and she pays with a 10 Ft coin: `10 − 5 = _`.
  - **The number range grows:** first within 10, then within 20, then bigger. **It follows how well she does:** after enough right answers in a row it steps up, so it matches her own pace. The allowance grows with it (6.6), so her allowance rises as her maths does.
  - **An exercise every time:** every purchase and every hand-in has one, and so does selling, where she counts the coins she gets (6.6).
  - **A wrong answer** is marked, and she tries again as often as she needs. The game doesn't help; she asks a grown-up, as in spelling (6.3).
- Questions:
  - Does the child count out how many to give, or does the game take X?
  - How many right answers in a row move the range up? Can it step back down after wrong ones? (Her allowance would then drop too.)

### 6.5 Chores

Chores fit the request template (section 3): a person asks, and the child does it.

- Set the table: fetch X plates, cutlery and cups.
- Help collect the laundry and put it in the washing machine.
- Take your plate back to the sink.
- Clean up your room.
- Take the dog for a walk (see 6.9).
- **Decided:**
  - **Chores don't pay money** (6.6). **A chore earns a thank-you only:** the parent smiles, and a heart shows over their head. Chores are part of family life, not a deal.
  - **Every chore runs on a schedule:**
    - **Her room gets messier day by day.** Once it's messy enough, the parent asks her to clean up.
    - **Laundry works the same way:** it piles up over a few days, then she's asked to help collect it and put it in the washing machine.
    - **Setting the table alternates:** one day she does it, the next day the parent does.
  - **If she doesn't do a chore she's asked to do,** the parent asks again. After 3 asks, her allowance is skipped for that week (6.6).
- Questions:
  - How many days until the room or the laundry needs doing? Does each house have its own mess, laundry and table-setting turn?
  - How often does the parent ask again (once a day?), and which allowance is skipped after the third ask: the next one from that parent, or both that week?
  - Taking the plate to the sink and walking the dog: after every meal, every day?
  - Can the hero carry several things at once?

### 6.6 Money and allowance

- The child gets an allowance and manages money. Seeds, gardening tools and the dog leash are bought at the market, and crops can be sold there.
- **Decided:**
  - **Income:** selling at the market (crops, eggs and other farm produce, plus knitted things and cookies, which matter most in winter, see 6.12) and an allowance. Chores don't pay.
  - **Each parent gives an allowance when the children arrive:** Apa on szerda afternoon at the farm, Anya on szombat evening in the village (6.13). It comes twice a week, always on a switch day, so she knows when to expect it.
  - **The allowance grows with the maths range** (6.4): it starts at a few forint and rises as the numbers grow, so it stays in the range she's practising. The range follows how well she does (6.4).
  - **Ignoring a chore three times skips that week's allowance** (6.5).
  - **Saving takes time:** saving up for the dog leash can take several weeks, and the leash can cost more than 20 Ft.
  - **Spending sets saving back:** seeds and baking ingredients cost money, so buying them sets her back on the way to the leash. That's part of the money lesson.
  - **Real forint, with 1, 2, 5 and 10 Ft coins,** kept even though real 1 and 2 Ft coins were withdrawn in 2008.
  - **Paying is a maths minigame:** an addition or subtraction exercise such as `3 + _ = 5`, with the answer typed on the iPhone keyboard.
  - **The seller says the total,** so she never has to multiply: the stall shows the price of one seed, and when she picks how many, the seller says the total (3 seeds: 6 Ft). Her exercise is paying it with coins (next point). Each crop keeps its own price.
  - **She pays with coins and gets change:** she hands over coins, and the exercise is about those: a 10 Ft coin for 6 Ft, so her change is `10 − 6 = _`. Her savings can grow as big as they like, and the sums stay in range.
  - **Selling is a coin-counting exercise:** the buyer pays in coins (a 5, a 2 and a 1 Ft), and she types how much she got: 8.
  - **Out of money:** she waits for the next allowance, so she can never be stuck for good.
- Questions:
  - Allowance: how much at the start? Do Apa and Anya give the same amount?
  - Do prices grow with the range too, so the sums stay in range?
  - Does she pick the coins to hand over herself, or does the game choose them?
  - Can she see how close she is to a saving goal such as the leash?
  - (The maths exercise's numbers and range are in 6.4.)

### 6.7 Village and market

- The market sells seeds, gardening tools, the dog leash and a raincoat (6.10), and buys crops, eggs and other farm produce, knitted things and cookies.
- **Decided:**
  - **The market is in the village** and opens in daytime on two market days a week, one during each stay (6.13): **szombat**, while she lives at Apa's, when she walks to the village with what she collected on the farm before Anya fetches her that evening; and **kedd**, while she lives at Anya's, which leaves szerda for packing. Selling still needs a little planning.
  - **The whole village is on the map, but only Anya's house and the market can be used for now.** The other places open in later chapters.
  - **A few villagers run the stalls:** 2–3 sellers, one per kind of goods (seeds and tools, food, clothes like the raincoat). Each is a new person she gets to know, and each can give requests.
  - **There is a school in the village,** with a teacher who can give requests. Like the rest of the village, it isn't playable yet.
- Questions:
  - Which places are in the village, and which chapter opens each one?
  - How does a closed place look, so she knows it opens later (a locked door, a sign)?
  - Once the school opens, does she go on school days, and does that take up part of the day (for example the mornings)?
  - What does she see at a stall: the goods with their prices?

### 6.8 Garden, water and animals

- The garden is made of 3×3 beds. Each bed is for one crop and has a sign. The child reads the sign, then buys the right seed at the market.
- Gardening tools must be bought. Water comes from a well.
- **Decided:**
  - **Apa puts up the signs.** He decides what each bed grows and changes the signs over time. She reads the sign and buys that seed.
  - **Seeds are sold one by one,** one seed per tile. A full bed needs 9, so she decides how many to buy. One A press plants one tile.
  - **The watering can holds only a few waters.** She fills it at the well; one fill waters a few tiles, then she goes back to the well.
  - **Animals are fed every day.** She brings hay or grain; fed animals give eggs, milk or wool to collect and sell at the market.
  - **The feed is free:** Apa keeps hay and grain in the barn, and she carries it to the animals. Feeding is a daily habit, not a money question.
  - **Crops differ in growing time and season:** quick crops and slow crops, and each grows only in its own seasons (except in the greenhouse and pots, 6.10). Seed and selling prices follow from that.
- Questions:
  - How many beds, and do more open up over time?
  - Which tools must be bought (hoe, watering can…)? Is the first one a gift?
  - How many tiles does one fill of the can water?
  - Which crops are in the game, and in which seasons does each grow?
  - Does a crop need water every day, and what happens if a day is missed?
  - What happens if the animals aren't fed one day: no eggs that day, or something more?

### 6.9 Dog and the forest chapter

- Buying a dog leash unlocks the forest chapter. Walking the dog opens the forest, where animals live. The dog helps find them, and the hero names them.
- Questions:
  - Is the dog at the cabin from the start, or does it arrive in the story?
  - How does the dog help: sniffs out hidden animals, leads the way?
  - Naming an animal: the spelling game, or choosing from cards?
  - Is there a collection, such as an animal book, that fills up?

### 6.10 Weather and seasons

- There is weather and a cycle of seasons.
- **Decided:**
  - **The game has its own calendar** with exact dates (for example december 6), not tied to the real date. Each in-game day moves the calendar on by one day, so the seasons change as she plays, and a festival such as Mikulás happens once, on its in-game date. This replaces "seasons follow the real calendar" (decided 2026-12-05).
  - **Real month lengths** (28–31 days), so festivals keep their real dates (december 6, december 24, március 15) and she learns the real calendar. A year is 365 in-game days, about 90 hours of play: at 15–30 minutes a day it lasts 6–12 real months, and a winter lasts over 20 hours of play.
  - **The game starts in early spring** (for example március 1): planting season, so the garden can start at once, and winter comes later, once she knows the game.
  - **Where she sees the date:** next to the clock and the weekday on the inventory page (section 4). Each house also has a wall calendar: A on it shows the month, with switch days, market days and festivals marked with small pictures.
  - **Winter:** a greenhouse and pots keep a few crops growing. Winter money comes from knitting and baking cookies to sell (6.12).
  - **What weather changes:** rain waters the garden. Snow covers the farm in winter. A storm keeps her inside, unless she has a raincoat from the market: with it she can still go out, for example to the barn.
- Questions:
  - Is the weather random within the season? How often do storms come?
  - With a raincoat, can she do everything in a storm, or only some things (the barn yes, the market no)?
  - Is the raincoat another saving goal, or cheap?
  - What does each season change: what grows, which animals are in the forest, festivals (Márton-nap, Mikulás, Farsang, Húsvét)?
  - Which crops grow in the greenhouse and pots?
  - Which festivals are in the game, and what happens on them?

### 6.11 Night and tiredness

- At night the hero doesn't have to go to sleep, but staying up has consequences, for example slower walking the next day and a "tired" status.
- **Decided:**
  - **She is tired if she isn't in bed by a set bedtime.**
  - **It shows that evening and the next day:** the hero yawns and slows down that evening; the next day she walks slower and a tired icon shows. One good night's sleep ends it.
  - **Bedtime is 20:00 at both houses.** The parent she's with calls her in for dinner at 19:00.
  - **Midnight ends the day:** if she still isn't in bed, she falls asleep wherever she is and wakes up in her bed, tired.
  - **Night-only things make staying up tempting:** some things happen only at night (for example stars, an owl, a hedgehog in the garden), so staying up is a real choice that costs tiredness.
- Questions:
  - Which things happen only at night, and do they change with the seasons?
  - Is she more tired after falling asleep at midnight than after going to bed a little late?

### 6.12 Knitting and baking

- She earns money by knitting (with wool from the sheep) and by baking cookies, and sells what she makes at the market.
- Baking needs ingredients, some bought, so it costs money before it earns any.
- **Decided:**
  - **Anya teaches her, for now,** at Anya's house in the village (6.13).
  - **She reads a card:** a recipe or pattern card with short words and amounts (2 tojás, 1 tej). She gathers what it lists, then presses A at the stove or the knitting basket.
  - **Materials:** eggs, milk and wool come from her fed animals on the farm. Flour and sugar are bought, and knitting needles are bought once. Using her own eggs means not selling them.
  - **Getting materials to Anya's:** the farm is at Apa's, so she packs the eggs, milk and wool in her bag for the house switch (6.13).
  - **All year, but most important in winter,** when little grows and they are her main income.
- Questions:
  - What can she make (cookies, a scarf, socks…), and what does each sell for?
  - Do the amounts on a card grow with the maths range (6.4)?

### 6.13 Two homes

- Apa and Anya live apart. Apa lives in the log cabin on the farm; Anya lives in the village.
- The children (the hero and Liza) switch between the two houses every 3–4 days.
- At Apa's she has the farm (garden, animals, well). At Anya's she has the village (the market, knitting and baking with Anya).
- **Decided:**
  - **Named weekdays.** The game has its own weekdays (hétfő to vasárnap), shown on the clock page. Switch days and market days fall on the same weekdays every week. Like the dates, they belong to the game's own calendar (6.10), not to the real one.
  - **At Apa's from szerda 15:00 to szombat 18:00,** and at Anya's from szombat 18:00 to szerda 15:00. So szerda and szombat are switch days: szerda morning is still at Anya's, and szombat daytime is still at Apa's. Each parent gives the allowance when the children arrive (6.6). The market days are szombat, during the stay at Apa's, and kedd, during the stay at Anya's (6.7).
  - **Apa keeps the farm going** while she is at Anya's: he waters and feeds, so nothing is lost. She can still walk over to harvest or collect eggs.
  - **She packs a bag** before each switch: she picks what to take, and the rest stays in a chest at that house. If she forgets the wool, there's no knitting at Anya's.
  - **The parent they're going to fetches them:** Apa comes to the village on szerda at 15:00, and Anya comes to the farm on szombat at 18:00, an hour before dinner. A short scene, then the day goes on at the other house.
  - **If she isn't home:** an hour before (szerda 14:00, szombat 17:00), the parent she's with calls her home, like the dinner call. If she still isn't home, the fetching parent comes to find her, and they leave from where she is.
- Questions:
  - While she is away, who gets the eggs, milk and wool: does Apa keep them for her, or sell them?
  - How much fits in the bag (6.2)? Does each house have its own chest, and what's in it at the start?
  - If they find her away from home, does she leave with only what she's carrying, without packing her bag?
  - How long is the walk between the farm and the village?
  - Does Liza do anything different at each house?

### 6.14 Tensions to resolve

- ~~Typing words vs. children who can't read yet~~: settled. The player reads words of 4–5 letters (section 1).
- ~~Phone or keyboard~~: settled. The iPhone stays the main device, and typing uses its own keyboard (section 1). "Hover" in the inventory means "highlighted".
- ~~Who the words are for~~: settled. A word she has to read to act (a sign, a label, a seed name) stands out: bigger, coloured, or on a card above the dialog. Longer dialog lines can be read with a grown-up.
- ~~The "no failure" pillar~~: settled. It becomes "no losing, gentle setbacks" (section 1).
- ~~Winter start~~: settled. The game now starts in early spring (6.10). For winter itself: a greenhouse and pots, plus knitting and baking for money (6.10, 6.12).
- ~~Taps to switch items~~: settled. SELECT switches the held item (6.2).
- ~~Leash price above 20~~: settled. The leash can cost more, and the maths range grows over time (6.4).
- ~~Old coins~~: settled. Keep 1, 2, 5 and 10 Ft (6.6).
- ~~Allowance vs. the week~~: settled. Each parent gives an allowance when the children arrive, twice a week on the switch days (6.6).
- ~~Festivals vs. fast days~~: settled. The game has its own calendar instead of the real one, so a festival happens once, on its in-game date (6.10).
- ~~Buttons~~: settled. A interacts, B labels, START opens the menu (inventory and settings), SELECT switches the held item, and tapping the quest box shows the current task.
- ~~Calendar length~~: settled. Real month lengths. A year is long, but at 15–30 minutes of play a day it lasts 6–12 real months, and festivals keep their real dates (6.10).
- ~~Prices vs. multiplication~~: settled. The seller says the total, so she never multiplies; her exercise is paying it (6.6).
- ~~Savings vs. the number range~~: settled. She pays with coins and gets change, so the sums use the coins she hands over, not all her savings (6.6).

---

## 7. Mechanics derived from the requests

Filled in once chapter 1's requests are written. One row per action or system a request needs.

| Mechanic | Needed by (requests) | Notes |
|---|---|---|
| | | |

---

## 8. Still open

Questions from the prototype review (`docs/MECHANICS.md` section 15) that the decisions above don't answer yet.

- **Rewards:** what does finishing a request give: praise, money, an item, something that opens up? (A chore gives a thank-you only, 6.5.)
- **Between requests:** when there is no request, what can the child do?
- **Wrong attempts:** are they counted (for a parent view or to adjust difficulty)?
- **People:** how many people can a first grader keep track of, and do they move around during the day?
