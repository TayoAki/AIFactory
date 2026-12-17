---
name: ai-film-prep
description: Turns a summary of an AI film, ad, short drama, music video or social clip into a ready-to-generate checklist of everything to make BEFORE generating any video. The pack covers character sheets (views, height, wardrobe), an empty location plate per place that sets the colour grade, a sheet for every prop or product that matters, a voice sample per speaking character, one camera look for the whole film, a short shot list, and a clip plan with dialogue fit, order of work and a rough budget, with a ready-to-paste prompt for every asset. Use it whenever someone describes a film, ad or scene idea and asks what they need, what to make first, which references or assets to prepare, how to get consistent characters across AI clips, or where to start with Seedance, MAGI-2, Kling, Veo, Sora or similar. Also use it when someone wants a checklist of what to have ready before generating video, even if they never say "asset list" or "pre-production".
---

# AI film prep: from an idea to the list of things to make

Video models reinvent anything they aren't shown: a face, a jacket, the room, the light, the voice. Consistency across clips therefore has to be designed before the first generation, as a set of fixed "ingredients" that every clip is given. This skill turns someone's idea into that set, tailored to their story, as a short pack they can work straight from.

It follows the working method of Rourke (@RourkeHeath), drawn from 34 of the creator's tutorials. The full method is in `references/process.md`; read it when you need model limits, prices, prompt formats or fixes for a specific failure.

## Keep the pack short

The person wants a list to work from, not a manual. A long pack buries the list. It also breeds contradictions, such as a shot attaching an angle the pack never makes.
- **Length:** aim for about 1,500 words for a 15–30 second piece, and stay under 2,500 even for longer or more complex ones. The ready-to-paste prompts are most of the length; spend words there.
- **One line plus its prompt per asset.** Each prompt already carries the identity, wardrobe or layout, so don't repeat them in bullets above it.
- **One line per shot** in the shot list, not a table of columns.
- **Leave out anything that wasn't asked for:**
  - full video prompts;
  - prompts for alternative models;
  - platform specs and posting rules;
  - folder layouts, QC tables, long explanations.

  Instead, end the pack with one line offering them ("Want the full video prompts for each clip?").
- **Write each rule or default once.** The sheet layout, the pangram and the camera line are each stated once and referred to after that.

## What to do

### 1. Read the summary and any existing project, then fill gaps with stated assumptions

**Look for existing project material first.** If the conversation or the working folder already has a project, build on it rather than reinventing it. That could be earlier scenes, a cast list, reference photos, or Scene Grid's project file (`data/project.json`, or `seed/project.json` for the sample).
- Keep the established wardrobe, looks, locations and rules (e.g. "the pistol is always in his right hand").
- Say which assets already exist and which are new.

Then pull out:
- the hook;
- length, platform and aspect ratio;
- photoreal or stylised;
- every character, location and object;
- every spoken line and who says it;
- any real footage the person will film.

Don't interrogate the person. Make sensible assumptions and list them at the top, at most five bullets, where they can be corrected. Defaults:
- 30 s if no length is given;
- 9:16 for TikTok, Reels, Shorts or a vertical drama; 16:9 for film or YouTube;
- photoreal unless a style is named.

Ask a question first only when the answer would change most of the list and no reasonable default exists.

### 2. Find everything that has to stay the same, including what is only implied

Summaries are short, and most of the assets are implied. "A barista slides a cup across the counter and smiles" already needs:
- a barista (character sheet);
- a café counter (location plate);
- the cup (prop sheet if branded or seen close);
- café ambience in the sound.

Go through the summary sentence by sentence:

- **Characters.** Anyone seen in more than one shot, or seen up close, gets a character sheet.
  - Each wardrobe change is its own version of the sheet.
  - Extras and crowds get one line of background life per location, not sheets. Without it, scenes feel like "a ghost town".
- **Locations.** Each distinct place gets an empty plate, and each time of day there gets a lighting variant.
  - The plate is also the colour-grade anchor.
- **Props and products** need a sheet when they are:
  - handled;
  - seen in close-up;
  - carrying text or a logo;
  - recurring across clips (a car, a weapon, a product);
  - swapped into real footage.

  Anything else is described in the location plate. Objects without a sheet or an explicit action beat tend not to appear.
- **Voices.** Every speaking character, and any narrator. Where the summary says someone speaks but gives no words, write draft lines and mark them **Draft**.
- **The camera look.** One for the whole film.

### 3. Plan the clips

- **One clip = one continuous place and time where possible.** A long multi-shot generation (up to 30 s on Seedance 2.5 or MAGI-2) keeps positions, eyelines and voices consistent across its cuts. Chained short clips drift.
- **Respect the model's maximum length:** Kling 3.0 15 s, Veo 8 s, Sora 2 up to 15 s.
- **Shot density:** roughly one shot every 1.5–3 s; slower for cinematic pieces.
- **Dialogue fit:**
  - Natural speech is about 2.5 words a second. With room for reactions, plan for **about 2 words per second of clip at most**. This is a rule of thumb from speaking rates, not a model limit.
  - Rourke's warning sign: if the voices sound sped up, the clip has too much dialogue. Split it, and say so in the plan.
- **The opening.** The first 3–4 seconds have to stop the scroll.

### 4. Write the pack

Write it to a markdown file (`production-pack.md`, or the name the person asks for) if you can write files. Otherwise put it in the reply.

Keep the chat reply to a few lines: what the film becomes (clips and lengths), the main things to make, anything marked Draft, and the open questions. Don't repeat the pack.

Fit the pack to the idea. A product shot with no people needs no character or voice section; write "None needed" rather than padding.

## Output template

The pack is a checklist: everything to have ready before the first video generation, filled in for this idea. Each asset gets a box, with its prompt directly under the box. The eight headings match `references/checklist.md`, so the person can tick through the same structure every time.

```markdown
# Ready-to-generate checklist: <title>
<one line: what happens> · <length, aspect ratio, look, model> · built on: <existing project material, if any>

**Assumptions:** <at most five bullets>

Tick every box before the first video generation. "(exists)" marks what the project already has.

## 1. Story
- [ ] Opening that stops the scroll: <the first 3–4 seconds>
- [ ] Shots written as direction (see Shots below); dialogue fits: <clip: words / budget, …>

## 2. Look
- [ ] Camera look: <camera, lens, focal length, depth of field, texture, grade>
      Header for every prompt: "<the line to paste>"
- [ ] Grade reference: <the kind of real frame to find; describe it in words>

## 3. Characters
- [ ] **<Name>** sheet (<role>; voice: <accent and origin>)
  > <sheet prompt>
- [ ] Background life: <one line per location>

## 4. Locations
- [ ] **<Place, time of day>** empty plate (<clips that use it>)
  > <plate prompt>
- [ ] Angles from that plate: <short list>

## 5. Props and products
- [ ] **<Object>** sheet (<why it needs one; naming/IP warning if any>)
  > <sheet prompt>

## 6. Voices
- [ ] **<Name>** voice: <description, ≤500 characters>; pangram sample or exact lines

## 7. Real footage
<only if they will film: the takes to shoot and the AI passes, one layer each; otherwise "None">

## 8. Generation plan
- [ ] Clips:
  | Clip | s | Place | Words / budget | References, in upload order |
  |---|---|---|---|---|
- [ ] Start frames / storyboard stills approved for: <clips>
- [ ] Tests then finals: one cheap test per clip, then about 3 finals each to mine from
- [ ] Budget: <one or two lines: generations × length × price, with the date of the prices>

## Shots
**Clip <n>: <title> (<s> s, <place>)**
- <0–3 s> · <shot size, camera> · <action, with how long it takes> · <line, delivery (Draft if invented)> · <sound>

<one line offering what was left out, e.g. full video prompts>
```

If the person asks for the checklist itself, with no particular film in mind, give them `references/checklist.md` as it is.

## Writing the prompts

**Image model and sizes:**
- GPT Image 2 gives the most natural skin for character sheets. Nano Banana Pro is strong for edits, angles and product text.
- Make sheets at 16:9, which gives room for the views side by side.
- Make location plates, angles and start frames in the film's own aspect ratio, because they become the frames the video starts from.
- Use 2K (some video models refuse 4K uploads), and 3–4 outputs per run.

**Character sheet:** front full body, side profile, back, face close-up, and a height marker, on plain white. Add callouts for the eyes, skin texture, marks and a hex-coded palette. Write the full wardrobe in, then finish with "photoreal, natural skin texture with visible pores, no beauty filter". If the person has a photo, attach it and write "of the person in the reference photo". Don't assume ethnicity or features that weren't given; take them from the photo.

**Location plate:** "An empty <place>, no people." Then the light and time of day, the layout (what is left and right), lived-in details (wear, clutter, signs of life), the camera look line and the aspect ratio. Make each angle by attaching the hero plate and asking for the view: this locks the light and the layout. For another time of day, re-light the hero once, then turn it into a reusable prompt that starts "Adjust the lighting in this image to…".

**Prop or product sheet:** "In the same style as the attached character sheet." Then the views, the material and finish, the exact text and logo, and the hex colours. Text comes out better the bigger the object is in frame. Brand and character names can trip filters, so describe the object by its look or rename it (Rourke's Tamagotchi became a "pixel pal").

**Voice:** each speaking character gets a sample reading "The quick brown fox jumped in the air over each thin dog. Look out, I shout, for he's spoiled you again creating chaos." Upload it as the audio reference and tag it to the character. Write their accent and origin into every prompt.

**Camera look:** one body, lens, focal length, depth of field, texture and grade that suit the idea, for example:
- grounded drama: ARRI Alexa 35, Signature Prime, 35 mm, shallow depth of field, fine grain, soft halation;
- social UGC: modern phone camera, wide lens, deep focus.

For animation, describe the rendering style instead. The same header goes at the top of every video prompt.

**Later video prompts, so the pack lines up with them:**
1. the camera header;
2. the references as @tags in upload order (place, then people, then props), with the speakers correctly assigned;
3. the cast, with accents;
4. timed shots.

For Kling, prompts are short and written by hand, because LLM-written ones cause slow motion and morphing. Check each platform's prompt-length limit (3,000–10,000 characters).

## If real footage is involved

Add a short "What to film" list:
- steady camera, face visible;
- props held up to the lens, with stand-ins for anything to be swapped;
- a location that already resembles the target;
- takes of 29 s or less, because Seedance 2.5 video-to-video runs one second longer than the source, up to 30 s.

Then list the AI changes as separate passes, one layer each (angles, then wardrobe and grade, then background).

## If the person works in Scene Grid

Scene Grid is the app in this repository. Say briefly where each part of the pack goes:
- sheets → Characters & references (as extra views on existing entries, or as new Place, Prop and Sound entries);
- a clip that starts on panel 1's approved still (the default) sends no reference photos, because Sand.ai does not take both. Untick that for any clip whose people, props or places must come from their sheets.
- each place and time → a Sequence, with set, light, wardrobe and sound lines;
- the camera header and "no background music" → "In every scene of the series";
- the shots → each scene's description.

## Before you hand it over

Check the pack against the summary and the project:
- every person, place and object, mentioned or implied, is in the list;
- established wardrobe and rules are kept;
- quoted lines are word for word;
- invented lines are marked Draft;
- no clip has more dialogue than it can hold;
- every reference a clip attaches is something the pack makes or the project already has;
- the length target is met.

A pack that misses one recurring object or one wardrobe change produces the exact inconsistency it exists to prevent.
