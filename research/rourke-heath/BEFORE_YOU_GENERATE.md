# Before you generate any video: the checklist

Everything Rourke's process says to have ready before the first video generation. It is drawn from [AI_FILM_PROCESS.md](AI_FILM_PROCESS.md), and the section numbers below point there. Tick every box and you are ready to generate.

## 1. Story (§1, §3)
- [ ] **The message in one line,** plus the analogy that carries it.
- [ ] **An opening that stops the scroll:** the first 3–4 seconds are already in the action.
- [ ] **The script, written as direction.** Every beat has:
  - the camera position and shot size;
  - who is where, left and right;
  - how many seconds it lasts;
  - the action, with how long it takes ("laughs for half a second");
  - the micro-expressions;
  - each line with its delivery;
  - the sounds, including what things land on;
  - the background life.
- [ ] **The dialogue fits.** About 2 words per second of clip at most. Voices that sound sped up mean there are too many words: split the clip.
- [ ] **Length and aspect ratio decided.**

## 2. Look (§2)
- [ ] **Reference frames on one board:** ShotDeck frames with their camera and lens data, Pinterest or Cosmos.
- [ ] **One camera look for the whole film:** camera body, lens, focal length, depth of field, texture (grain, halation) and colour grade.
- [ ] **That look written as one header line** to paste at the top of every prompt.
- [ ] **The grade described in words,** not someone else's frame pasted in.

## 3. Characters (§4a)
- [ ] **A character sheet for every recurring character.** Front full body, side, back, face close-up and height, with callouts for the eyes, skin and marks, and a palette in hex codes. Made from one photo, at 16:9 and 2K; GPT Image 2 gives the most natural skin.
- [ ] **Wardrobe locked on the sheet,** with a new version of the sheet for each outfit change.
- [ ] **Each character's accent and origin written down,** in the exact words you'll repeat in every prompt.
- [ ] **One line of background life per location,** so scenes don't feel empty.

## 4. Locations (§4b)
- [ ] **An empty plate for every location:** no people, lived-in, and graded the way the film should look. It is the colour-grade anchor.
- [ ] **Every angle the shots need,** made with the hero plate attached so the light and layout hold.
- [ ] **A lighting variant for each time of day,** made with one reusable lighting prompt applied to every angle.
- [ ] **Small fixes done in Photoshop,** not by regenerating.

## 5. Props and products (§4c)
- [ ] **A sheet for every object that is:**
  - handled;
  - seen close;
  - carrying text or a logo;
  - recurring across clips;
  - swapped into footage.

  Each sheet is in the same style as the character sheets, from several angles.
- [ ] **Exact text, hex colours and the material** written on each sheet.
- [ ] **Brand and character names removed or renamed,** because they get blocked.

## 6. Voices (§4d)
- [ ] **A voice for every speaking character.** Use a pangram sample ("a character sheet for a voice"), or exact lines when the timing must be exact.
- [ ] **A voice description** of 500 characters or less, if you're designing the voice.
- [ ] **The room matched in the audio** (phone, distance, space) when using exact lines.

## 7. Real footage, if you're filming any (Hybrid workflows)
- [ ] **Takes filmed for AI:**
  - a steady camera and the face visible;
  - props held up to the lens, with stand-ins for anything to be swapped;
  - a location close to the target;
  - takes of 29 s or less.
- [ ] **The AI changes planned as separate passes,** one layer each: angles, then wardrobe and grade, then background.

## 8. Generation plan (§5–§7)
- [ ] **Clips planned.** One place and time per clip, within the model's maximum length: 30 s on Seedance 2.5 or MAGI-2, 15 s on Kling 3.0, 8 s on Veo.
- [ ] **Start frames ready:** 2K, the film's aspect ratio, and showing the moment just before the action.
- [ ] **References for each clip listed in upload order** (place, then people, then props), and tagged at the top of the prompt with each speaker in the right slot.
- [ ] **A prompt for each clip.** In order:
  1. the camera header;
  2. the references;
  3. the cast with their accents;
  4. the timed shots.

  Add "no music" if music goes in later, and stay under the platform's character limit.
- [ ] **Storyboard stills approved,** so faces, wardrobe and sets are signed off before any video.
- [ ] **The test plan.** Cheap first (480p or MAGI-2), watched muted with timed notes. Then about 3 finals per clip to mine the best moments from.
- [ ] **Budget and time set aside** for those tests and finals.
