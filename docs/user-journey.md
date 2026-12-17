# Scene Grid: the show-first user journey

A redesign of how someone moves through the app, from opening it to watching a finished episode. Part 1 plays back what was asked. Part 2 walks through it as a first-time user and notes every place that user gets stuck. Part 3 is the improved journey that closes those gaps. Part 4 maps it onto what the app already does, and Part 5 lists the decisions still open.

---

## 1. What was asked

1. **Home looks like Netflix.** Opening the app shows your shows as cards. A button adds a new show.
2. **A show has episodes.** Inside a show you create episodes, each shown as a card.
3. **Clicking an episode card opens its storyboard view**, laid out in three columns:
   - **Centre: the storyboard.**
   - **Right: the character references.**
   - **Left: a library** with images, the script, voice-over and similar material.
4. **Drag and drop.** You pick an image from the left and drop it into a slot of the storyboard in the centre.
5. **Each storyboard has 6 slots.** Under the 6 slots are 4 reference slots: **3 for character reference sheets** and **1 for prompts and backgrounds**.
6. **A video player along the bottom** plays all the scenes in order.

### One thing that fits better than it looks

6 shot slots + 3 character sheets + 1 background = **10 images**, which is exactly the most MAGI-2 accepts in one clip. A storyboard can be **one clip of up to 30 seconds** (6 shots of about 5 seconds), and everything on the board can be sent with it. That makes the board the literal input to the video, not just a plan.

This changes how we use the stills today. Right now a clip can start on one approved still, but it then can't send any reference photos. Sending all 10 as references instead (labelled "@Image1 is the frame for 0–5 seconds…") keeps every shot's look, plus the faces and the set. It is untested, so it's the first thing to pilot (see Part 5).

---

## 2. Walking through it as a user

I played a first-time user making THE FIRST SIGN from scratch. Each step lists what I tried, where I got stuck, and the fix carried into Part 3.

### Step 1. I open the app

I see a dark home screen with a row of show posters and an "Add a show" button. It feels familiar.

| Where I got stuck | Fix |
| --- | --- |
| The very first time there are no shows, so it's a blank page with one button. | A first-run hero: "Make your first vertical series", with **Start from a script** and **Start from an idea**, plus one sample show to open and look around. |
| My balance and spend are invisible until I'm about to pay. | Sand.ai balance and OpenRouter spend in the top bar (the app can already read the Sand.ai balance). |

### Step 2. I add a show

| Where I got stuck | Fix |
| --- | --- |
| What does it ask me? A title only, or more? | A short form: **title, logline, format** (9:16 vertical by default), **episode length** (for example 2:30), **look** (for example realistic, high-contrast, 1990s Atlanta), and an optional script upload. The existing AI interview is offered as "Help me fill this in". |
| No poster, so my show is a grey card. | A poster is generated with Nano Banana from the logline and look, about $0.04, and can be swapped. |
| Where do characters go? The design puts them on the right of each episode, but Nene is the same person in every episode. | Characters belong to the **show**. The right column shows the show's cast. |

### Step 3. I set up the cast

The design doesn't include a step for this, but every board needs character sheets, so it's the first real gap.

| Where I got stuck | Fix |
| --- | --- |
| I have photos of Nene but no reference sheet. | A **Cast** tab on the show page. Upload photos, or describe the person, and generate a sheet (front, three-quarter, side and full body) with Nano Banana. |
| Nene is 20 in some episodes and mid-20s in others, and Bryson is a baby in one episode and 5 in another. One sheet can't be both. | Each character has **looks**: named versions such as "Nene, age 20, club" and "Nene, mid-20s, worn out". A board's character slot holds a look, not just a person. |
| Glam photos made the faces look fake last time. | A check on upload: "This photo looks retouched. Faces copy the photo's finish, so a natural, unretouched photo gives more natural faces." |

### Step 4. I add episodes

| Where I got stuck | Fix |
| --- | --- |
| "Add episode": blank, or from my script? | Three choices: **from the show's script** (the script is split by its episode headings), **paste or upload this episode's script**, or **blank**. |
| My script has 14 scene headings in episode 101, but a board holds only 6 shots and 30 seconds. | When an episode is created, its script is broken into **boards of up to 30 seconds**. 101 at 2:30 becomes about 5 or 6 boards. Short neighbouring scenes share a board; a long scene spans two. I can split or merge boards afterwards. |
| Netflix groups episodes into seasons; I may want season 2 later. | Seasons as an optional grouping; the episode code (101, 102, 201) shows the season. |

### Step 5. I click an episode card

I get the three-column view.

| Where I got stuck | Fix |
| --- | --- |
| An episode has 5 or 6 boards, but the design shows one. How do I move between them? | The centre column scrolls vertically through the episode's boards, with a numbered **board strip** at the top for jumping. |
| What's in the left column on day one? It's empty until I generate something. | The left column has a **Generate** box at the top: type, pick references, and get a Nano Banana image straight into the library. |

### Step 6. I fill the 6 slots

| Where I got stuck | Fix |
| --- | --- |
| I drag an image into slot 1. What does the video do there? A picture alone doesn't say. | Every slot has a **caption** (what happens), **dialogue**, **seconds** and **shot size**. Drafting from the script pre-fills these and leaves the picture empty. |
| I don't have the right image for slot 3. | An empty slot offers **Generate from caption**: it uses the board's character and background sheets and the slot before it, so it matches. **Open on canvas** stays available for detailed work. |
| I want to drag a line of script into a slot, not only images. | Script lines and voice-over lines drag into a slot too, filling its dialogue or caption. |
| A board needs 4 shots, not 6. | 6 is the maximum, not a requirement. Empty slots are skipped and the clip length follows the filled ones. |
| How do I approve the board as "right"? | An approve tick per slot and a board status: **Draft, Ready, Generating, Done**. Generate becomes available once every filled slot is approved. |

### Step 7. I fill the reference slots below

| Where I got stuck | Fix |
| --- | --- |
| The condo party has Nene, Marcus, Genesis, Eureka, a guest and the pistol. That's more than 3 characters. | The 3 character slots take the **speaking or central** people. Anyone else is written in the caption and described in words, and the app warns: "Eureka has no slot, so her look may drift." |
| Where do props go (the pistol, the yellow paper)? | The 4th slot becomes a **set sheet**: the background with its key props. A set sheet can be generated from the place reference plus the prop references. |
| "Prompts" in the 4th slot: is that a picture or text? | Split it in two. The 4th slot is the set sheet picture, and a **board prompt** text box beside it carries the set, light, sound and wardrobe lines (today's sequence lines). |
| Wardrobe. | Each character slot has an **outfit** field, which is today's wardrobe line. |

### Step 8. I generate

| Where I got stuck | Fix |
| --- | --- |
| The design has no Generate step or cost. | Each board gets **Generate · $2.40** (30 seconds at $0.08 a second). The episode gets **Generate all ready boards**, with a total and a check against the Sand.ai balance before spending. |
| How do I know a result is good without watching everything? | The automatic review (score, dialogue check, problems with timestamps) shows on the board after each take. |
| I want to try again. | Takes stack on the board. Pick one, and the player uses the picked take. |

### Step 9. I watch at the bottom

| Where I got stuck | Fix |
| --- | --- |
| Before any video exists, the player is empty. | The player falls back to the **animatic**: stills at their timings with captions and voice-over. Every board always plays something, so pacing can be judged from day one. |
| Which part of the episode am I watching? | Scene markers on the timeline. Clicking a marker scrolls the centre to that board. |
| Voice-over: is it in the clip, or laid over the top? | Two kinds. **Dialogue and V.O. lines** go into the prompt and MAGI-2 speaks them. **Recorded voice-over audio** sits on its own track in the player and the export, and is never sent to the video model. |
| How do I get the episode out? | **Export**: one joined video (ffmpeg is on the server) or a ZIP of clips, plus the storyboard as a PDF. |

---

## 3. The improved journey

### Screens

1. **Home.** Shows as poster cards; "Continue" on the last episode opened; balance and spend in the top bar. First run shows the hero with script, idea and sample.
2. **Show page.** A hero banner (poster, logline, look) and three tabs:
   - **Episodes:** cards in order, each showing progress (storyboard x of y, video x of y), runtime and cost. Add an episode from here.
   - **Cast:** characters, each with looks and reference sheets.
   - **Settings:** format, episode length, style lines, budget.
3. **Episode studio.** Opened from an episode card. Layout:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ← THE FIRST SIGN · 101 "The First Sign"   2:28 of 2:30 · 4/6 boards ready  $50 │
├──────────────┬──────────────────────────────────────────────┬─────────────────┤
│ LIBRARY      │  Board strip:  [1] [2] [3] [4] [5] [6]        │ CAST            │
│ ┌──────────┐ │ ┌──────────────────────────────────────────┐ │ Nene · age 20   │
│ │ Generate │ │ │ Board 3 · Marcus's bedroom · 28 s · Ready│ │ Nene · mid-20s  │
│ └──────────┘ │ │ ┌───┐┌───┐┌───┐┌───┐┌───┐┌───┐           │ │ Marcus          │
│ Images       │ │ │ 1 ││ 2 ││ 3 ││ 4 ││ 5 ││ 6 │ ← 6 shots │ │ Genesis         │
│ Script       │ │ └───┘└───┘└───┘└───┘└───┘└───┘ caption,   │ │ baby Bryson     │
│ Voice-over   │ │   seconds, size, dialogue, ✓ approve      │ │ ─────────       │
│ Sets & props │ │ ┌────┐┌────┐┌────┐ ┌──────┐ ┌───────────┐ │ │ SETS & PROPS    │
│ Prompts      │ │ │Char││Char││Char│ │ Set  │ │Board      │ │ │ the bedroom     │
│ Canvas ↗     │ │ │ 1  ││ 2  ││ 3  │ │sheet │ │prompt     │ │ │ the pistol      │
│              │ │ └────┘└────┘└────┘ └──────┘ └───────────┘ │ │                 │
│              │ │ Generate · $2.24    Takes: ●7/10 ○         │ │                 │
│              │ └──────────────────────────────────────────┘ │                 │
├──────────────┴──────────────────────────────────────────────┴─────────────────┤
│ ▶ ━━━━━━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━━   0:41 / 2:28   video · animatic · VO │
└───────────────────────────────────────────────────────────────────────────────┘
```

### What drags where

| From | To | What happens |
| --- | --- | --- |
| Library image | Shot slot | Becomes that shot's still (not yet approved) |
| Library image | Set slot | Becomes the board's set sheet |
| Cast look (right) | Character slot | Fills it with that look and its default outfit |
| Script line (left) | Shot slot | Fills dialogue or caption |
| Voice-over line (left) | Shot slot | Adds a V.O. line to that shot |
| Shot slot | Library | Saves the still for reuse |
| Shot slot | Another slot | Reorders shots |

### The rules that keep it consistent

- **One board is one clip**, at most 30 seconds and 6 shots.
- **The 10 images on a board** are the clip's references, in a fixed order: set sheet, characters, then shots.
- **Every board carries** its set, light, sound and outfit lines (today's sequences), plus the show's style lines.
- **Video only from an approved board**, as the app does today.
- **Faces come from character looks; clothes come from outfit fields.** A sheet's clothes are ignored unless the outfit says "as in the sheet".

---

## 4. From today's app to this

| Today | Becomes |
| --- | --- |
| Projects | Shows. The projects list becomes the home grid. |
| Episode number on each scene | Episode objects with a title, code, script and boards. |
| Scenes plus sequences | Boards (one clip each) with 3 character slots, a set slot and the board prompt holding the sequence lines. |
| Storyboard panels | The 6 shot slots. |
| Approval gate, stills, reviews | Stay as they are, shown on the board. |
| Animatic and timeline player | Merged into the bottom player, with video where it exists and animatic where it doesn't. |
| Canvas | Stays, opened from the library ("Canvas ↗") and from any slot. |
| Characters and references panel | The cast column, now show-wide, with looks. |

### Suggested build order

1. **Home and show page** (shows, posters, episodes). Mostly layout over existing projects.
2. **Episode studio layout** with the board strip, 6 slots, reference slots and drag and drop.
3. **Cast looks**, and character-sheet generation with Nano Banana.
4. **Board-as-clip sending**: all 10 images as references. Pilot it on one board first.
5. **The bottom player** with the video and animatic merged, and a voice-over track.
6. **Export**: joined video, ZIP, and the storyboard as a PDF.

---

## 5. Decisions still open

1. **How a board is sent.** All 10 images as references, or start on slot 1's still with no references (today's method)? One pilot of one board, about $2.40, would settle it.
2. **More than 3 characters in a board.** Is the warning enough, or should a board allow a 4th character by giving up a shot slot (it must stay within 10 images)?
3. **Voice-over.** Spoken by MAGI-2 inside the clip, recorded audio laid on top, or both?
4. **Existing projects.** Convert THE FIRST SIGN automatically (45 scenes into about 18 boards), or start the new structure fresh?
5. **Seasons.** Needed now, or later?
