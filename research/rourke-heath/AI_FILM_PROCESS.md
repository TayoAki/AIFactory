# How Rourke makes AI films: the process, extracted from 34 videos

This is the working method of Rourke ([@RourkeHeath](https://www.youtube.com/@RourkeHeath), "Learn to make cinematic films, ads and content with the latest AI tools"), pulled out of the transcripts of 34 of the channel's 41 long videos on 17 December 2026.

How to read it:
- Numbers in brackets, like [10], point to the [source list](#sources) at the end. Sources are numbered newest first, so a low number is the creator's current practice and a high number is older.
- Quotes come from YouTube's auto-captions, with tool names corrected ("Sea Dance" is Seedance, "Maggie 2" is MAGI-2).
- Prices, limits and model rankings are what was said in each video. They change month to month.
- Several videos are sponsored (Higgsfield, Artlist, Kling, Arcads, Magnific). Where a platform is recommended, that may be why.
- The detailed per-video notes, with every prompt that was read out, are in [notes/](notes/).

---

## The process on one page

1. **Start from a message and an image, not a tool.** Decide what the film is saying, find an analogy the audience already knows, and design an opening frame that stops the scroll [10][11][15][31].
2. **Collect references for the look.** Use real film frames from ShotDeck with their camera, lens and colour data, plus Pinterest or Cosmos. Keep them on one board [10][5][18].
3. **Write the script like a director on set.** For every beat: camera position, where people are, how many seconds, what you hear, the action, the micro-expressions, each line with its tone, each character's accent [10][11].
4. **Build and lock the ingredients before any video:**
   - a character sheet for every character;
   - an empty location plate that sets the colour grade;
   - a sheet for every prop or product;
   - a voice sample;
   - one camera look for the whole film [10][11][4][6].
5. **Plan the shots.** Make a storyboard or a hero shot, derive the other angles from it, and get stills approved before animating [18][23][3][31].
6. **Have an LLM turn script and ingredients into the video prompt** (Claude for Seedance). Use this format: global look, then cast with reference tags in upload order, then timecoded shots. Kling is the exception: write those prompts by hand [10][11][15].
7. **Generate long multi-shot clips.** Test cheap first, review with timecoded notes, revise the prompt, and run the final prompt about three times [10][11][2].
8. **Mine.** Split every take at its internal cuts, keep the best moments from each, and cut out dead air [10][13][31].
9. **Finish.** Add sound effects on camera moves, music cues at story beats, one identical light grade and grain on every clip, and captions [10][15].

The rest of this document fills in each step.

---

## 1. Idea, message and hook

- **Start with the message, then find a relatable analogy.** In [10], having someone else play your Tamagotchi for you kills the fun, which stands for AI agents doing creative work. In [11], a sun-cream ad: "what could be funny about this?"
- **Ideas beat execution.**
  - PJ Ace: "Processes, everyone knows most of them. Prompts don't really… taste is the one thing" [31].
  - The Netflix interview: "The tools are commoditized and creativity is the ultimate moat" [28].
- **The first frame is a thumbnail.** It should be in the action, spark curiosity, and place its subject deliberately [15].
  - Rourke spends "the first eight hours" of a 13-hour social video on "the first 5 seconds" [31].
  - PJ Ace: "This brand is dead or alive based on the first… 4 seconds… the opening shot has to be viral" [31].
- **Hook within 3–4 seconds.** Get into the action early, with something to see and hear at once [10]. Sora "timeline prompting" puts the hook at 0–3 s [27].
- **Short and tight.** "A 30-second ad that's tight that everyone watches through" beats a 45–60 s one people leave halfway through [31].
- **Ideation with an LLM is iterative.** PJ Ace lists wild locations and situations ("GTA-inspired Florida man style"), writes several versions of each spoken line, then pairs lines with characters and locations in a simple script doc [31].
- **Ideas come from consuming a lot:** ShotDeck, music, films, Reels [10]. Treat ShotDeck like a social feed and keep the frames that stop you [10].

## 2. References and the look

**Where references come from**
- **ShotDeck** is the main library. Each frame comes with hex colour codes, camera body, lens, film stock and lighting. Screenshot the frame *and* its metadata panel, so the LLM can carry the camera and lens into every prompt [10][5][8].
- **Pinterest and Cosmos** for characters, places and graded frames [11][18][19]. Midjourney-made environment pages on Instagram are another source [10].
- **Keep everything on one board.** Rourke uses Milanote, with nested boards, tables, comments, colour status and playable music and video links [18][5].

**Translate a look into words; don't paste in someone else's frame.** Ask Claude to "describe the cinematic look and color grade of this image so I can use it as an image prompt", including camera body and lens, then generate your own frame from that description [8][7]. The stated reason is copyright: "use that image as inspiration" [7].

**Lock one camera for the whole film.** This is the continuity rule that comes up most often.
- In Seedance prompts, Claude opens every prompt with the same global-look header: camera body, lens, focal length, depth of field, "halation of the lighting", "fine organic grain" [11]. For example, ARRI Alexa 35 with a Signature Prime at 35 mm [10].
- In Artlist Studio, the same image preset goes on every still: ARRI Alexa with an ARRI Signature Prime [15].
- In Rourke's words: "You have to lock in the camera style throughout the project", and "so many people miss" it [5]. Netflix-style continuity comes from every shot using the same gear [10].

**Other levers on the look**
- **Hex codes** for brand colours and for character colours such as fur and clothing: "the real secret is to use hex code" [33][13].
- **Film stock names** (e.g. Kodak Portra 400) pull the image toward that stock's look [19].
- **Avoid flat grades.** Pick a strongly graded reference, not "overcast, boring, plain" [11].

## 3. The script, written as direction

A 30-second script is "about a page and a half" [11]. Every beat states [10][11]:

| Field | Example from Rourke's scripts |
|---|---|
| Camera position and shot size | "a wide shot of me and my friend sitting on a bench… from an aerial down looking" |
| Where everyone is | left and right of the bench, stated explicitly; otherwise characters swap sides [10] |
| Duration | "the camera holds on this scene for 2 seconds" |
| Ambience | "park ambience and subtle bird sounds"; "beach ambience, some seagulls… the beach bar behind us" |
| Surfaces things hit | "throw it at the grass", or the model picks the wrong sound |
| Action, with time bounds | "laughs obnoxiously… for half a second", or a laugh may run 2 s |
| Micro-expressions | eyebrows, forehead lines, head tilt, lip bite, dropped shoulders |
| Each line with its delivery | "in a frustrated tone… What's the effing point" |
| Accent and origin | "my friend is Australian", repeated in every prompt for voice consistency |
| Background life | "people moving in the beach bar behind us", "otherwise Seedance won't do it" and it feels like "a ghost town" |

**Rules for writing the script**
- **Acting is the skill.** "English writing is actually so so important" [10].
  - Use descriptive verbs: "plead", "obnoxiously" [11].
  - Build performances up in physical detail. A gulp, the Adam's apple moving, a loud swallow, closed eyes and a sigh took a bland shot to a usable one [15].
- **Keep dialogue within what fits the clip.**
  - About a minute of dialogue in one 30 s Seedance generation came out garbled.
  - "If you see your character speed of the audio picking up too quickly, it's because it's trying to get too much dialogue in in a very short space" [10].
  - The fix was two 30 s prompts, and later a third generation.
- **Shot density.** The Blender project used 22 shots for 35 s of CG, about one shot every 1.6 s. A 30 s piece needs a chain of action beats, and "no wide shots with nothing happening" [3].
- **Get the story read back before building.** "Before you build anything, tell me the story back in one sentence. Send me a timestamped structure of the film and list everything you need from me" [3].

## 4. The ingredients: design and lock them before any video

"Lock everything before generating… That way we know that everything is going to look the same" [10]. "The higher the quality of our ingredients, the higher quality our output" [4].

### 4a. Characters

**The character sheet is the main tool for consistency** [4][6][7][8][11]. "It's the exact thing that locks in the consistency across all of your AI generations" [4].
- **Model:** GPT Image 2 in the recent videos. "It is the most photorealistic model for designing character sheets"; Nano Banana Pro "gives you that plasticky skin texture look" [10][11][7].
  - Older videos used Nano Banana Pro or Nano Banana 2 [18][13].
- **Settings:** 16:9, 2K, 3 outputs. In ElevenLabs, Rourke picks the "Sunburst" variant of GPT Image 2 [4].
- **Inputs:** one reference photo of the face, or a screenshot from footage or an inspiration image, plus Rourke's template sheet as a layout reference [10][4][8].
  - To make a new character from an inspiration image, Claude writes the sheet prompt: "take the structure of my character sheet, but… create me a brand new character sheet with this reference" [4].
- **Layout:** front, side, back, front close-up, top-down view and height, plus callouts for tattoos, skin texture, eye colour, palette and wardrobe [11].
  - Full body matters for the outfit and for "context of our height" [18].
  - For 3D work, state the real-world size [3].
- **Wardrobe is written in before the sheet is locked.**
  - Change looks by editing the sheet: "add a summery graphic t-shirt onto this character" [10].
  - In client work: fix the outfit on the full-body shot, then carry it to the other views with a clothing-replacement edit [18].
- **Turnaround for client work (Milanote method).** In Nano Banana Pro, one prompt per view, collaged into one sheet in Photoshop [18]:
  - side profile, back of head, close-up of eyes, full body, hands with rings, emotions;
  - keep the full body large down one side, and remove near-duplicates.
- **Casting.** Make several candidates per role in a table (description = the prompt, age, key features). Choose by emotional read and story potential [18].
- **Another way to get angles:** in Kling 2.5, have the full-body character "spin on a full 360" over 10 s, then screenshot side and back views [25].

**Likeness of a real person** [29][34][22]
- What you put in decides what you get out. Use crisp close-ups, half shots and some distance shots, so the model learns height and build.
- Too many side profiles and you only get side-profile likeness.
- **Clothing in the reference photos leaks into every output.** Wear the target wardrobe, or override it in the prompt [29][34].
- Give several angles (front, side, three-quarter). With only a front photo, "that is not my nose" [22].
- Midjourney Omni Reference works best at a weight of **100–150**, not 1,000, together with a written description of the person [34][30].
- A unique wardrobe item helps identity hold across images and videos. Rourke's is a beige Vans hat with a sage-green brim [33][34].

### 4b. Locations

- **The location image is the colour-grade anchor for the whole project.** It is "one of the most important parts… because it locks in the color grade throughout the rest of your project" [11]. Getting it right "probably takes the longest" of anything [10].
- **Generate the plate with no people in it** [11][18]: "all of the prompts should have no people in the images, just the locations" [18].
- **Route 1: recreate a reference.** Put the screenshot in Midjourney as both style reference and image prompt, with personalisation on and weirdness and variety raised. Use Edit to remove people and add foreground [10].
- **Route 2: run the same prompt on several models** (Nano Banana Pro, Seedream, GPT Image 2) and keep the best [11][25].
- **Add life and imperfection on purpose.** Add props, lights and seating for "a community vibe" [11], and stains or peeling wallpaper: "things just seem dirty, imperfect" [18].
- **Pick sets that give the character things to interact with and that tell a story** [18].
- **Fix details in Photoshop, not by regenerating.** "Each time you regenerate the image it's just going to reduce that quality" [11].
- **Make every angle from one hero shot** [18]:
  1. Ask ChatGPT for seven angle prompts: close-ups, top-down, through the window, low angle.
  2. Run each one in Nano Banana Pro **with the hero image attached**, which "lock[s] in the lighting and the location consistently across every shot".
- **Change time of day with a master lighting prompt** [18]:
  1. Re-light the hero shot, e.g. "change the lighting in this scene to be early sunrise at 6 a.m.", run about 6 times.
  2. Have the LLM extract a reusable prompt that "should start with 'adjust the lighting in this image to'".
  3. Apply it unchanged to every angle.
  4. Check what the extracted prompt actually says: ChatGPT misread 6 a.m. light as late afternoon.

### 4c. Props and products

- **Give every prop that must appear or be swapped its own multi-angle sheet, in the same style as the character sheet** [6][7][8].
  - Objects without a sheet, or without an explicit action beat, tend not to show up. The grenade took 7 attempts [6].
  - Prompt: "create me a prop sheet in the same style as this character sheet that has all the angles showing of this grenade" [6].
- **Gather every angle of a real product:** front, side, back, top-down and label close-ups. "One screenshot isn't enough" [7].
  - Add material notes to the sheet, e.g. "made of obsidian, shiny… the light to kind of refract off the bottle" [14].
- **The bigger the product in frame, the more accurate it comes out.** "The larger it is on the canvas, the more pixels it has" [32].
  - Small label text gets misspelled ("favor reducer"). Generate a closer shot [23].
- **Copyrighted names get blocked.** Remove the text in Photoshop and stop mentioning the name: the Tamagotchi became a "pixel pal" and got through [10]. "Dior" in a prompt was refused; describing the bottle worked [34].

### 4d. Voices

| Method | How | When |
|---|---|---|
| Phonetic pangram sample | Read or generate "The quick brown fox jumped in the air over each thin dog. Look out, I shout, for he's spoiled you again creating chaos." Upload it as the audio reference (or as a black MP4 video reference) and tag it: "use @video1 as reference of man A" [10][4] | His recommended default: "a character sheet but for a voice" [4]. The lines themselves go in the prompt |
| Exact line from text-to-speech | ElevenLabs v4 with [excited] / [shouting] tags. Match the room with Audio Effects (phone, tunnel, distance), then upload the MP3 as the audio reference [4] | When you need exact words and timing |
| Voice design | Claude turns the character sheet and traits (accent, age, pace, loudness, confidence, background) into an ElevenLabs Voice Design prompt of 500 characters or less, which gives 3 candidates [4] | Fictional characters |
| Clone | Instant from about 10 s of audio; professional from up to 30 min, including whispers and shouts [4] | Your own voice |
| Accent and origin in every prompt | "Australian", "SoCal accent… slightly deeper than usual", repeated word for word in every prompt [10][19] | Always |
| Voice changer in post | MP4 → MP3 → ElevenLabs Voice Changer → lay it over the clip, falling back to the original audio where words or laughs glitch [33][34] | Veo-era clips. It keeps the original accent, so prompt the accent you want in the video [34] |

- When the audio reference changes, **give the new file to Claude** so the prompt's pauses and timing match it. A lost pause between two sentences was fixed this way [4].
- Kling chooses a voice from how a character looks and keeps it across generations. To hide small drift, cut to the other speaker between lines [15].

### 4e. Image resolution

- **Make stills at 2K.** "Sometimes the video models do not even like allow you to upload 4K", and 2K "is pretty much the industry standard" [15][18][23].
- Go to 4K only when the video will be 4K [13][4].
- Low-resolution inputs (about 1 MP) "only give you poor outputs" [25].

## 5. Shot planning, storyboards and start frames

- **Get stills approved before video.** PJ Ace moved client work from text-to-video, where "you have to regenerate the commercial like six times", to image-to-video with storyboard pre-approval [31]. Henry Daubrez made his Google I/O film image-to-video "for like everything 100%", fixing every consistency issue in Photoshop first [21].
- **Storyboard grids** [23]:
  1. In Nano Banana Pro, make a 6-shot sketch board in 16:9.
  2. Restyle it, then ask for an 8-shot list for one scene.
  3. Draw a rectangle round a chosen panel in Higgsfield Draw: "generate this frame in full 16x9 aspect ratio crisp high quality".
- **Gate every stage with a cheap proof (Blender method)** [3]: a one-sentence story, then a numbered low-quality test sheet, then a low-res animatic (judge timing only, not picture), then one measured full-quality frame ("do not guess"), then the full render.
- **Start frames** [22][32][15]:
  - **Start just before the action, never in the middle of it.** A mid-action frame leaves the model guessing the speed: "it's like information overload."
  - Leave room in the frame for the action, e.g. a wider shot to pull a bar out of a pocket [32].
  - Anything a multi-shot Kling clip should cut to must already be visible in the start frame [15].
  - Regenerate a frame with flaws (a hat clipping through a helmet) before animating it [22].
- **Eyelines and eye-trace.** Eyelines point at the other character across cuts. Keep the focal point in the same screen area from shot to shot so "the viewer isn't having to work hard" [15].
- **Coverage from footage you already have.** Export a frame from a generated clip and use it as a reference for new angles of the same scene [15]. Or edit the hero still ("close-up of his face", "side profile") [34].

## 6. Writing the video prompt

### Who writes it

| Model | Who writes the prompt |
|---|---|
| Seedance 2.0 / 2.5 | Claude, with Rourke's "video prompt builder" skill [10][16]. Plain Claude "is perfectly capable" [4] |
| Kling 3.0 | **By hand, in the later video:** "If you try to use a large language model to help you write your prompts for Kling, it will mess up nearly 90% of your generations… be concise, use real language… straight to the point". The warning sign is slow motion or morphing [15]. An earlier video used a Gemini custom gem for timecoded Kling prompts [17] |
| Veo 3 / 3.1 | ChatGPT from a fixed template, **one prompt at a time**: "it will condense the crap out of this if it gives you 10 prompts at a time" [31] |
| Sora 2, Hailuo | A custom GPT [27][22]. Kling O1: build a custom GPT from the model's user guide [20] |

How to brief the LLM:
- **Dictate long briefs** (Wispr Flow), name the target model, and attach the start frame or references so the prompt matches them [33][34][10].
- **Iterate by pasting the prompt back into the same chat with the change**, not by hand-editing: "make him an old man", "make it a bit closer" [31][6][10].
- Keep one chat per project so it has the whole context [3][6].

### Seedance prompt structure (the current main format) [11][10][5]

```
GLOBAL LOOK   same camera body, lens, focal length, depth of field, halation, fine organic grain
              (identical at the top of every prompt in the project)
REFERENCES    @image1 = Rogue (character sheet) · @image2 = Mike · @image3 = supermarket · @video1 = voice of man A
              ("order all the ats for each prompt at the top", in the same order you upload them;
               the speaking character must be in the right slot [5])
CAST          one line each: "Rogue, mid-30s, shoulder-length hair", accent and origin
SHOTS         0–2 s  shot size · camera position and move · action · dialogue + delivery · timed acting nuance
              2–5 s  …  e.g. "obnoxious half laugh for a second, then flat and certain"
              (sound: ambience, SFX, "no music" if you will add music in the edit)
```

- Verbatim request: "Now create a seedance 2.5 prompt with this… You have 10,000 characters to get as descriptive as you can with the acting performances and nuances" [10]. It came back at 9,963 characters.
- **Prompt length limits differ by platform.** 10,000 on Artcraft [10]; 5,000 on Dreamina [11]; for Seedance 2.0, 4,000, with Higgsfield "safe under 3,000" [16].
  - Fix an over-long prompt with a second pass: "Make this under 4,000 characters" [16].
  - For HappyWan, translating the prompt into Mandarin fits more description into the limit [1].
- Rourke's skill splits shots into **2-second chunks** by default. Ask for "seamless" or "no cut" when you want one continuous shot [16].
- Paste only the shot list, not the skill's effects inventory [16].

### Templates for other models

- **Veo 3 (PJ Ace)** [31]: `cinematic, handheld, medium shot → person → what they're doing → second person and their action → and he says "line" → (time of day, lighting, environment)`.
  - "Cinematic" blurs the background; "handheld" "helps offset the AI mystique"; medium shots keep faces sharp.
  - Put screams in CAPS. "Not the stupid JSON prompt… super overrated."
- **Veo 3.1 field template (UGC)** [19]: shot description, primary subject, action/interaction, dialogue, secondary elements, environment, technical specs, atmosphere, audio context.
- **Sora 2 timeline prompting** [27]:
  - 0–3 s HOOK, 3–6 s CONTEXT, then the payoff and resolution.
  - Each segment has CAM, SFX, Emotion and VO lines.
  - Paste only the timeline block.
- **Kling 3.0 multi-shot** [15][17]: `[action from start frame]. Camera cuts to [shot size] of [character] who says "[line]". Cut to [character], [shot size], saying "[line]".` Or use the shot builder, one paragraph per shot, each with its own seconds.
- **Image prompt formula (Weavy)** [24]: subject, composition, cinematography, lens effects, visual details, style, text elements, camera settings. Add "only provide the prompt, no additional context" when the output feeds a machine.

### Phrases that work

- **Name camera moves exactly:** lateral pass, crash push, dolly in, crane up/down, rack focus, "speed ramp from 40% to 100%", reverse push, over-the-shoulder with shallow depth of field [17].
  - Use sub-second timing for fast moves: "between 0.5 to 0.8" [17].
  - Vague requests fail. "Change the camera angle" did nothing; "3/4" or "side profile" worked [20].
- **Stability and negative constraints:** "no shake. Stable face. Braids intact. Outfit artifact free" [17]; "keep his face, hat, pose, and body proportions exactly the same… maintain all motion from the original video" [20].
- **Ordered action beats** when an action gets skipped: "the subject clicks the detonator with his thumb", "the moment he ducks down, the explosion detonates behind him" [6].
- **Describe what the camera sees, not a camera.** "The camera is suspended above him" put a camera in the shot [29].
- **Sound in the prompt:** "SFX: a massive power up sound effect…", "heartbeat, thump, accelerating faintly", "She whispers, voice low and steely" [17].
- **Blood that gets past the filters:** "thick, bright red paint, a stylized practical prop, paintball, no wounds, no injuries, no gore" [6].
- **Shots inside one generation stay consistent.** PJ Ace's Veo trick: "[cut to] a close-up shot of him responding" gives "same exact farmer, same exact coloration, same framing" [31].

## 7. Generating, reviewing and iterating

- **One long multi-shot generation beats a chain of short clips.** In one 30 s Seedance generation, "the characters stay in the same spot. The acting performance between the cut is the exact same". In separate ~6 s clips, "the positioning of your characters moves ever so slightly" [10].
- **Upload every reference and tag each one to its name in the prompt.** References are character sheets, location, props, voice, and in video-to-video the source clip [11][6].
- **Test cheap, render expensive.**
  - Test at 480p or 720p and finish at 1080p or 4K [4][6][5].
  - Or iterate on MAGI-2 ($0.08 a second, batched), then re-render the final on Seedance: "Once you've got the prompt, the references, and everything that you're happy with" [2].
  - At 4K, keep clips to 10 s or less because of cost [5].
- **The loop** [10][11]:
  1. Run one test generation.
  2. Watch it **muted** while dictating timecoded notes, e.g. "at 2 seconds… bite my lip earlier… at 5 seconds… a wide shot… at 7 seconds… chuckling straight away".
  3. Paste the notes into the same Claude chat and regenerate. Repeat until the acting works.
  4. Then "we're going to use this three times. We're going to take the best parts of each."
- **Scope your notes.** Give a timecode, the problem and the fix, and add "don't change anything else" or the model remakes parts you liked [3].
- **Rerolls are part of the plan:**
  - 3–4 per sequence; the right angle came on attempt 3 [8].
  - 7+ for the zombie scene [6].
  - Always 2 or more outputs [13].
  - "If you're really really talented, you might get super lucky on your first go, but that's a bit of gambling" [11].
- **Know when to stop.** A shot that keeps getting worse ("it moves forwards" made it flip) gets dropped [22].
- **Video-to-video rules (Seedance 2.5)** [8][6]:
  - Set the duration to the **source length plus 1 second**, or motion gets "squished".
  - The maximum is 30 s, so keep source takes to 29 s or less.
  - Lock the aspect ratio.
- **Content blocks** are routine: swearing ("Damn"), a phone at the wheel, minors, gore, brand names, game IP [25][32][27].
  - Fixes: remove the word, change the action, age the character up, use the paint wording, or describe the product generically. An LLM rewrite of a blocked prompt can lose the look [27].
  - The automated pipeline keeps a failure log of what tripped each block [14].

## 8. Mining and the edit

"Please do not just use [the 5–10 s generations] as your actual output. You have to mine the actual useful data" [31].

- **Split takes at their internal cuts** with Premiere's Scene Edit Detection, then splice the best parts of several takes "like one seamless generation". This is also how Rourke removes morphing [13][10][5].
  - A single shot can come from an entirely different generation if its lighting and eyes are best [10].
- **Trim the start of image-to-video clips.** Cut the first ~2 s, where the model settles [32]. Cut artifacts at the start, e.g. broken eyes [19].
- **Cut dead air and pauses.** Start each cut on the line [31][11]. "Knowing how to cut out as much fluff as possible" is what separates amateurs from advanced filmmakers [31].
- **Repair tricks** [15][30]:
  - Mask one region from a second take.
  - Take a line's audio from another take, placed where the lips aren't visible.
  - J-cut so the sound arrives before a bad opening frame or weak lip sync.
  - Reverse a clip (the engine turning off becomes ignition).
  - Cut to the other speaker to hide voice drift.
- **Pacing.** In a 2 s shot, cut at 1 s to a tighter shot of the same subject [15]. For lip-synced dialogue, about 12 s per angle before cutting [30].
- **Splicing AI into real footage** [12]:
  - Export the last frame of clip A and the first frame of clip B, then generate the bridge with Kling 3.0 first and last frame ("most seamless").
  - "Scale to frame size", match the colour at the cut with Lumetri, and optionally crossfade.
- **Slow motion.** Hailuo often renders at 0.6–0.75× speed. Speed it up in post, but only works when the background isn't moving separately [22].

## 9. Sound, music, grade and delivery

- **Strip music from the generations** ("no music and just raw sound effects") and add one music track in the edit, because "when you have music in the background of these videos and you try to stitch them together, there's nothing you can do about it" [27][14].
- **When to add music:**
  - Narrative pieces: last. "Nail the acting emotion first, then complement it" [15].
  - Ads cut to a beat: music first, building clips around it, opening on a riser [5].
  - Either way, change cues at story beats: rise → boom → fade → silence → new track. [10] used 3 songs in the first ~15 s.
- **Music prompts come from the timecoded video prompts**, giving tempo, key, instruments and emotion. Claude's output began "slow piano 62 beats per minute C minor" [10].
- **SFX on every camera move** (a riser on a zoom-in), from Artlist [10][15].
- **Grade:**
  - One identical light Lumetri adjustment (saturation, exposure) on every clip, plus optional grain "so it doesn't feel like something… straight out of an AI video model" [10][11].
  - Match generated material to real footage by the numbers: CG shadows measured 46 against 20 for the camera footage, adjusted to 28 [3].
- **Upscale with a precise mode at the native frame rate.** Converting to 60 fps "was a mistake": it smoothed away the handheld feel. Upscalers can also make skin look plastic [30].
- **Captions for sound-off viewers** [10]. On-screen text has to be readable on phones [3].
- **End screens and logos are where automated video fails.** Supply your own transparent PNG: "have this as the end screen exactly like this" [14].

---

## Hybrid workflows: real footage plus AI

When the acting matters, Rourke films it and lets AI change everything else.

- **Restyle a real take.** In Seedance 2.5: "restyle the lighting and the background… do not edit or change anything else… Keep the acting" [3].
- **New camera angles on existing footage** [8]:
  1. List the timecodes and the angle you want at each.
  2. Claude writes "a Seedance 2.5 prompt keeping the same look of this video, but changing the camera angles at the same timestamps".
  3. Generate 3–4 takes and intercut the AI angles with the original.
- **Change one thing per pass, and feed each pass into the next:** angles, then outfit and grade, then background [8]; or outfit, then location, then product [7].
- **Film for it** [6][7]:
  - Keep the camera steady and the face visible.
  - Hold products up to the lens.
  - Use stand-in props and locations that already resemble the target.
  - More people give the model more to interact with.
- **Motion you can't prompt, act yourself.** Kling 2.6 motion control maps your recorded performance onto an AI character. Generate the image first, then film in the same composition [19].
- **Lip sync.** Generate the performance with "his mouth stays closed", extend the clip until it is at least as long as the audio, then lip-sync video-to-video (InfiniteTalk at 720p). Sync is weakest at the start and end, so hide those with J-cuts [30].
- **Blender for layout.** Grey blocking and camera in Blender, the start frame painted photoreal with Nano Banana, then Seedance turns the grey video into footage [3]. MAGI-2 copies blockout motion 1:1, so it suits shots without complex human motion [2].

## Running the production

- **Board and sign-off (client work)** [18]:
  - One table per area (characters, locations, lighting), with the reproducible prompt stored in a cell and one column per variant.
  - Green and red swatches mark sign-off; comments carry feedback.
- **Automating with Claude Code and the Higgsfield CLI** [14].
  - **Why the CLI and not the MCP:** only the CLI can upload local references and download outputs into named folders.
  - **Project folder:**
    - reference folders, with descriptor `.md` files holding each reference's ID, title and text description, and when to use the text instead of the image;
    - a handoff file of rules;
    - a prompt log, a failure log and a reference-ID list;
    - an `outputs/` folder.
  - **Rule: "character sheet + trainer sheet only".** Never use styled editorial images as references, because Seedance "copies them as a literal frame into the video output". Each character is tied to its own product sheet.
  - **Batch runs:** Claude checks the cost first, caps concurrent jobs at 8, retries a backend failure with a new ID and logs it, and recommends batches of 6.
  - **Feedback loop:** a Google Sheet with approved / rejected / pending status and notes, which Claude reads before the next run. Scheduled runs generate and log overnight for a 9 a.m. review.
- **Node systems (Rory Flynn, Weavy)** [24]:
  - "Understand what good output looks like first… then work backwards."
  - Build in layers and isolate characters rather than rerolling.
  - One extraction system prompt (style and hex colours from an image), then a prompt-generation system prompt (12 prompts separated by `*`), then a split node feeding several image models.

---

## Model notes (as stated, newest first)

| Model | Strengths shown | Weaknesses / limits | Numbers quoted |
|---|---|---|---|
| **Seedance 2.5** | Best realism, skin texture, colour preservation in video-to-video, shot-to-shot continuity, acting; up to 50 image refs plus video and audio refs [11][2] | Expensive; content filters (looser on Artcraft's Chinese version) [10] | 30 s max; $40–60 per 30 s at the time [11], ~$25 per 30 s [6]; 720p max on Higgsfield in [11]; 4K available [5] |
| **MAGI-2** (Sand.ai) | Price; audio and video in one model; up to 30 refs; VFX and environment shots; realistic added shadows; followed the prompt better than Seedance in the zombie test [2] | Close-up skin ("Seedance is 10 times better"); "pixel hellation" shimmer on foliage; doesn't keep source colours in video-to-video; weaker continuity between shots; Blender blockouts only without complex human motion [2] | $0.08/s ($2.40 per 30 s); 4–30 s; 1080p; 10–15 min per render on Higgsfield [2] |
| **HappyWan** | 45 s single takes, situation-aware sound, long uncut camera moves, loops [1] | Some continuity errors | ~2–2.5× cheaper than Seedance 2.5; ~30 min per 45 s [1] |
| **Kling 3.0** | Multi-shot cuts from one start frame, dialogue and accents, prompted SFX and music, motion blur, first and last frame [17][15] | LLM-written prompts cause slow motion and morphing [15] | Up to 15 s, as short as 3 s [17] |
| **Kling O1** | Editing footage: relight, background or outfit swap, removal, new angles; keeps the first frame's colour [20] | Lip sync drifts after swaps; vague angle requests do nothing [20] | 10 s 1080p, up to 7 refs, 4 outputs [20] |
| **Veo 3 / 3.1** | Native dialogue and sound; "cut to" inside a clip; Ingredients (3 refs); first and last frame with audio [31][25] | Shifts the colour grade and smooths skin on image-to-video; the 1080p option is an internal upscale that makes skin look plastic; strict moderation [22][25] | 8 s clips; Fast 20 vs Quality 100 credits on Flow ("do not use Google Veo 3 quality") [33] |
| **Sora 2** | Automatic multi-shot editing, voiceover, UI and graphics, art direction [27] | Settings reset on refresh; watermark on sora.com; no human faces in uploads on Higgsfield [27] | 15 s 1080p on $200/month Pro; 100 free generations a day [27] |
| **Hailuo 2.3** | Complex body motion (dance, parkour); keeps the start frame's colour [22] | Defaults to slow motion; weak with sports and balls; no first/last frame on 2.3 [22] | 6 s or 10 s; no 10 s at 1080p [22] |
| **Images** | GPT Image 2 for character sheets (realistic skin) [10]; Nano Banana Pro for edits, angles, re-lighting, product text, up to 6–8 refs [18][23]; Seedream for crisp 4K [25]; Midjourney for locations [10]; Flux Kontext for product swaps on a still [33] | Nano Banana Pro skin is "plasticky" [11]; Kontext output is low-res, so upscale it (Magnific) [34] | Make stills at 2K [15] |
| **Audio and lip sync** | ElevenLabs v4 voice design, TTS, clone, voice changer [4]; InfiniteTalk video-to-video lip sync [30]; HeyGen voice mirroring keeps a human's delivery in another voice [26] | Lip sync ~5.5–6/10 [30] | |

## Cost and time figures

| Item | Figure | Source |
|---|---|---|
| Seedance 2.5, 30 s | $40–60 (at the time); ~$25 elsewhere | [11], [6] |
| One video-to-video scene | $525 in total; other productions over $1,000 | [6] |
| Three client projects in a week | "thousands of dollars" | [11] |
| MAGI-2, 30 s | $2.40 | [2] |
| Full Seedance commercial, one person | 5 hours | [5] |
| Social video | ~13 hours, 8 of them on the first 5 seconds | [31] |
| Seedance render | 4–5 min (4K, 2.0); 5–10 min (2.5 video-to-video) | [13], [8] |
| Kling 3.0 stress test | 40,000 credits (~$500) in 4 days | [17] |
| Blender CG, 35 s | 22 shots, 844 frames, 22 note iterations, ~¼ of a week of Claude Max | [3] |

## Failures and fixes, all in one place

| Problem | Fix | Source |
|---|---|---|
| Garbled or sped-up dialogue | Too many words for the seconds. Split into more generations | [10] |
| Characters swap sides or move between clips | State left and right; use one long multi-shot generation | [10] |
| Likeness drift (nose, eyes) | Better sheet, more angles in the references | [16][22] |
| Wardrobe or props change between clips | A sheet for every prop; wardrobe on the sheet; a more identifiable garment; hex codes | [6][33] |
| Object missing or action skipped | An explicit, ordered action beat; a prop sheet | [6] |
| Wrong camera angle | Name the angle exactly; reroll (attempt 3) | [20][8] |
| Action timing drifts from the source clip | Give the result back to Claude for a re-timed prompt | [8] |
| Slow motion or morphing (Kling) | Hand-written, concise prompt | [15] |
| Lost pause in a line | Give Claude the actual audio file and rewrite | [4] |
| Colour shift where AI meets real footage | Lumetri match, crossfade, numeric grade match | [12][3] |
| Artifacts at the start of a clip | Trim the first ~2 s | [32][19] |
| Forced jump at the end while chasing an end frame | Trim, or regenerate running from the start frame | [19] |
| Text on screens scrambled | Keep readable screens out of AI shots (Blender keeps text accurate) | [3] |
| Hallucinated end screen | Supply the exact PNG | [14] |
| Plastic skin | GPT Image 2 for sheets; avoid Veo's 1080p option; precise upscale | [11][25][30] |
| Content block | Remove the word, rename the IP, paint wording, describe the product generically, age the character up | [10][6][32][34] |
| Detailed reference copied as a literal frame | Only clean sheets as references, never styled shots | [14] |

## Where the sources disagree

- **LLM-written Kling prompts:** used with a Gemini gem in [17], then "do not ever" in the later [15]. The later view is the current one.
- **Music first or last:** first for an ad cut to music [5]; last for narrative, after the acting [15].
- **Character-sheet model:** Nano Banana Pro / 2 in older videos [18][13]; GPT Image 2 in every recent one because of skin [10][11][7].
- **Prompt length:** Seedance 2.0 prompts under 3,000–4,000 characters [16]; Seedance 2.5 prompts up to 10,000 [10]. The limit depends on platform and version.
- **4K or 2K stills:** 4K start frames for 4K Seedance [13]; 2K otherwise [15][18][23].

## What the transcripts don't contain

- The text of Rourke's Claude skills (the "video prompt builder" and the paid Seedance skill), the character-sheet template, the Seedance prompt framework in the automation template, and the Blender prompt doc. These are linked from the descriptions or are paid GenHQ material.
- Prompts and prices shown only on screen: Kling transition prompts [12], 4K per-second prices [5], Genjutsu cost [7], Magnific costs [9].
- Videos cut short on YouTube, with the rest behind GenHQ: Henry Daubrez's "Electric Pink" breakdown [21], PJ Ace's pricing advice [31], the Midjourney tips [29], the HeyGen interview [26], the Netflix interview [28], the Weavy walkthrough [24].
- The 7 long videos not fetched and all 336 Shorts (see the [README](README.md)).

---

## What this suggests for Scene Grid

*These are my suggestions, not things Rourke said.*

Scene Grid already does several things this process depends on:
- a fixed reference order per sequence (the @tags in upload order);
- wardrobe and set, light and sound lines repeated on every clip (the "lock everything" rule);
- merging scenes into clips of up to 30 seconds (one long generation beats chained clips);
- storyboard stills approved before video (PJ Ace's pre-approval; the Blender gates);
- an animatic for timing;
- automatic reviews that list problems with the second they happen (the muted, timecoded review notes).

Gaps worth considering, roughly in order of value:

1. **A project camera look.** One field (body, lens, focal length, depth of field, grain, halation) written at the top of every prompt. It is the continuity lever Rourke says most people miss.
2. **A dialogue-density warning** when a clip's lines likely won't fit its seconds, since sped-up voices are the warning sign. The threshold needs testing on MAGI-2.
3. **Accent and origin per character**, written into every prompt the character appears in. Add a voice-sample reference only if MAGI-2 takes audio references, which the transcripts don't say.
4. **Mining across takes.** Run the approved prompt about three times. Let the takes sheet pick segments from several takes (split at their internal cuts) instead of a single "Use this one".
5. **Review checks for MAGI-2's known weak spots:** close-up skin, shimmer on foliage, colour drift, continuity between shots. Optionally hand the final shot (same prompt and references) to Seedance, as the MAGI-2 workflow in [2] does.
6. **Character, prop and location sheets generated inside the app.** Make a multi-view sheet from one photo using a layout template. Build every angle from one empty hero location shot. Re-light by time of day with one reusable lighting prompt.
7. **Start-frame rule:** panel 1's still should show the moment just before the action, not the middle of it.
8. **Scoped refinements:** "change only X, keep everything else" when a take's notes go back into Refine.
9. **A failure log** of blocked prompts, the words that tripped them, and the rewording that got through (IP renames, the paint wording).

---

## Sources

Newest first. All are on https://www.youtube.com/@RourkeHeath.

| # | Video | Main topic |
|---|---|---|
| 1 | [The AI Video Race Has a New Leader (HappyWan)](https://www.youtube.com/watch?v=hDcMWE0FtTU) | 45 s single generations |
| 2 | [AI Video Is Basically Free Now (MAGI-2 vs Seedance 2.5)](https://www.youtube.com/watch?v=3kuatVUk0tw) | MAGI-2 specs, comparison, cheap-test workflow |
| 3 | [Fable 5.2: Make 3D Animations With Claude and Blender](https://www.youtube.com/watch?v=DU9vZGXkD0Y) | 10 gated stages, notes loop, realism route |
| 4 | [Seedance 2.5 Tutorial: Consistent Voices With Elevenlabs V4](https://www.youtube.com/watch?v=lnr568_7FJw) | Character sheets, voice design, pangram |
| 5 | [Seedance 2.5 Tutorial: Full AI Commercial Workflow (Claude + MCP)](https://www.youtube.com/watch?v=bt1fHL6HJvs) | Board-driven pre-production, @ order |
| 6 | [Seedance 2.5 Tutorial: Full AI Video-to-Video Workflow](https://www.youtube.com/watch?v=H_f4vrjyaxs) | Video-to-video, +1 s rule, costs |
| 7 | [How to Swap Anyone Into Any Video With AI (Higgsfield Genjutsu)](https://www.youtube.com/watch?v=dT55XcSCqxc) | One-layer-per-pass swaps, product sheets |
| 8 | [Seedance 2.5 Tutorial: Infinite Camera Angles (Hybrid Workflow)](https://www.youtube.com/watch?v=4WYeOTUgnYY) | New angles on real footage |
| 9 | [How to Make AI Images That Stay On-Brand (Magnific One)](https://www.youtube.com/watch?v=johhEdV5ifQ) | Brand kits, sheet references |
| 10 | [Seedance 2.5 Tutorial: Cinematic AI Video From Start To Finish](https://www.youtube.com/watch?v=H0Ahmz2xuvs) | **The full process, end to end** |
| 11 | [I Made a Cinematic Film With 50 AI Image References (Seedance 2.5)](https://www.youtube.com/watch?v=MY6f9xnYOwU) | Script-as-direction, prompt structure, run 3 and mine |
| 12 | [How to Add AI to Premiere Pro & After Effects (Higgsfield)](https://www.youtube.com/watch?v=Z5HLzd97EKw) | Splicing AI into real footage |
| 13 | [Seedance 2.0: How to Prompt 4K Cinematic AI Video](https://www.youtube.com/watch?v=W45T919iFxM) | 4K, ingredients, mining |
| 14 | [I Automated My AI Content With Claude Code (Higgsfield CLI)](https://www.youtube.com/watch?v=FQqkDXq1WEQ) | Automated pipeline, logs, feedback sheet |
| 15 | [How To Make Cinematic AI Films With Kling 3.0 (Full Tutorial)](https://www.youtube.com/watch?v=KrEO2Hzv-PY) | Start frames, multi-shot, acting iterations, edit tricks |
| 16 | [Seedance 2.0 Officially Public! Full Prompting Tutorial](https://www.youtube.com/watch?v=tYJQusOS2jI) | The Claude prompt skill, length limits |
| 17 | [Is Kling 3.0 Actually Good? (I Spent $500 Testing For You)](https://www.youtube.com/watch?v=Rme22R7a9O8) | Camera and performance prompting |
| 18 | [How to Create Professional AI Projects for Clients (Step-by-Step)](https://www.youtube.com/watch?v=y0TnC-uZ6k8) | Casting, hero shot angles, master lighting prompt |
| 19 | [How to Make Ultra Realistic AI UGC Videos (Full Tutorial)](https://www.youtube.com/watch?v=QZ5u4Nt3g9w) | Keyframe chaining, Veo 3.1 template, motion control |
| 20 | [How to Use Kling O1 Tutorial](https://www.youtube.com/watch?v=VWPrLusbFG4) | Video editing model |
| 21 | [How to Break Into AI Filmmaking (ft. Google's Henry Daubrez)](https://www.youtube.com/watch?v=gC2_mK78I3I) | Image-to-video for everything, storytelling |
| 22 | [Hailuo AI Video Masterclass (Full Guide 2.3)](https://www.youtube.com/watch?v=BnwcL1mhoPY) | Start before the action |
| 23 | [Master Google Nano Banana Pro (Hidden Features)](https://www.youtube.com/watch?v=eqf_TT1g8ws) | Storyboard grids, product text |
| 24 | [How to Build Scalable Systems with Weavy AI (For Creatives)](https://www.youtube.com/watch?v=c1W48MfoXok) | Node systems |
| 25 | [Master Google VEO 3.1](https://www.youtube.com/watch?v=O8-vsMM8hSI) | Ingredients, 360° spin trick |
| 26 | [How To Make Ultra Realistic AI Avatars & Clones (HeyGen)](https://www.youtube.com/watch?v=mEJt04P9lQw) | Avatars, voice mirroring |
| 27 | [Sora 2: AI Beginner To Advanced Tutorial](https://www.youtube.com/watch?v=8gB0loMV-OQ) | Timeline prompting, stripping music |
| 28 | [Netflix Exec Reveals How AI Can Help Creatives Make Money](https://www.youtube.com/watch?v=mifEFcwBcG8) | Industry view |
| 29 | [How To Make Consistent Characters With AI (LATEST METHODS)](https://www.youtube.com/watch?v=vvNs_wKOPOg) | Likeness of real people |
| 30 | [How To Create Ultra-Realistic AI Lip Sync Videos (InfiniteTalk)](https://www.youtube.com/watch?v=2gwF7ZxUdmU) | Motion first, lip sync second |
| 31 | [PJ Ace Reveals VEO3 Prompt Hacks, $100K+ AI Adverts](https://www.youtube.com/watch?v=twUp-qTLkS8) | Ad process, "cut to", editing |
| 32 | [How To Put Products Into Google Veo 3](https://www.youtube.com/watch?v=hSqznXKbp9Y) | Annotated start frames |
| 33 | [How To Make Viral Google VEO3 Videos](https://www.youtube.com/watch?v=pZvSRHZxfiI) | Hex codes, voice changer |
| 34 | [How To Put Yourself Into Google VEO 3](https://www.youtube.com/watch?v=_5LuBKXSV5k) | Likeness, product swap on stills |
