---
name: ai-film-prep
description: Turns a summary of an AI film, ad, short drama, music video or social clip into the production pack to make BEFORE generating any video. The pack covers character sheets (views, height, wardrobe), an empty location plate per place that sets the colour grade, a sheet for every prop or product that matters, a voice sample per speaking character, one camera look for the whole film, the script written as direction, and a clip plan with dialogue fit, order of work and a rough budget, with a ready-to-paste prompt for every asset. Use it whenever someone describes a film, ad or scene idea and asks what they need, what to make first, which references or assets to prepare, how to get consistent characters across AI clips, or where to start with Seedance, MAGI-2, Kling, Veo, Sora or similar, even if they never say "asset list" or "pre-production".
---

# AI film prep: from an idea to the list of things to make

Video models reinvent anything they aren't shown: a face, a jacket, the room, the light, the voice. Consistency across clips therefore has to be designed before the first generation, as a set of fixed "ingredients" that every clip is given. This skill turns someone's idea into that set, tailored to their story.

It follows the working method of Rourke (@RourkeHeath), drawn from 34 of the creator's tutorials. The full method is in `references/process.md`; read it when you need model limits, prices, prompt formats or fixes for a specific failure.

## What to do

### 1. Read the summary, and fill gaps with stated assumptions

Pull out:
- the message or hook;
- length, platform and aspect ratio;
- photoreal or stylised;
- every character, location and object;
- every spoken line and who says it;
- any real footage the person will film.

Don't interrogate the person. They want the list, so make sensible assumptions and state them at the top, where they can be corrected. Defaults:
- 30 s if no length is given;
- 9:16 for TikTok, Reels or Shorts; 16:9 for film or YouTube;
- photoreal unless a style is named.

Ask a question first only when the answer would change most of the list and no reasonable default exists. For example, a summary that says only "an ad for my brand" with no product or story.

### 2. Find everything that has to stay the same, including what is only implied

Summaries are short, and most of the assets are implied. "A barista slides a cup across the counter and smiles" already needs:
- a barista (character sheet);
- a café counter (location plate);
- the cup (prop sheet if it is branded or seen close);
- café ambience in the sound plan.

Go through the summary sentence by sentence and list every person, place and object. Then decide what each one needs:

- **Characters.** Anyone seen in more than one shot, or seen up close, gets a character sheet.
  - Each wardrobe change is its own version of the sheet.
  - Extras and crowds get a line of "background life" per location, not sheets, unless they recur or speak. Without that line, scenes feel like "a ghost town".
- **Locations.** Each distinct place gets an empty plate, and each time of day there gets a lighting variant.
  - The plate is also the colour-grade anchor, so pick its light deliberately.
- **Props and products** need a sheet when they are:
  - touched or handled;
  - seen in close-up;
  - carrying text or a logo;
  - required to look identical across clips;
  - swapped into real footage.

  Anything else is described inside the location plate. Objects without a sheet or an explicit action beat tend not to appear at all.
- **Voices.** Every speaking character, and any narrator, needs a voice.
- **The camera look.** One for the whole film, every time.

### 3. Plan the clips before listing angles

Which shots and angles you need depends on how the film is cut into generations:
- **One clip = one continuous place and time where possible.** A long multi-shot generation (up to 30 s on Seedance 2.5 or MAGI-2) keeps positions, eyelines and voices consistent across its internal cuts. Chained short clips drift.
- **Respect the model's maximum length:** Kling 3.0 15 s, Veo 8 s, Sora 2 up to 15 s.
- **Shot density:** roughly one shot every 1.5–3 s; slower for cinematic pieces, faster for social ads.
- **Dialogue fit.** Count the words of each clip's lines.
  - Natural speech is about 2.5 words a second. Leave room for reactions and pauses, so plan for **about 2 words per second of clip at most**. That figure is a rule of thumb from ordinary speaking rates, not a model limit.
  - Rourke's warning sign: if the voices sound sped up, there was too much dialogue for the clip. A minute of dialogue did not fit one 30 s Seedance clip.
  - Split any clip that is over budget, and say so in the plan.
- **The opening.** The first 3–4 seconds have to stop the scroll. If the summary opens slowly, suggest an opening image that starts in the action.

### 4. Write the pack

Use the template below. Write it to a markdown file (`production-pack.md`, or the name the person asks for) if you can write files, then summarise it in your reply. Otherwise put the whole pack in the reply.

Fit the pack to the idea: a 10-second product shot with no people needs no character or voice sections. Say "none needed" rather than padding.

## Output template

```markdown
# Production pack: <title>

**The film in one line:** <what happens and what it says>
**Format:** <length> · <aspect ratio> · <photoreal / style> · <model(s) suggested>
**Assumptions I made:** <bullets the person can correct>

## Make these, in this order
<a short checkbox list of every asset in the pack, in production order, so it can be ticked off>

## 1. Camera look, the same for every clip and still
| Camera | Lens | Focal length | Depth of field | Texture | Colour grade |
|---|---|---|---|---|---|
| ... | ... | ... | ... | ... | ... |
**Header to paste at the top of every video prompt:** "<one line built from the row>"
**Grade reference to find:** <the kind of real film frame to look for, e.g. on ShotDeck or Pinterest, and why>

## 2. Characters
### <Name>: <role>
- **Identity:** age, build, height, skin, hair, one unique identifying feature
- **Wardrobe:** <per scene if it changes; each change = a new version of the sheet>
- **Voice:** accent and origin (repeat these words in every prompt)
- **Sheet:** front full body, side, back, front close-up of the face, height marker, callouts (eyes, skin texture, marks, palette with hex codes)
- **Start from:** <a photo of a real person (20+ photos: close, half, full body, in the target wardrobe), or an inspiration image, or text only>
- **Prompt:** <ready to paste>

**Background life:** <per location: who is moving behind the action>

## 3. Locations
### <Place>: <time of day>
- **Empty plate:** no people; <the layout and the lived-in details: wear, clutter, signs of life>
- **Must contain:** <props and furniture the action uses>
- **Angles needed:** <a hero shot + the angles the shot plan uses, each made with the hero plate attached>
- **Other times of day:** <if any: one reusable lighting prompt, applied unchanged to every angle>
- **Prompt:** <ready to paste>

## 4. Props and products
### <Object>
- **Why it needs a sheet:** <handled / close-up / text / brand / swapped>
- **Sheet:** <views>, material and finish, exact text and logo, hex colours
- **Start from:** <real photos of every angle, or text only>
- **Watch out for:** <brand names or IP that filters block; rename or describe by look>
- **Prompt:** <ready to paste>

## 5. Voices
### <Name>
- **Voice description (≤500 characters, for ElevenLabs Voice Design or similar):** <age, accent, origin, pace, loudness, confidence, background>
- **Reference to give the video model:** <pangram sample (default) or exact lines (when timing must be exact)>

## 6. Script, written as direction
### Clip <n> (<seconds> s, <place>)
| Time | Camera | Who is where | Action (with how long it takes) | Expression | Line, delivery | Sound |
|---|---|---|---|---|---|---|
<mark it "Draft" where you invented beats; keep any quoted line word for word>

## 7. Clip plan
| Clip | Seconds | Place | Who | Words spoken / fits? | References to attach, in this order | Model | Notes |
|---|---|---|---|---|---|---|---|

## 8. Sign-off gates
<what to approve before moving on: sheets → plates → stills or storyboard → one cheap test clip → finals>

## 9. Rough budget
<generations per clip (cheap tests + about 3 finals to mine from), × clips, × the model's price; say prices change and give the date of the figures>
```

## How to write each prompt

Prompts go to an image model for sheets and plates; GPT Image 2 has the most natural skin for characters, and Nano Banana Pro is strong for edits, angles and product text. Make sheets at 16:9, which gives room for the views side by side. Make location plates, angles and start frames in the film's own aspect ratio (9:16 for a vertical film), because they become the frames the video starts from. Use 2K: some video models refuse 4K uploads, and 2K is enough. Use 3–4 outputs per run and pick one.

**Character sheet:**
> Create a character sheet of <identity: age, build, ethnicity, hair, unique feature> on a plain white background. Views in one image: front full body, side profile, back, and a front close-up of the face, with a height marker beside the full body (<height>). Callouts for <eye colour>, <skin texture, freckles, scars, tattoos>, <hair detail>, and a colour palette strip with hex codes. Wardrobe: <every item with colour and material>. Photoreal, natural skin texture with visible pores, no beauty filter.

If the person has a photo, attach it and say "of the person in the reference photo". Wardrobe written into the sheet now saves fixing it in every clip later.

**Location plate:**
> An empty <place>, no people. <time of day and light source, e.g. weak 6 a.m. daylight through net curtains>. <layout: what is where, left and right>. <lived-in details: wear, stains, clutter, signs of life>. <the camera look line>. <the film's aspect ratio>.

Then for each angle: attach the hero plate and ask for "<this room> from <angle>: <what is in view>". The hero plate locks the light and layout. For another time of day, re-light the hero plate once. Then turn that result into a reusable prompt that starts "Adjust the lighting in this image to…", and apply it unchanged to every angle.

**Prop or product sheet:**
> Create a prop sheet in the same style as the attached character sheet, on a white background: front, side, back, top, and a close-up of <label / logo / detail>. Material: <e.g. matte black obsidian glass that refracts light>. Exact text: "<text>". Colours: <hex codes>.

The bigger the product is in frame, the more accurately its text comes out. Brand and character names can trip content filters. Describe the object by its look, or rename it, as Rourke renamed a Tamagotchi "pixel pal" to get past one.

**Voice sample (pangram):** have the voice read, or generate it reading, a sentence that covers every English sound:
> "The quick brown fox jumped in the air over each thin dog. Look out, I shout, for he's spoiled you again creating chaos."

Upload it as the audio reference and tag it to the character in the prompt (e.g. "use @audio1 as the voice of <Name>"). Rourke calls it "a character sheet but for a voice".

**Camera look:** choose one body, lens, focal length, depth of field, texture and grade to suit the idea. For example:
- grounded drama: ARRI Alexa 35, Signature Prime, 35 mm, shallow depth of field, fine organic grain, soft halation;
- social UGC: modern phone camera, wide lens, deep focus, light sharpening, slight shadow noise.

For animation, describe the rendering style instead of a camera. The same header goes at the top of every video prompt, so cuts feel like one camera.

## The video prompt, so the pack lines up with it

Each clip's prompt will be built in this order. Name references and characters in the pack so they slot straight in:
1. the camera look header;
2. the references, as @tags in the order they are uploaded (place first, then people, then props), with the speaking characters correctly assigned;
3. the cast, one line each with accent and origin;
4. timed shots ("0–2 s …"), each with shot size, camera, action, expression, line with delivery, and sound.

For Seedance, an LLM can expand the script into a long prompt. Check the platform's character limit: from 3,000 to 10,000 depending on where it runs. For Kling, write short, plain prompts by hand: LLM-written ones cause slow motion and morphing.

## If real footage is involved

When the person will film some or all of it, add a "What to film" section:
- steady camera, face visible;
- props held up to the lens, with stand-ins for anything to be swapped;
- a location that already resembles the target;
- takes of 29 s or less, because video-to-video on Seedance 2.5 runs one second longer than the source, and the maximum is 30 s.

Then list the changes AI will make, one layer per pass (angles, then wardrobe and grade, then background).

## If the person works in Scene Grid

Scene Grid is the app in this repository (`server.js`, `public/shared.js`). Point each part of the pack at the place it goes:
- character, place and prop sheets → Characters & references, one entry per sheet;
- each location and time of day → a Sequence, with the set, the light and the wardrobe per person;
- background life and sound → that Sequence's set and sound lines;
- the camera look and "no background music" → "In every scene of the series";
- the script → each scene's description.

## Before you hand it over

Check the pack against the summary:
- every person, place and object mentioned or implied appears;
- every quoted line is kept word for word;
- no clip carries more dialogue than it can hold;
- every asset has a prompt;
- assumptions are stated.

A pack that misses one recurring object or one wardrobe change produces the exact inconsistency it exists to prevent.
