# Batch C: prompting and model videos (Rourke / @RourkeHeath)

Source: auto-generated captions (no timestamps). Speech-to-text names are normalized: "Sea Dance/SeaArt/Seed ons/C-Dance/Seed 12/Seance" = Seedance; "Maggie 2" = MAGI-2 (Sand.ai); "Cling/Clling" = Kling; "Higsfield/Higfield/Hicksfield" = Higgsfield; "Clod" = Claude; "Shop Deck" = ShotDeck. Quotes below keep the transcript's wording. Prices, times and claims are as Rourke states them; several videos are sponsored by Higgsfield or Kling. My own inferences are marked "(inference)".

---

## 1. Seedance 2.5 Tutorial: Full AI Commercial Workflow (Claude + MCP)
URL: https://www.youtube.com/watch?v=bt1fHL6HJvs

**What it teaches:** The full workflow behind a comedic Christmas supermarket "heist" commercial (a gang steals the last bronze turkey at Aldi from Brenda and Graeme). One person made it from idea to final cut in 5 hours, generated in 4K with Seedance 2.5. The main topic is pre-production: Claude builds a visual board with ShotDeck references, character sheets and music picks, and generates assets through the Higgsfield MCP.

### Tools / models
- **Claude** (desktop app preferred) is the pre-production "art director" and prompt writer. It is connected to the **Higgsfield MCP** so it can generate images and videos and put them on the board.
- **"Neilote"/"Merote"/"Meer notes"** is a visual mood-board site where you upload images, text, links and videos. (inference: this is Milanote.) Claude controls the board through the MCP.
- **ShotDeck** is a visual library of film frames. Clicking a frame gives the **exact hex codes** of its colors, the **camera body** and the **lenses** used. Rourke's example: "Ari Alexa mini LF with the Panavision Pan Speed" (inference: ARRI Alexa Mini LF + Panavision Panaspeed lenses).
- **Seedance 2.5 on Higgsfield** (Video → Seedance 2.5):
  - The Quality menu offers 4K. Generations can run to 30 s, but Rourke made **nothing longer than 10 s** because 4K is "very, very expensive". The per-second prices for 10/20/30 s were shown on screen and are not in the transcript.
  - Rourke says you can test at **480p** first and go up to 4K later.
  - Sponsor claim: Higgsfield is the cheapest place for Seedance 2.5 because it is the largest API distributor and gets volume pricing.
- **Rourke's paid Claude "AI video skill"** ($24) holds prompt structure and cinema knowledge. Rourke says Claude's prompts are still "fantastic" without it.
- **Premiere Pro** for the edit, including Scene Edit Detection.

### Workflow
1. **Story to board.** Paste the link to a board template into Claude (Rourke's template includes Claude instructions for using the board) and describe the story by voice. Rourke's demo request: "I'd like you to go and create me a advert about like sunbeds and I would like it to be this story about how we all come together in a huddle." Rourke calls it a "big fat old prompt" that describes everything he needs.
2. **Claude fills the board automatically:**
   - character sheets for every character;
   - three music references, with the timecodes of the moments to use in each song;
   - ShotDeck frames for art direction, color grade and composition;
   - a scene-by-scene breakdown by timestamp. Each scene block (e.g. "0 to 2 seconds") holds a composition reference, shot info, the spoken dialogue or VO, and "the look of the camera" (camera body + lens).
3. **Generate locations and assets.** Claude uses the Higgsfield MCP to generate unique locations "in the same color grade and style" as the ShotDeck references. You then tweak the board by hand and can add ShotDeck frames you like.
4. **Collect references** for the video model:
   - 4 main characters + 2 elderly characters;
   - "voice design" (what each character should sound like);
   - a prop reference (the turkey);
   - location references (snowy supermarket).
5. **Write the prompt per clip in Claude.**
   - Inputs: a screenshot of that scene's board block (composition ref, shot, VO/dialogue, look and camera feel), the images of the characters in the scene ("my three friends and me"), and the location reference.
   - Request: "write me a prompt for this clip, Seance 2.5. Here are all the references. I'd like them to be stood outside with this sort of color grading and weather that I've uploaded in the snowy supermarket. Let's add just a tiny subtle bit of cold fog when they are talking cuz we want that realism."
6. **Order the references.** Rourke tells Claude to "order all the ats for each prompt at the top", so every prompt starts with the @image mapping. Rourke's mapping: @image1 = female character, @image2 = Mike, then Danny, then "Ru" (inference: Rourke), then the supermarket. He uploads images into Higgsfield in exactly that order.
7. **Generate in Higgsfield** with Seedance 2.5 in 4K, keeping clips of 10 s or less. Some generations contain internal cuts (e.g. three shots in one 10 s clip).
8. **Post:**
   - Download the music first and lay it on the timeline.
   - Build clips around the music track. Rourke opens with a riser "to build anticipation", then goes into the music; "everything is all about timing".
   - Right-click a multi-shot clip → **Scene Edit Detection** → tick both boxes → **Analyze**. Premiere splits the generation at its internal cuts.
   - Order the clips, then color grade, then add sound design and extra elements last.

### Prompt patterns
- One prompt per clip. Inputs per prompt: board screenshot + character images + location image, then a plain-English description of the wanted look ("color grading and weather", "tiny subtle bit of cold fog").
- Every prompt has a header listing the @-tags in upload order. The **speaking character must be referenced in the correct order**: "if a certain character is meant to be talking, then they need to be in the correct order".
- The full prompts and the exported Claude chat are linked in the video description, not in the transcript.

### Rules of thumb
- "You have to **lock in the camera style** throughout the project." Use the same camera body and lens info across every shot for continuity. Rourke says "so many people miss" this.
- Use reference frames for color grade, composition, camera and lens. "Steal like an artist" the elements, not whole shots.
- Keep 4K clips at 10 s or less for cost. Test at low resolution first.
- Edit to the music: music first, clips second.

### Failure modes / fixes
- None shown specifically. Multi-shot generations are split with Scene Edit Detection.

### Takes, cost, time
- 5 hours total, one person.
- 4K Seedance 2.5 cost is the reason for the 10 s cap; the exact figures were on screen.
- Rourke says walking through every prompt would take about 4 hours, so they put them in the description instead.

---

## 2. Seedance 2.0: How to Prompt 4K Cinematic AI Video
URL: https://www.youtube.com/watch?v=W45T919iFxM

**What it teaches:** How to use Seedance 2.0 4K on Higgsfield with start frames and ingredient references. It covers two pipelines, animated and photoreal (character sheet → location → Claude prompt → Seedance), and the "mining" technique of combining the best parts of several generations in Premiere.

### Tools / models
- **Seedance 2.0 4K on Higgsfield** (homepage banner, or Video → "general" → Seedance 2.0).
  - Duration is adjustable; Rourke asks Claude for 15-second prompts (no maximum is stated in this video). 4K is a toggle. The aspect ratio can be matched to the start image.
  - Each 4K generation takes about **4–5 minutes**.
  - 4K is "four times the resolution" of 1080p. In Rourke's side-by-side zoom, 1080p skin is pixelated and 4K holds detail. Rourke says 4K means "no upscaling needed".
- **Nano Banana 2** (Google) for start frames, character sheets and locations, generated **in 4K resolution**. Rourke says it "can handle those higher quality image references".
- **Midjourney**, where Rourke found the animation-style reference image.
- **Claude** with Rourke's custom prompt structure / Seedance 2.0 skill ("embedded in it all of the best cinematic language").
- **Photoshop**, used only to pick the exact hex code of a brand color.
- **Premiere Pro** Scene Edit Detection.

### Workflow A: talking-head start frame (photoreal)
1. Nano Banana 2 + a reference photo of Rourke produces a 4K image: a "Netflix style interview" still.
2. In Seedance 2.0: **Upload media** → Image generations → **"check availability"**. Higgsfield scans for "bad IP" and then loads the image into the prompt bar.
3. Prompt: "no camera movement, this man is talking as though he's being interviewed in a Netflix-style interview uh or documentary".
4. Set the duration, enable 4K, match the aspect ratio to the image, and generate. The result showed "very natural acting performance".

### Workflow B: animated series
1. Upload a style reference image (from Midjourney) to the prompt bar.
2. Nano Banana 2 prompt → a **character sheet** "from multiple angles". "It knows what that character looks like from every angle now."
3. With the sheet "locked in", use it as a reference in Nano Banana to generate the character in different outfits or styles (water-slide outfits). Rourke made two sheets, one male and one female.
4. Upload both sheets and prompt for the **location** (a water park, the top of a slide).
5. Upload all three assets to Claude: "Use these reference images to write me a 15-second video prompt with Seed 12 4K generation that tells the story of these two characters stood at the top of the slide scared about to go down. We have a brief exchange of words between the two people using over-the-shoulder and shallow depth of field filming knowledge." Then add what the characters should say.
6. Paste the prompt into Higgsfield and upload the references as "ingredients" (each needs approval).
7. Tag them in the prompt: "Location is at image one." "the female is at image two, and the male is at image three."
8. Generate **at least two outputs**, then mine them in Premiere (below).

### Workflow C: cinematic realism
1. Use text-to-image to get the idea, prompting for photorealism.
2. Feed the chosen female character image back in and generate **location shots based on that image**: "a kind of character sheet, but for the location".
3. Create the scene's **objects**. Brand color trick: use the Photoshop color picker to get the exact hex code from the Higgsfield logo and put **that hex code in the Nano Banana prompt**, so the object comes out in the exact brand color.
4. Upload the three ingredients to Claude: "write near 15-second C-Dance 2.0 4K generation" plus a description of the scene. The Seedance skill builds the formula.
5. Paste into Seedance, upload and approve the references, and tag each character. Rourke "always recommend[s] that you tag it at the start so it understands the context."
6. Generate twice, plus a third generation (a pirate-ship establishing shot that "came out really, really nicely"). Then mine in Premiere.

### Mining (Rourke's "secret sauce")
- Select both or all outputs in Premiere → right-click → **Scene Edit Detection**. Premiere cuts at every internal shot change.
- Take the best part of each generation and slide them together so it looks "like one seamless generation".
- This is how Rourke removes **morphing and artifacts**: their first generation had visible morphing, and they replaced those parts with sections from another output.
- "A lot of it is all in the manual edit with timing and pacing." Claude is "a co-pilot".

### Rules of thumb
- Generate start frames and references at the same high resolution as the target video (4K).
- Use character sheets (multi-angle) for every character, and make a sheet-like set of angles for locations too.
- Put exact hex codes in prompts for brand-color accuracy.
- Tag references in the prompt (location = image 1, etc.), and tag them at the start of the prompt.
- Always run 2+ generations of the same prompt.

### Takes, cost, time
- 4–5 minutes per 4K generation.
- 2–3 generations per shot, then mining.

---

## 3. Seedance 2.0 Officially Public! Full Prompting Tutorial (Claude + Higgsfield)
URL: https://www.youtube.com/watch?v=tYJQusOS2jI

**What it teaches:** How to install and use Rourke's free Claude skill "video prompt builder" to write Seedance 2.0 prompts. Use cases: a seamless transformation shot, mixing real iPhone footage with AI VFX through a start frame, one-prompt 15 s Meta ads, storytelling with **Omni reference** (character sheets + location), and 3D text inserted into a scene.

### Tools / models
- **Claude + "video prompt builder" skill** (free download in the description). To install: Claude → **Customize** (left side) → **Skills** → **+** → **Create skill** → **Upload a skill** → pick the file. It then shows under "personal skills". While it works, Claude shows "Reading the video prompt builder skill".
- **What the skill contains** (Rourke's description):
  - lighting design and specific color hex codes;
  - color palette and camera behavior;
  - particle and atmospheric effects;
  - character presentation, the "environment arc", and the mood and tone of the shot;
  - a "how to prompt" structure and a list of elements to include;
  - a **frame-by-frame breakdown** example, so Claude knows the level of detail wanted;
  - lots of VFX terminology and timestamps.
- **WhisperFlow** to dictate prompts into Claude.
- **Seedance 2.0 on Higgsfield** (Video section):
  - Upload media → copyright and IP check → "eligible" → click to set it as the **start frame**.
  - Aspect ratio is selectable (e.g. 16:9). Duration goes up to **15 s**.
  - At the time, Higgsfield advertised "unlimited generations" (sponsor).
- **Prompt length limits:**
  - "SeaArt [Seedance] only allows prompts that are 4,000 characters or less", and "some platforms only allow 3,000".
  - Higgsfield allows "around 3,500… or 3,000", so Rourke says "probably safe to try and go for under 3,000".
- **Omni reference** is Seedance's ingredient mode: you upload character sheets, location images, props or text images to the prompt bar instead of a start frame.

### Workflow 1: seamless transformation (text or start frame)
1. In Claude: "Write me a video prompt that will create a seamless transition shot where the green car transforms into a transformer." You can attach the start-frame image in Claude.
2. By default the skill breaks every scene into **2-second chunks** ("shot one… 00 to 2 seconds"). If you want **one seamless shot** with no cuts every 2 s, tell it. Because Rourke said "seamless transition", the prompt ended with: "No cut, no end card. The frame rests on the figure's glowing eyes and the city stretching out behind it."
3. Copy **only from "Shot one" to the bottom**. Do not paste the "master effects inventory" or the "effects density map". "The only part that you need to worry about is just the shot list."
4. To set the length, ask for it ("6 seconds long") and Claude writes the prompt for that duration.
5. If the prompt is over the platform limit, paste it back into Claude with "Make this under 4,000 characters." (or 3,000). Rourke kept this out of the skill because the limit differs by platform.
6. Paste into Seedance with the start frame.

### Workflow 2: real footage + AI (watch → dinosaur UI)
1. Record yourself on an iPhone (pressing a watch, or snapping fingers).
2. Pause at the trigger moment and screenshot that frame.
3. Upload the frame to Seedance 2.0 as the **start frame**. Upload the same frame to Claude.
4. Claude request: "I'd like to create a video prompt that is 6 seconds long where the man touches his watch, and a graphical UI screen pops up that has a bunch of different dinosaurs on it. And then I would like the man to scroll through the UI, and then I would like him to click on one of the dinosaurs, and then it will load in a dinosaur behind him, which lets out a giant roar. And there's this really nice satisfying load-in effect that happens."
5. The output prompt is sequential and timestamped:
   - 0–1 s: "watch tap", a "macro digital zoom scale-in", and "camera scales in slightly towards the watch face as it activates";
   - then the "holographic UI browsing" phase;
   - a "selection confirmation";
   - the dinosaur loading in.
6. Then: "let's make this prompt 3,000 characters or less."
7. Set 16:9 and 6 s, and generate.
8. In the edit, **stitch the real clip (up to the cut frame) to the AI clip** so it plays as one continuous transition.

### Workflow 3: Meta ads
- One prompt gives a 15 s ad with VFX, text effects and edits built in. Rourke's example came from one of the skill's first prompts and was under 15 s.
- Upload the **product as an Omni reference** and describe the effects through the Claude skill. You can "create hundreds of generations a day" to run as different ad variants.

### Workflow 4: storytelling with Omni reference
- Ingredients: a character sheet of Rourke + a location image + a second character's sheet (e.g. a mannequin).
- Why use this over a start frame: the model has "contextual understanding" of every element. Rourke's examples:
  - the mannequin falls apart and the right mannequin head rolls into frame;
  - a **character reveal** (head down rubbing eyes, then the face is shown) still lands on Rourke's face.
- The model does camera cuts by itself with handheld motion, and a seamless transition as Rourke's body rotates. "We haven't had to do any post-production work."
- A team made a full mini-sequence in **one day** using the skill for every prompt.

### Workflow 5: VFX and 3D text
- VFX: upload an exterior or aerial image of a location as an Omni reference. The model creates a "unique shot" and "multiple shots because we prompted it to" in a 15 s generation.
- Floating text: upload the location reference + an image of 3D text ("Native Audio") and tell Claude: "Hey, I want to add this text floating in 3D inside the scene. There should be a shadow underneath the text where it's floating." The text is built into the scene and can explode, rotate and go into slow motion with the scene. Rourke says this replaces After Effects camera tracking.

### Prompt patterns
- Describe the action in plain language and let the skill expand it. Output format: **"Shot N (start–end s)" blocks**, 2 s chunks by default, each with camera move, VFX terminology, lighting, hex colors and atmosphere, plus a closing line for continuity ("No cut, no end card…").
- Paste only the shot list. Enforce the platform's character limit with a second "make this under N characters" pass.

### Rules of thumb
- Ask for "seamless" or "one continuous shot" explicitly. Otherwise the default 2 s chunking produces cuts.
- Use a start frame to continue real footage. Use Omni reference when the scene needs several consistent elements (characters, location, props, text).
- Character-sheet quality limits likeness: "it hasn't got my nose quite right… The character sheet, I could have made it better."

### Failure modes
- Over-long 15 s VFX generations "go a little bit crazy towards the end".
- Likeness drift (the nose) comes from a weak character sheet.

---

## 4. AI Video Is Basically Free Now (MAGI-2 vs Seedance 2.5) ⭐ MAGI-2
URL: https://www.youtube.com/watch?v=3kuatVUk0tw

**What it teaches:** The specs, price, pros and cons of **MAGI-2** (Rourke says "Maggie 2"), compared clip by clip with Seedance 2.5 across full-AI, video-to-video, VFX, Blender-blockout and action tests. Rourke's recommended pipeline: iterate cheaply on MAGI-2, then re-render the final in Seedance.

### MAGI-2 specs (as stated)
- **Price:** "8 cents per second", so **a 30 s video costs $2.40**. Seedance can cost "upwards of $30 to $40 per video" depending on platform. (Rourke first says "8 cents per generation" and later "8 cents per second"; the per-second figure is the one Rourke calculates with.)
- **Duration:** 4 s to 30 s.
- **Resolution:** 1080p.
- **Audio + video in one model** (native audio).
- **References:** "you can upload up to 30 references" (character sheets, location references, prop references), and "up to 30 image references".
- **Modes shown:** full AI generation and **video-to-video** (upload your own footage and ask it to add or change elements). Background and lighting replacement were tested but not detailed.
- **Availability:** open-source, so it can run locally "but obviously you need a massive computer". At the time it was **exclusive on Higgsfield**.
- **Speed:** about **10–15 minutes per video**, longer at peak because of shared rendering load.

### Clip-by-clip comparison vs Seedance 2.5
| Test | MAGI-2 | Seedance 2.5 |
|---|---|---|
| Gasoline on car, face close-up, gunshot ignites (total **38¢**) | Consistent, "extremely impressive" for the cost | Better overall, especially the fire when the shot goes off |
| Water scene ("only 50" ¢) | Stronger contrast, blacks much darker ("a bit of a giveaway"); Rourke thinks MAGI-2 did better overall here | Water looks better |
| **Video-to-video**: add an airplane flying over Rourke in a field | Phenomenal; **adds realistic shadows** better than Seedance; but **doesn't preserve the source colors** (grass came out darker, more contrast) | Much better at keeping the original reds, greens and blues, i.e. color continuity across V2V shots |
| FPV drone shot with anamorphic flares | Beautiful, but shows **"pixel hellation"** (inference: pixel shimmering on fine foliage like vineyard bushes); Rourke says open-source models like LTX's do this | Crisper frame to frame, no shimmer |
| GTA-style double-barrel shotgun | Right number of barrels, but fired from only one | Fired **three** shells from a double barrel; still "the winner" overall |
| One unnamed shot | Rourke thinks **MAGI-2 wins** on overall lighting and interaction | Cooler eye close-up |
| Tsunami / extreme weather (trees, roof physics) | Indistinguishable from Seedance | — |
| Zombie scene, **prompt coherence** | Followed the prompt (he touches the zombie, then freaks out); "MAGI-2 did a better job overall" | Missed the action: never touches the zombie |
| Dune-style rising-dust VFX (**38¢**) | "Phenomenal" | — |
| Intense battle scenes | Character consistency "still really strong" | More realistic; better skin textures; **better continuity between scenes** |

### Blender blockout → render with MAGI-2
- The same method people use with Seedance 2.5 works with MAGI-2: block out the scene in Blender and render it through the model. Rourke's own tests gave varying results.
- It works "super super well so long as you don't have humans in the scene". It copies the blockout motion **1:1**, so robotic Blender character motion comes out robotic.
- Subtle human moves (a head turn) and camera moves through cars work well. Complex human motion does not ("it won't be the tool for you").

### Pros / cons summary (Rourke's)
- **Pros:**
  - price;
  - audio + video in one model;
  - up to 30 s at 1080p;
  - up to 30 image references;
  - strong on **VFX shots and environment shots** ("you could absolutely get away with using it without needing to use seed dance").
- **Cons:**
  - only on Higgsfield, with long queues;
  - pixel hellation;
  - weaker color separation and richness;
  - worse continuity between shots than Seedance 2.5;
  - **close-up skin texture**: "Seedance is 10 times better".

### Recommended workflow (MAGI-2 → Seedance)
1. Build the prompt and references (character sheets, locations, props, up to 30).
2. **Batch-run many MAGI-2 tests at once.** "It's cheap to use… batch process and do lots of generations at once and kind of review everything all in one go." This also covers the 10–15 min queue.
3. Iterate on MAGI-2 "until you get something that you're happy with".
4. "Once you've got the prompt, the references, and everything that you're happy with", **re-render with Seedance** for the better final shot.
5. If you keep a MAGI-2 V2V shot, fix its color drift in DaVinci or Premiere ("an extra step").

### Prompt patterns
- No prompts are read out in this video. A free Claude prompting skill and all the prompts are in the description.

### Takes, cost, time
- Example costs: 38¢ (gas/gunshot), 50¢ (water), 38¢ (dust VFX).
- The V2V airplane is garbled in the transcript: "this only cost us $19 and would have cost me about $4 to $5 with seed dance". (inference: probably 19¢ for MAGI-2 vs $4–5 for Seedance, since Rourke presents MAGI-2 as the cheap option.)
- 10–15 min per generation.

---

## 5. The AI Video Race Has a New Leader (HappyWan)
URL: https://www.youtube.com/watch?v=hDcMWE0FtTU

**What it teaches:** A showcase of a new model called "Happy Wan" on Higgsfield: long 45 s single generations, situationally aware sound design, camera control, loop videos and one-prompt commercials. It has one prompting tip: write the prompt in Mandarin.

### Specs (as stated)
- "Up to **2.5 times cheaper** than Seedance 2.5". Later Rourke says "two times cheaper".
- Up to **45 s** per generation. Resolution **1080p**, or 720p / 480p "to save you credits".
- A 45 s video takes **~30 minutes**, longer under load.
- "An insane amount of references" allowed (no number given).
- On Higgsfield: Video section, left-hand side.
- Content: Rourke says it allows generating kids, which other models restrict. They also say "with this new model Black Falcon you can even generate gore". (inference: the name is unclear, possibly a transcription error.)

### Strengths Rourke shows
- **Photorealism**, including kids' dialogue scenes.
- **Situationally aware audio:**
  - it pauses the song at story moments;
  - it adds a low-pass filter when a ladybird goes inside a speaker;
  - it fades the music out at the end.
- **Camera control:** a single 45 s FPV-style shot with no cuts that goes under a car and keeps continuity.
- **Loop video:** texting on a phone → 3D-blocking look → photoreal → camera orbit → into the eye → an Interstellar-like scene → back to the start "to create the perfect loop". This was all one generation; the video's intro is half of it.
- **45 s commercials in one prompt** (a toy-ad example), with music, edit and color grade "practically done". "A couple of things you could tighten up and you could probably re-prompt."
- **Animation:** keeps the visual aesthetic throughout, with "no dead clips… or dead space".
- **Multilingual** dialogue.
- **First-person POV selfie-camera physics** in a real-looking scene.

### Prompt tip
- Prompts have a character cap. "Our recommendation is to actually **prompt in Mandarin**… if you take your prompt that's in English and you translate it into Mandarin, it actually reduces the amount of characters so you can get more descriptive with your prompts."

### Failure modes
- Continuity error in the POV clip: the phone swaps between people. "With a couple of retries you'd definitely be able to get something usable."
- The main metric Rourke cares about is "how much of that 45 seconds is actually usable".

### Takes, cost, time
- About 30 min per 45 s generation. Prompts are in the description.

---

## 6. Is Kling 3.0 Actually Good? (I Spent $500 Testing For You)
URL: https://www.youtube.com/watch?v=Rme22R7a9O8

**What it teaches:** A stress test of Kling 3.0: multi-shot cuts in one generation, dialogue and accents, prompted SFX and music, motion blur, first/last frame, and detailed camera and performance prompting. It reads out exact prompts and demos Rourke's free Gemini "custom gem" that writes time-coded multi-shot prompts.

### Tools / models
- **Kling 3.0** (on Kling and on Higgsfield; Higgsfield had "unlimited generations" at the time).
  - **What's new vs Kling 2.6:** generations up to **15 s**; **multiple camera cuts inside one generation** with consistency; much better speech (accents, languages); prompted SFX and music; **durations as short as 3 s** (not only 5/10 s); **motion blur** now possible ("Google V3 and Kling… would always kind of fix itself"); **first and last frame** supported; text-to-video and image-to-video.
  - **Multi-shot builder** ("custom prompt builder"/"shot maker", also in Higgsfield): one paragraph per shot, each with its own duration.
- **Google Veo 3** for comparison: the voice "sounds very tiny and robotic", with few upgrades since 3.1.
- **Nano Banana Pro** for start frames (product-consistent UGC frames, the football-mask image). **Midjourney** for one start frame.
- **Custom Gem (Google Gemini)**, free, built by Rourke's team for Kling 3.0 prompts.
- **Spend:** 40,000 credits over 4 days ("$500"). Prompts are in a Google Doc in the description.

### Exact prompts and prompt fragments read out
- **SFX syntax:** write "SFX" then a colon, then: "a massive power up sound effect like a turbine spinning at max speed that cuts the silence of the final frame". It produced a "boom bassy" hit.
- **Robo-arm camera move:** "its camera performs a fast lateral pass left to right, then a brief crash push into the face", **time-coded "between 0.5 to 0.8"** so it happens fast and feels robotic. Then: "then a quick pull back and a fast pass back right to left. No circular motion around the object. Robotic arm/ camera control. Very snappy accelerations, but no shake. Stable face. Braids intact. Outfit artifact free." Rourke explains the **negative prompting** as "telling it what we don't want to happen": no shake, stable face, braids stay intact, no morphing on the outfit.
- **Minimal prompt:** start frame (Nano Banana Pro, Rourke in an American-football mask) + "he shouts angrily, it's game time". Kling added a cut by itself, unprompted.
- **Tunnel walk-out, multi-shot:**
  - Shot 1: "only a second long", a complex prompt.
  - Shot 2 (2 s): "shaky handheld camera movement with quick, imperfect pans and slight zooms".
  - Shot 3: posed action shots with a "high energy motion blur" style.
  - The start frame "set[s] the tone artistic style".
- **Stadium documentary:** "a photoreal continuous video shot inside of a massive packed American football stadium at nighttime during a championship finale". Add team descriptions, and for the camera: "a sense of urgency and chaos and slightly shaky and reactive movements". Result: shallow depth of field, no morphing. Rourke credits "really really solid" prompts.
- **UGC perfume ad (15 s):**
  - Time-coded ("from like 0 to 4 seconds and then… the next shot"), starting with an "establishing… visual medium… shot" in a bedroom.
  - Audio: "soft, upbeat, acoustic guitar playing" (music prompted in-model).
  - Process: design the image first in Nano Banana Pro with the product consistent, then upload it to Kling as the start frame.
- **Medieval fire scene:** dialogue plus "heartbeat, thump, accelerating faintly under the sound design that then cuts the silence. She whispers, voice low and steely."
- **Same start frame, different cuts:** you no longer need "cut to". Use the shot maker, or inside a single prompt write **"jump cut to"** and then the next action.
- **Reverse push:** "a reverse push through the fans" with hands up and a "bokeh of phone screens" (transcribed "bouquet").
- **Trenches (text-to-video, no image):** man lights a cigarette → pull back through the trenches → crane up. A separate generation continues with a crane down into the trenches and a low, handheld, shaky camera.
- **Rack focus / speed ramp:** "interior dash level profile on driver's cheekbone rack focus… rack focus from eyelashes catching dashboard LEDs in windshield bokeh" + "speed ramp from 40% to 100% as the bus of lights crosses frame finishing on a macro push into the pupil".
- **Character performance:** "The man appears to get more and more agitated as if what he has just been told is nonsense. He shakes his head and then protests with arms open as if pleading a case in court and he walks close to the camera and then delivers a loaded question in a grally voice." (inference: "gravelly".) Dialogue: "How can it not be real? What is this new model? Come on, think about it and do not lie to me." Rourke says "everything that we prompted came to fruition".
- **Drink thrown at the lens:** a liquid-on-lens transition with a prompted accent and voice.

### Custom Gem workflow (LLM prompt writer)
1. Upload the start frame (e.g. a Nano Banana Pro image of a chess player sweating) to the Gem.
2. Ask: "I would like sweat to be slowly coming down Magnus Carson's face as the camera slowly pushes in."
3. The Gem returns several labeled options, each with what it is "best for":
   - **Cinematic motion** (physical dolly in);
   - **Stationary pivot** (slow tilt);
   - **Lens & focus operation** (shallow focus and zoom, "best for directing attention to micro details"). Its prompt: "slow optical zoom combined with shallow focus, the lens gradually magnifies the subject's features while the background blurs further. The focus remains tac sharp on the eyes and sweat droplets as they slowly move across his skin creating a suffocating sense of concentration or pressure."
4. To stack options into a time-coded multi-shot: "I'm generating a 15-second long video and for the first 4 seconds so add time codes for it. I would like a slow dolly zoom in with sweat kind of slowly coming down his face. And then I would like it to pull out in the next sequence that should be like 3 seconds long. And I would like it to be a macro close-up shot of this man's hand on top of a like a a chest piece that he then slowly moves forward one tile. And then it cuts back to his face and he looks very anxious and he scratches his chin."
5. The output comes as **0–4 s / 4–7 s / 7–15 s** blocks. Paste each block into its own shot in Higgsfield's multi-shot builder.
6. **Failure:** the Gem sometimes adds citation markers in square brackets ("[cite]"). Delete them before pasting.

### Rules of thumb
- Time-code everything, down to sub-second windows for fast camera moves (0.5–0.8 s).
- Add negative constraints for stability (no shake, stable face, hair or braids intact, outfit artifact-free).
- Describe performance as escalating, gesture-level beats plus voice quality.
- Prompt SFX, music and voice qualities inside the video prompt.
- One start frame can drive many different angles and sequences, which saves image-generation time on multi-angle asset building.
- Consistency check: Rourke points to freckles and markings on the bridge of the nose and the cheek staying the same as the camera zooms in.

### Takes, cost, time
- 40,000 credits in 4 days. No per-shot reroll counts given.

---

## 7. How to Use Kling O1: The "Nano-Banana" of AI Video Tutorial
URL: https://www.youtube.com/watch?v=VWPrLusbFG4

**What it teaches:** Kling O1 ("Omni One"), a natural-language **video editing** model. It can swap backgrounds, relight, style-transfer green-screen footage, replace outfits, remove objects or people, and generate new camera angles of existing footage, plus multi-reference compositing. Kling sponsored the video. Rourke spent 20,000 credits over 10 days of early access.

### Tools / models
- **Kling O1**: Kling homepage → **Creative Studio → Video generation → Kling O1** (left side).
  - **10 s at 1080p.** Rourke compares Runway "ALF" (inference: Aleph) at 5 s / 720p.
  - Durations are selectable from **7 to 10 s** ("you don't have to… waste credits"). Earlier in the video Rourke also says 5 or 10 s.
  - **Up to 4 outputs per generation.**
  - **Up to 7 reference images** ("one 2 3 4 5 6 7").
  - Inputs: a video (upload, or "select from history") plus images. Reference them with **@ tags** (type "@" to choose @video1, @image1…).
  - **Wait times:** about 3–4 minutes at launch; 10–30 minutes (about 15 on average) during early access. Browser notifications are available.
- **Kling's user guide:** copy its text into a Google Doc and upload it to ChatGPT to build a custom GPT for "hyperfocused prompts" for that model. Rourke "would definitely suggest" this.
- **Kling 2.5 Turbo** for image-to-video. A 5 s clip takes about 1 minute.
- **Kling image model** (Rourke says "Cling 2"; a Nano Banana competitor) with a **Restyle** feature (Lego, anime, 3D, cartoon).
- **Nano Banana Pro** for green-screen self images, start-frame relights and backgrounds.
- **Premiere Pro** for comparison. **After Effects** shape layers + track mattes for a multi-lighting-style montage.

### Capabilities shown
- **Relight and background swap that keeps the motion.** On a Kling-generated high-speed car clip: "change the scene to be a futuristic lit city at night, but keep the car and the layout the same". The trees keep their shape and the brake lights come on at the same moment, which makes match cuts possible.
- **Green-screen style transfer.** Rourke's face on green screen with a weapon (a Nano Banana Pro image animated in Kling) became a SWAT scene, with fire light reflecting on the face, jacket and trousers.
- **Multi-reference compositing.** Product + background + staging + keychain keep fine details (two dots on the keychain, logo intact). Fashion: character + clothing + location. Character + owl + weapon flame effect stayed consistent.
- **Targeted regeneration.** Untouched areas (clouds, pillar heights) stay identical.
- **Removal.** People removed from busy streets. Rourke's microphone removed, with the correct shadow and lighting filled in on Rourke's chest.
- **"Artistic integrity".** Kling keeps the first frame's color, contrast and lighting. Rourke says Veo shifts color and contrast as soon as the video starts.
- **New camera angles of existing footage.** From a square-on video Rourke generated a 3/4 angle and a side profile; the room and the microphone knobs were regenerated accurately.

### Exact prompts read out
- Clothing + background swap (tags given as Rourke reads them): "change the background to [...] in the uploaded video [@video1] to be the uploaded forest at nighttime [@image2]… change the character's outfit uploaded in video one… to be the camping outfit in [@image1] while keeping his face, hat, pose, and body proportions exactly the same. Keep the fire and log exactly as they appear in the original video, maintain all motion from the original video, lighting should match the moonlit uh blue tone of the forest background." It picked up the shirt, jacket buttons, hat, khaki trousers, boots and fingerless gloves, and kept their face with no face reference.
- Reference video (Kling i2v on a white background): "the unsteady, shaky documentary style handheld camera walks uh forward quickly to focus on the man's hand as he raises the gun to his eye and takes aim. Camera angles uh focuses shallow depth of field on the man's hands."
- Then in O1: "Change the background in the uploaded video here uh to be a zombie apocalypse nighttime scene in at image one. Change the lighting on the character to match the dark lit uh environment." It blurred the background at the right moment to match the depth of field.
- Generic background swap: "replace the background, lighting, and color in video one to be in image two."
- SWAT clothing prompt that **failed** at first: "keep the same camera framing, the same lighting direction, and same head angle and expression. Replace his clothing with a realistic SWAT operator uniform X uh, X, Y, and Zed."
- Image-to-video in Kling 2.5 Turbo, 5 s: "the camera zooms into the man's face… And the man smiles at the camera and puts his hand on his cap and tips it uh as a token of appreciation towards the camera. The camera rotates uh on a 90° axis as it zooms into the man's face".
- O1 swap: "replace the background in @video1 with the dark torch lit environment from @image1". "Let's just keep it plain and simple."
- Clothing reference sheet in the Kling image model: "Generate me a white background, but generate these clothing on the white background all separated out like this."

### Rourke's exact workflow (end of video)
1. Make an image of yourself on a green-screen background (Nano Banana Pro or the Kling image model, with a face reference).
2. Animate it in **Kling 2.5 Turbo**, 5 s, using the camera-zoom and cap-tip prompt above (about 1 min).
3. Download it, then open **Kling O1 → Image & video → Video upload** (or "select from history").
4. **Best-results trick:** take the **first frame** of that video and replace its background and lighting in Nano Banana Pro or the Kling image model (a torch-lit coal mine). Upload that image as the new environment reference. Rourke prefers this to a freshly generated background.
5. Prompt with tags: "replace the background in @video1 with the dark torch lit environment from @image1", kept plain and simple.
6. Wait about 3 min. The result adds lighting glare on the hat. The original first frame's heavy shadow disappeared.
7. Optional: set **4 outputs** and the duration (7–10 s) at the bottom of the prompt bar.

### Failure modes and fixes
- **Rourke did not appear correctly** in the SWAT replacement. Fix: take a still start frame from the video, edit its background and lighting in Nano Banana Pro or the Kling image model, upload it, and **tag it as a reference** with @.
- **"Change the camera angle of this video" did nothing.** Fix: "you do need to be specific when you mention the specific camera angle", e.g. 3/4 or side profile.
- **The background reference was ignored** in one clothing test, while the outfit was applied.
- **Green-screen remnants** (a green column or mat stayed in frame). Better prompting or trial and error should fix it.
- **Lip-sync drifts** after relight or background swaps. Results vary between outputs. Rourke's guess is that brighter environments sync better. Fix: **mine** the best parts across outputs.
- The face changed or was replaced in some outputs. The lighting sometimes reverts toward the original video's lighting partway through.
- Harry Potter Quidditch test: rig wires visible. Rourke's suggested fix, not shown: re-upload and prompt to "remove the wires".
- A lightsaber move was "slightly too quick" for the model to pick up.
- The Kling 2.5 Turbo i2v output had a bad hairline and yellow teeth, which Rourke accepted.

### Takes, cost, time
- 20,000 credits over 10 days. Several variants per setup ("I tried like quite a few examples", "varying results"). Up to 4 outputs per run.

---

## Cross-video patterns

1. **An LLM writes the prompts, and you describe the intent.**
   - In every process video Rourke describes the shot in plain or dictated language and uploads the start frame or references to Claude (or a Gemini Gem / custom GPT). The LLM, loaded with a skill full of cinematic and VFX vocabulary, writes the final prompt.
   - Rourke builds model-specific helpers: the Claude "video prompt builder" skill and paid "AI video skill" for Seedance, a Gemini Gem for Kling 3.0, and a custom GPT made from Kling O1's user guide.
2. **Time-coded shot blocks are the standard prompt format.**
   - "Shot 1 (0–2 s)…" (the Seedance skill uses 2 s chunks by default), "0–4 / 4–7 / 7–15 s" (Kling Gem), and sub-second windows for fast camera moves ("between 0.5 to 0.8").
   - For one continuous shot, say "seamless"/"no cut" explicitly. For cuts inside a single prompt, write "jump cut to" or use the multi-shot builder (one paragraph per shot, each with its own duration).
3. **Reference discipline makes consistency.**
   - Multi-angle **character sheets** for every character, a sheet-like set of angles for **locations**, separate **prop** and **wardrobe** references (a clothing flat-lay on white), and exact **hex codes** for brand or grade colors.
   - Upload them as ingredients or Omni references, and **tag them with @image/@video in a fixed order at the top of the prompt**. The speaking character must be in the right slot.
   - Weak sheets cause likeness drift. MAGI-2 allows up to 30 references and Kling O1 up to 7.
4. **Lock the look across shots.** The same camera body, lens, color grade (hex codes from ShotDeck frames) and weather or atmosphere notes go into every clip. Kling and Seedance are praised for holding the first frame's color; MAGI-2 and Veo are criticized for drifting.
5. **Start frames come from the image model at target quality** (Nano Banana 2/Pro, 4K for Seedance 4K), with the aspect ratio matched. To extend real footage, screenshot the trigger frame and use it as the start frame, then stitch the real clip to the AI clip in the edit.
6. **Respect prompt character limits.** Seedance allows 4,000 characters, some platforms 3,000, and Higgsfield is "safe under 3,000". Fix: "Make this under N characters" in a second LLM pass. For HappyWan, translate the prompt into Mandarin to fit more description.
7. **Generate several takes and "mine" them.**
   - Always run at least 2 outputs (Kling O1 allows 4 per run).
   - In Premiere: Scene Edit Detection on all takes → cut out morphing or artifacts → splice the best segments so they look like one generation.
   - The same tool splits multi-shot generations into individual clips.
8. **Iterate cheap, render expensive.** Test at 480p, or on MAGI-2 (8¢/s, 1080p, batched), until the prompt and references work. Then re-render the final on Seedance 2.5 / 2.0 at 4K, keeping 4K clips at 10 s or less because of cost.
9. **Model choice by strength (Rourke's verdicts):**
   - **Seedance 2.5/2.0:** best overall realism, skin texture, color preservation, shot-to-shot continuity and acting. Expensive at 4K.
   - **MAGI-2:** cheap. Strong VFX, environments, shadows and prompt adherence. Weak on close-up skin, pixel shimmer, color drift and continuity. Blender blockouts work only without complex human motion.
   - **Kling 3.0:** multi-shot cuts, dialogue and accents, prompted SFX and music, motion blur, first/last frame.
   - **Kling O1:** editing existing footage (relight, background or outfit swap, removal, new angles). Lip-sync drifts.
   - **HappyWan:** 45 s single takes, situationally aware sound design, long camera moves, about 30 min per render.
10. **Put audio in the prompt.** Use "SFX:" lines, music descriptions ("soft, upbeat, acoustic guitar playing"), voice descriptors ("whispers, voice low and steely", "grally [gravelly] voice"), character voice-design references, and dialogue lines. Native-audio models (Seedance, MAGI-2, Kling 3.0, HappyWan) render them.
11. **Use negative and stability constraints**, e.g. "no shake. Stable face. Braids intact. Outfit artifact free", "keep his face, hat, pose, and body proportions exactly the same", "maintain all motion from the original video".
12. **Be specific about camera moves.** Name exact moves (lateral pass, crash push, dolly in, crane up/down, rack focus, speed ramp 40%→100%, reverse push, 90° rotation, over-the-shoulder, shallow depth of field, handheld "quick, imperfect pans"). Vague requests ("change the camera angle") fail.
13. **Post order:** music first → build clips to the music (a riser intro) → order clips → color grade → sound design and extras. "A lot of it is all in the manual edit with timing and pacing."
14. **Time and cost figures quoted:**
    - Seedance 4K: 4–5 min per generation.
    - MAGI-2: 10–15 min per generation.
    - HappyWan: about 30 min per 45 s generation.
    - Kling O1: about 3–4 min (early access 10–30 min).
    - Kling 2.5 Turbo: about 1 min.
    - Whole projects: a 5-hour commercial (Seedance 2.5) and a one-day mini-sequence (Seedance 2.0).
    - Test budgets: 20,000 credits (Kling O1) and 40,000 credits / "$500" (Kling 3.0).
