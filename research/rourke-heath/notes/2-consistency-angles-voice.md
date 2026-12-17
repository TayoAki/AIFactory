# Batch B: consistency, camera angles, voice/audio, video-to-video, lip sync, swaps

Source: auto-captions of 6 Rourke (@RourkeHeath) videos. Speech-to-text names have been normalised: "Sea Dance / C-Dance / CeeDrance / SeaArt 2.5 / Seed Arns 2.5 / seed arts" = **Seedance 2.5**; "Higsfield / Hixfeld / Higgsville" = **Higgsfield**; "GPT2 / GPT image two" = **GPT Image 2**; "Cadream / Cream / seam 4.0" = **Seedream 4.0**; "Freepic" = **Freepik**; "Dreamerina" = **Dreamina** (ByteDance); "Genjitsu" = **Genjutsu**; "Chord / Clawude" = **Claude**; "11v4" = **ElevenLabs v4**. Quotes are verbatim from the captions apart from those name fixes and trimmed filler words ("uh", "um"). My own inferences are marked "(inference)".

---

## 1. How To Make Consistent Characters With AI (LATEST METHODS)
URL: https://www.youtube.com/watch?v=vvNs_wKOPOg

**What it teaches:** Compares ways to keep a person's likeness consistent in AI *images* (which then become start frames): trained LoRAs (Higgsfield Soul ID, Freepik/Flux), single-reference multimodal models (Nano Banana, Seedream 4.0, Flux Kontext), face-paste (Ideogram) and Midjourney Omni Reference. The YouTube version stops before the Midjourney Omni Reference tips and before the promised "sneak peek" of an unreleased model; both are behind the GenHQ paywall.

### Tools/models and what each is for
- **Higgsfield Soul**: Higgsfield's own base image model, trained on UGC/iPhone-style content (natural, flash, selfie look). Style presets include "sunset beach, CCTV, street view, digital cam" and a VFX template called "Spotlight". Generates **4 images per run**. There are free daily credits, and a custom character is available "on a pretty low subscription". Recommended for "very natural ads", UGC, and "personal or stylized brand characters". Main drawback: **plastic, overly smooth skin**.
- **Higgsfield Soul ID character** (custom LoRA): you upload selfies. The UI rates the photo set (Rourke's phone selfies got "excellent", which they call "wildly ambitious") and tags a vibe ("coastal chill"). Training took **about 4 minutes**.
- **Higgsfield "Photo dump"**: takes a trained character and produces **26 different images** across many VFX templates and styles. Rourke uses it as a fast way to explore ideas.
- **Nano Banana** (Google; available in Higgsfield, Freepik and "honestly everywhere"): single reference photo of the face. Makes **1 image per run**. Some Higgsfield tiers give unlimited generations, so "you can literally just spam it… and then you can pick the best one." There is **no aspect-ratio selector**: it inherits the aspect ratio of the *first reference photo*, so you crop the reference to the ratio you want first.
- **Seedream 4.0** (ByteDance): takes **up to 6 reference photos** (face + product + camera + map, etc.), is good at both generation and editing, and works with "very natural language". Unlimited generations on Higgsfield. Has an aspect-ratio selector and "does a much better job of giving you the correct aspect ratio than Nano Banana". Rourke rates it "just as powerful as Nano Banana" but with more artifacts and hallucinations (e.g. it invented long hair), so for characters Nano Banana is "a bit more" consistent.
- **Ideogram**: one reference photo. It crops your face out and pastes it onto the AI-generated image (a "one photo LoRA", basically a face swap). Very high likeness because "it's actually your face". The giveaway is skin texture: freckles stop at the pasted region and the forehead above is smooth and plasticky. Recommended for "celebrities… high-profile individuals, CEOs".
- **Flux LoRA (in Freepik)**: Flux was one of the first to offer custom LoRA training (about 10–12 months before the video). You call the character with an @tag in the prompt (e.g. "@Rog"). In Freepik the trained character **also works with Nano Banana** and with Flux Kontext Max.
- **Flux Kontext Max**: single reference photo. Good consistency, but "a lot of the times the images look really compressed."
- **Midjourney Omni Reference**: Rourke says consistency "all comes down to the reference photo that you provide". The tips were cut off.
- **ChatGPT** (any LLM): writes the camera-angle prompt sets.
- **Photoshop generative fill / Midjourney**: removes artifacts from a generated image so it can serve as a start frame.

### Workflow (in order)
**A. Train a LoRA on Higgsfield Soul ID**
1. Take many photos of the subject. Rourke took phone selfies on camera, then AirDropped them to the computer.
2. In Higgsfield go to Image, then "Soul ID character", then "Create character". The page shows example photos to upload and to avoid. Upload the photos and hit generate. Training takes about 4 minutes.
3. Click the character and hit generate. This opens image generation with the "Soul" model selected. You can switch characters and set the aspect ratio here.
4. Optional: run "Photo dump" to get 26 images in different styles.
- Output: the face was "pretty accurate", but hair varied. Rourke always wears a hat and the model couldn't know that. Skin was plastic. A second model trained on side-profile shots got the nose right but "everything else is not me".

**B. Single reference, then a "hero image", then camera angles (Nano Banana)**
1. Switch the model to Nano Banana and put one reference photo of the face in the prompt bar. Reuse the same prompt as before. Of the batch, only one image "even remotely looks close".
2. Pick the best result, download it, and upload it as the **new reference**. This is the "hero image" that anchors the scene and story.
3. Prompt new actions and angles from the hero image (example prompts below).
4. Optionally ask ChatGPT for 10 camera-angle prompts and run each one against the hero image.

**C. Seedream 4.0 multi-reference**
1. Switch to Seedream 4.0, upload the face reference, set the aspect ratio (e.g. wide) at the bottom, and generate a couple of times.
2. If the physics is wrong, rewrite the prompt so it describes the camera view without a "suspended" camera (see prompts).
3. Clean leftover artifacts with Photoshop generative fill or Midjourney to get "a really solid start frame".

**D. Ideogram**: upload a single face reference. It shows you the cropped face and pastes it onto the generated image.

**E. Train a Flux LoRA in Freepik**
1. Image generator, then Character, then New character. Give it a name (e.g. "Kyle") and a gender, and upload photos.
2. Choose **"Train your own character"** (top right), *not* the single-reference option. Upload many photos and set quality to **"ultra"**, which costs **3,000 credits**. Freepik recommends "about 24 images. Sometimes anywhere between 5 to 25 is enough."
3. In prompts, type "@name". The tag turns into a link, and the trained character is locked into the scene. You can swap the image model (Flux, Nano Banana, Flux Kontext Max) and keep the character.
- You can also train a LoRA on a product (e.g. a niche shoe from many photos). But "when it comes to products, usually just a single reference photo with a tool like Nano Banana does an incredible job."

### Prompt patterns and verbatim prompts
- Original example of a prompt with no reference: "create me a image of [Rourke] sat by the beach looking out into the ocean with a pair of sunglasses on". It fails without a reference, which is why you need a LoRA or a reference photo.
- Hero-image scene prompt (Nano Banana, with the generated image as reference): **"a top view down of the man holding the painting in the art deco room. The lasers are pointing in all directions."**
- Angle prompts from the hero image: **"low angle image of this photo"**; **"a side profile of the man looking shocked"**; **"a first-person point of view image from this man. He is holding the Mona Lisa outstretched and he is looking at the Mona Lisa."**
- LLM request for angle variations: **"Hey, I want like 10 different prompts where I can put this person in 10 different camera angles. Write me 10 prompts to help me with that."**
- Seedream 4.0, first try (failed physics: the camera appeared in shot): **"a man who is laying on the grass looking up at the sky. and the camera is in above him suspended in the air looking down at the man laying in the grass."**
- Seedream 4.0, revised (worked): **"a man laying sprawled out in the grass looking he is in a woodland park. He is looking up at the sky. The camera view is looking down at the man who has his hands behind his head."**
- Flux LoRA tag prompts: **"@Rog is standing in a field"** / **"@Rog… sat on a cloud cinematic lighting"** / **"sat on a cloud, cinematic lighting at sunset, orange tones, and hues"** / added action: **"he is saluting the sun in the distance"**. Rourke used the action to test a pose that isn't in the training photos.
- Flux Kontext Max with a single reference: **"a man is walking down the streets of New York holding an umbrella while it is raining."**

### Rules of thumb
- **Reference/training quality determines output quality**: "the quality of the image that you give to these models equals the quality of the image that you will get out."
- A good LoRA photo set has: crisp, high-res close-ups of the face; half shots; and **some shots from a distance** so the model learns height, weight and proportion. Selfies alone give it "no context as to my height, my weight". Have someone take them or use a timer. A professional camera beats a phone.
- **The angle mix of the training data biases the output.** Too many side profiles and you get side-profile likeness only.
- **Clothing in reference/training photos leaks into every generation.** The North Face jumper from Rourke's Flux training photos appeared in all outputs. Rourke's white T-shirt reference was read as a jumper and applied everywhere. Seedream copied Rourke's Vans hat. Persistent traits (e.g. "I always wear a hat") must be in the references or the prompt, because a LoRA can't infer them. (inference: dress the reference in the target wardrobe, or explicitly override the wardrobe in the prompt)
- A LoRA can reproduce a training photo almost exactly. A Flux/Freepik output was "literally one of the reference photos" placed in the new scene.
- For multi-angle coverage of one scene, generate one strong hero image and derive the other angles from it rather than starting from the original face photo each time.
- Nano Banana: crop the first reference to the target aspect ratio.

### Failure modes and fixes
- Plastic skin (Higgsfield Soul, and Ideogram above the pasted area): Rourke names it as the drawback. No fix given beyond choosing other models.
- Wrong hair/hat: the LoRA can't know it. Fix with references.
- Grimacing or off-likeness single-reference outputs: spam generations and pick the best, then reuse it as the hero reference.
- Physically impossible framing ("camera suspended" put a camera in shot): describe the camera view, not a camera object.
- Leftover artifacts: generative fill in Photoshop or Midjourney.
- Flux Kontext compression: no fix given. Use another model.

### Generations, selection, cost, time
- Soul ID training: about 4 min. Freepik ultra LoRA: 3,000 credits. Soul runs give 4 images, Nano Banana 1 per run. Unlimited-generation tiers make "spam and pick the best" the selection method. A couple of generations per Seedream prompt.

---

## 2. Seedance 2.5 Tutorial: Infinite Camera Angles (Hybrid Workflow)
URL: https://www.youtube.com/watch?v=4WYeOTUgnYY

**What it teaches:** Uses Seedance 2.5 video-to-video (video reference) to re-shoot real footage from new camera angles at set timecodes. Then layers on restyles: CCTV to cinema, one-camera to "Netflix documentary", outfit and colour-grade changes. Uses a Claude skill to write the timestamped prompts. Sponsored by Higgsfield.

### Tools/models
- **Seedance 2.5 on Higgsfield** (Video section): inputs go into the video-reference slot (plus image refs). **Duration = original + 1 s**. Lock the correct aspect ratio. **1080p**. About **5 min** per generation (5–10 min with more references).
- **Claude** + Rourke's **free Claude skill** (installed in Claude's Skills section): writes Seedance 2.5 prompts "exactly in the structure that works so that it will cut to those angles", "with all of that key terminology". The goal is "the best results in the least generations possible". Claude is also used to describe a reference image's cinematic look and grade.
- **GPT Image 2** on Higgsfield (Image section): character sheets, prop sheets, restyled frames.
- **ShotDeck**: "my favorite visual library for inspiration for cinematic styles".
- **Premiere Pro, Scene Edit Detection**: right-click the clip to auto-split it into individual shots.
- Rourke's **character sheet template** (link in description) is used as a reference.

### Workflow
**Use case 1: new camera angles on existing footage**
1. Scrub the original video. Write down every **timecode** and, next to it, the **new camera angle** to cut to. Copy the list.
2. Install and enable the Claude skill.
3. Drag the original video into Claude and prompt (verbatim below), pasting in the timecode list. Claude returns a timestamped prompt.
4. Higgsfield, Video, Seedance 2.5. Upload the original as a **video reference**, paste the prompt, set duration to **original + 1 s**, correct aspect ratio, **1080p**, and generate (about 5 min).
5. "You're not going to get the perfect output from the get-go": **generate 3–4 versions** and keep the best part of each.
6. In Premiere, run Scene Edit Detection on each output to split it into shots, delete the bad ones, and **intercut the AI angles with the original clip** "back and forth so it looks professional".

**Use case 2: CCTV to cinema** (rebuilds blurry, grainy footage into realism)
Ingredients: **original video + character sheet(s) + prop sheet(s) + cinematic reference**.
1. Pause the footage and screenshot the character. In Higgsfield Image, upload it with Rourke's character-sheet template and prompt (verbatim below). Model: GPT Image 2.
2. Screenshot the prop. Upload it with the character sheet and prompt for a prop sheet (verbatim below). GPT Image 2.
3. Find a target look on ShotDeck and save the still. In Claude, ask it to **describe the cinematic look and colour grade as an image prompt**, "including the camera body, the camera lens, and all that juicy information". Copy the result.
4. Screenshot a frame of the original video. In Higgsfield Image, upload the frame and the Claude style prompt to restyle it into the new grade. Save the result as the style reference.
5. Seedance 2.5 references: original video, character sheet, prop sheet, restyled style frame. Paste the timecoded video prompt. Duration **+1 s** ("if our original driving video is 8 seconds, you want to do 9 seconds"). Generate.
6. Again, run several generations and take the best clips from each if needed.
- Business angle: remake viral low-quality moments with the original creator's permission and insert a brand. Rourke's example post got "50,000 likes and millions of views".

**Use case 3: one-camera to multi-camera documentary**
1. Film on one camera (an iPhone). Write the timecodes plus the new shot wanted at each, e.g. a cut to another camera Rourke waves to, or an orbiting camera move. "You can really write in anything you want."
2. Claude (with the skill), same prompt as use case 1, then Seedance 2.5 with the original as video reference.
3. Attempts 1 and 2 "didn't get the right camera angle". **Attempt 3 did**, so Rourke kept that clip.
4. Motion sync issue: in the AI clip the wave started later than in the original. Fix: upload the video back to Claude and ask for aligned timings (verbatim below), then regenerate. "It just takes multiple generations."
5. "Netflix trailer" evolution: once the multi-angle edit is assembled, screenshot the face and prompt in Higgsfield: **"create a character sheet of this man in a tuxedo"** (GPT Image 2). In Claude, upload the **edited multi-angle video (not the original)**, the new character sheet and the cinematic style, plus the new timecodes. Ask for the prompt (verbatim below). In Higgsfield, Seedance 2.5 with all references, +1 s, aspect ratio, 1080p, about 5–10 min. The background can be changed too "as another evolution".
- The chain: original, then new camera angles, then new angles + new outfit + new colour grade. Each pass's output becomes the next pass's video reference.

### Prompts (verbatim)
- To Claude: **"Write me a Seedance 2.5 prompt keeping the same look of this video, but changing the camera angles at the same timestamps."** (then paste the timestamps). Second instance: "…changing the camera angles at these timestamps."
- Character sheet: **"Create me a character sheet for this character, a heavy-set young man in a black Domino's polo navy apron."** + "all the details".
- Prop sheet: **"Create me a prop sheet this time with the source in the tub in our image one. Use the plastic tub with a lid."** ("source" is probably "sauce", inference) + details.
- Style extraction to Claude: **"describe the cinematic look and color grade of this image so I can use it as an image prompt."**
- Re-sync fix to Claude: **"it's not doing the exact same camera motions at the exact same timings. Can you make sure that they're aligned and give me a new prompt to actually give us the exact motions in the exact timings."**
- Evolution pass: **"write me a Seedance 2.5 camera angle prompt that keeps the same look but changes the camera angle from these time codes."**

### Rules of thumb
- Prompt structure = **timecode → target camera angle** list, turned into a Seedance prompt by Claude.
- **+1 s duration** over the source "gives the video model an extra second to make sure that it doesn't get suffocated."
- Always lock the aspect ratio. Final renders at 1080p.
- **Don't feed copyrighted frames directly.** Have Claude translate a ShotDeck still into a language description of the grade and lens and use that: "we can take inspiration from different cinematic styles and apply that in language into our scene."
- The original footage still has to be filmed: "we're not replacing videographers". This is for angles where "a reshoot isn't possible".
- Iterative layering: do the camera angles first, then outfit and grade, then background, each as a separate pass.

### Failure modes and fixes
- Wrong angle: regenerate (it took 3 attempts).
- Action timing drifts from the source (late wave): feed the result back to Claude for a re-timed prompt and regenerate.
- An imperfect single output: composite the best segments from 3–4 generations.

### Generations, selection, cost, time
- 3–4 generations per shot sequence is Rourke's norm. The angle shot took 3. About 5–10 min per generation. No dollar cost given.

---

## 3. Seedance 2.5 Tutorial: Consistent Voices With ElevenLabs V4
URL: https://www.youtube.com/watch?v=lnr568_7FJw

**What it teaches:** A five-step pipeline, all inside one ElevenLabs subscription, for designing a character, designing or cloning a matching voice, and keeping that voice consistent in Seedance 2.5 clips. This includes environmental sound (wind, helicopter) and the jump from whispering to shouting. Two ways to feed voice to Seedance: (A) an exact TTS line as an audio reference, or (B) a "phonetic pangram" voice sample, which Rourke calls "a character sheet but for a voice".

### The 5 steps (as Rourke names them)
1. Design the character. 2. Turn the character into a voice description with Claude. 3. Build the voice in ElevenLabs. 4. Bring the scenes together in Seedance 2.5 ("works with almost any AI video model"). 5. Push the voice further: integrate it into environments (wind etc.) and keep it consistent from whispers to shouting. "This step is the one that trips most people up."

### Tools/models and settings
- **ElevenLabs Image & Video** (left sidebar): the image side builds character sheets, the video side runs Seedance 2.5.
  - Image model **GPT Image 2**, which comes in two variants, "Sunburst or Flare". Rourke prefers **Sunburst** ("production-ready, high-quality and detailed imagery").
  - **Aspect ratio: "we always want to do 16 by 9"**. **Output resolution: 2K** ("enough pixel size so that all the details are added"). Don't make 4K images "unless you're generating a video in 4K resolution, which is very expensive". **3 outputs** per run.
  - Video: **Seedance 2.5**. Slots for audio reference (upload audio), image references (character sheet, location). Resolutions used: **480p, 720p, 1080p**. Durations used: default and **7 s**. "We can choose a low resolution just to make sure we're not going to burn through credits."
- **ElevenLabs Voices → Create voice**: offers "Professional voice clone" or "Voice design". If Voice Design is locked, your plan only allows one custom voice, so delete old ones under My Voices. Voice Design returns **3 candidate voices**. The saved voice description must be **≤500 characters**. Many languages are supported (a list was shown on screen, not in the captions).
- **ElevenLabs Text to Speech**: choose the voice from My Voices, then "Use". Model **Eleven v4** ("the most up-to-date model"). **Square-bracket tags** set delivery, e.g. [excited] or [shouting]. Tags turn purple when recognised; if not, "make sure you're on the 11v4 model". Each run returns a couple of options.
- **ElevenLabs Audio Effects** (right-hand panel, stackable):
  - **Filter**: old radio, cheap microphone, (low quality) phone, bright phone.
  - **Space**: small room, big room, hall, tunnel, street, valley, forest.
  - **Noise**: call center, cafe, city, keyboard.
  - **Distance**: far away, near.
  - Example stack: phone + tunnel gave echo with a phone sound.
  - Alternative: apply filters in Premiere Pro before handing the audio to Seedance.
- **Instant Voice Clone** (about **10 s** of audio) vs **Professional Voice Clone** (up to **30 min** of audio, higher quality, covers shouting, whispering and other "states" of a voice).
- **Claude** with **Rourke's free Claude skill**, which contains "all of Eleven Labs' own best practices" for AI voices, and Rourke's **Seedance 2.5 prompt skill** (later called a **paid** skill; "Claude is perfectly capable of writing Seedance prompts" without it). The skill has "a ton of cinematic language programmed directly into it".
- Rourke's **character sheet template**: "just a structural reference of a character sheet". Download link in description.
- Rourke also has a **voice checklist** (accent, age, pace, loud/quiet, shy/confident). Shown on screen. Only those items are spoken.

### Workflow
**Step 1: Character sheet**
1. ElevenLabs, Image & Video, Image. Upload Rourke's character-sheet template as the image reference.
2. Option (a): modify an existing sheet (clothing, style, hair). Option (b): make a new character. Find an inspiration image (Rourke's example is a Spartan). In Claude, upload the inspiration image and the template sheet and ask Claude to apply the template's structure to the new character (verbatim below). Claude writes a detailed prompt.
3. Paste the prompt into ElevenLabs Image with the template still attached. GPT Image 2 (Sunburst), 16:9, 2K, 3 outputs. Check details (e.g. carvings on the breastplate, colour palette, helmet). Download.
- Demo character: "a chavvy English girl who's always got attitude and is chewing bubble gum".

**Step 2: Voice description via Claude**
1. Upload the character sheet to Claude.
2. Either let Claude assign a voice, or describe it with the checklist (accent, age, pace, volume, confidence) and end with a request for an ElevenLabs voice prompt (verbatim below). Rourke calls the result "our holy grail".

**Step 3: Build the voice**
1. Voices, Create voice, Voice design. Paste the Claude prompt and click Generate voice. You get 3 options. Rourke picked voice 1 as "the most realistic".
2. Select the voice, name it ("Essex Girl") and save. If the description is over 500 characters, ask Claude **"make this 500 characters or less"** while keeping the key info, because "the descriptions do help with the generation of the voice".

**Step 4: Get the voice into Seedance 2.5**
- **Option A, exact line via TTS:**
  1. Text to Speech, choose the voice, model v4. Type the line, e.g. "This is crazy", optionally with a bracket tag like [excited]. Generate and pick one of the options.
  2. Optionally add Audio Effects so it "doesn't just sound like it's coming straight out of a podcast microphone" and matches the scene's location or distance.
  3. Download the MP3 and give it to Seedance as the audio reference. Upside: "you get those exact words in the exact tone you want, so there's no guessing going on here."
- **Option B, phonetic pangram (the one Rourke "highly recommends"):**
  1. In TTS, remove any bracket tags and generate a sentence that covers every English sound (verbatim below). Download it.
  2. ElevenLabs, Image & Video, Video, Seedance 2.5. Set aspect ratio and resolution (low to save credits). Upload the pangram as the **audio reference**, the character sheet as an **image reference**, and a **location reference** image.
  3. Start a **new Claude chat** and upload the voice file, character sheet and location reference. Ask for a Seedance 2.5 prompt that includes the exact action and dialogue (verbatim below). The skill writes a detailed cinematic prompt.
  4. Paste it in and generate. Rourke ran 2 generations, one at 1080p and one at 720p.
  5. Environment variant: ask Claude to add atmosphere and wind affecting the voice (verbatim below). Swap the prompt in, lower the resolution and generate (plus a 720p run). Result: "The wind and the voice, everything matches really nicely."

**Step 5: Stress test (shouting over loud ambience)**
1. Upload a new location reference to the same Claude chat (snowy mountain, helicopter). Ask for a rewrite (verbatim below).
2. Replace the location reference in Seedance and generate at **1080p, 7 s**, plus a **480p** run "just so we can explore and experiment".
3. Result: the voice was "incredibly consistent" across both. One visual glitch (a bubble appeared) was "obviously a Seedance mess up".
4. Comparison with Option A: in TTS Rourke generated **[shouting] "This is so boring. What are we even doing up here?"** and downloaded it. They swapped *only* the audio reference and ran **720p, 7 s** twice: once with a "medium distance" version and once with the clean "podcast quality" version.
5. Failure: the voice stayed consistent but the delivery lost the pause between the two sentences ("The speech was all in one go"). Cause: the Seedance prompt didn't know about the new audio. Fix: upload the new audio file to Claude and ask for the prompt to match it exactly (verbatim below). Claude "listens" and removes gaps or pauses that don't match. After regenerating, the sentence played as recorded.

**Cloning your own voice**
- Instant clone from 10 s of audio, or professional clone from up to 30 min. Rourke had **"Claude write me like a 30-page document"** and read it aloud, including whispering and shouting, so the clone "has all of the variety of what my voice sounds like at different levels". Then use the same process: pangram reference (recommended) or exact lines.

### Prompts (verbatim)
- Claude, new character sheet: **"I would like you to take the structure of my character sheet, but I would like you to create me a brand new character sheet with this reference that I have uploaded in here with this Spartan."**
- Claude, voice description (Rourke's spoken brief): **"this character is around 18 years old. They have a lot of attitude. She is very British and is quite chavvy. She comes from maybe like a slightly lower income household. She grew up on a council estate in just outside of London, maybe with a bit of an Essex accent. She talks quite quickly and she's quite a loud character. She's very confident and she's very sassy."** + **"write me a prompt that I can give to Eleven Labs so I can describe this character's voice."**
- Shorten: **"make this 500 characters or less"**.
- TTS lines: "This is crazy" (with [excited]); **"[shouting] This is so boring. What are we even doing up here?"**
- Phonetic pangram: **"The quick brown fox jumped in the air over each thin dog. Look out, I shout, for he's spoiled you again creating chaos."**
- Claude, Seedance scene prompt: **"write me a Seedance 2.5 prompt, and I would like this character who's chewing bubble gum to be sat on the swing inside this scene. I'd like her to be slowly swinging like back and forth like she's not putting much effort into it, and I would like her to say, this is so boring. She sighs and then blows a bubble and it pops."**
- Claude, atmosphere add-on: **"add in some atmospheric sound of kids playing in the park, and also make it really windy. So there's like a strong level of wind inside this scene, and it's slightly affecting the audio and how this lady's voice is coming through."**
- Claude, stress test: **"Now I would like to have her stood on top of this snowy windy mountain and there's a helicopter and lots of ambience from the helicopter and her hair is flying everywhere and she's shouting over the sound of the helicopter and she's saying, this is so boring. And then she says, what are we even doing up here?"**
- Claude, audio-sync fix: **"change it so that it's exactly this audio file being used as the reference."**

### Rules of thumb
- **The character sheet locks visual consistency**: "your character drawn out from a few different angles on the page, and it's the exact thing that locks in the consistency across all of your AI generations."
- "The higher the quality of our ingredients, the higher quality our output." Make images at 2K and 16:9.
- Voice description inputs: **accent, age, pace, loudness, shy vs confident, background** (class, region). Keep the saved description ≤500 characters but information-dense.
- **The pangram covers every phoneme** in one sample, so Seedance gets the whole voice. Use it when the lines are prompted in Seedance. Use exact TTS lines when you need exact wording and tone.
- **Give Claude the actual audio file** whenever you change the audio reference, so the prompt's dialogue timing and pauses match it.
- Match the audio's acoustic space to the scene (phone, tunnel, cafe, distance) before handing it to Seedance, either in ElevenLabs or in Premiere.
- Experiment at 480p or 720p and finalise at 1080p to save credits.
- Keep iterations in the same Claude chat so it has the context (Rourke reuses the chat for steps 4 and 5).

### Failure modes and fixes
- Voice Design locked: the plan's custom-voice limit. Delete old voices.
- Description over 500 characters: have Claude compress it.
- Bracket tag not turning purple: switch to the v4 model.
- Seedance merged the two sentences with no pause: the prompt wasn't rewritten for the new audio. Upload the audio to Claude, rewrite, regenerate.
- A random visual artifact (bubble on the mountain): treated as model noise. No fix shown.

### Generations, selection, cost, time
- Voice Design gives 3 candidates, pick 1. TTS gives about 2 candidates, pick 1. Images: 3 outputs per run. Seedance: usually 2 parallel generations at different resolutions per prompt version, about 9 Seedance runs in total across the demo: swing ×2, windy ×2, mountain ×2, TTS-audio comparison ×2, sync fix ×1 (inference from the narration). No prices given.

---

## 4. Seedance 2.5 Tutorial: Full AI Video-to-Video Workflow
URL: https://www.youtube.com/watch?v=H_f4vrjyaxs

**What it teaches:** Turning a filmed clip of two friends into a zombie-apocalypse scene (zombie makeup, extras, explosions, weapon swaps) with Seedance 2.5 video-to-video on **Artcraft**. Covers base footage, location plates, character and prop sheets, Claude prompting, iteration, the gore workaround, and a real cost breakdown.

### Tools/models
- **Artcraft**: hosts both GPT Image 2 (images) and Seedance 2.5 (video).
- **GPT Image 2** at **16:9**: location plates, character sheets, prop sheets.
- **Seedance 2.5**: video-to-video with image references. Experiment at **720p or lower**. **Max length 30 s**, so the source must be **≤29 s** to leave room for the +1 s. Costs **about $25 per 30-second generation**.
- **Claude**, with or without Rourke's Seedance 2.5 prompt skill ("ingested thousands of hours worth of prompting knowledge"). Without the skill Claude "will write out a basic prompt". Claude "will then write it shot by shot for you."
- Any editor for the colour grade, graphics and effects after generation.

### Workflow
1. **Record base footage** with "just you and a camera buddy". More people is better ("more depth and more things that Seedance can interact with"). Use **stand-in props** (bat, gun). Pick a **real location that already resembles the final look** so the AI only makes "minuscule changes" (e.g. adding blood).
2. **Build locations**: screenshot a frame, upload it to Artcraft, and prompt to **remove the subject** and add details (e.g. turn it into an abandoned mall). GPT Image 2, 16:9.
3. **Character references**: ideally high-quality photos of each actor, otherwise screenshots from the footage.
4. **Character sheets**: upload the actor reference and Rourke's character-sheet template, then write every **wardrobe and appearance change** (e.g. "dirty, ripped clothes"). For the zombie, upload the friend plus the template and describe the "zombifying" changes. Change anything you want *before* locking the sheet in: "this is where you want to make sure you have your exact character design laid out."
5. **Prop sheets** for any object swapped into the scene (grenade, weapon): upload a reference of the target object and the character sheet, and ask for a prop sheet in the same style (verbatim below). These become Seedance references so the objects get swapped.
6. **Claude**: drop in the original video, character references and location references. Describe the scene and ask for a Seedance 2.5 prompt (verbatim below).
7. **Seedance 2.5 in Artcraft**: Video section. Upload **all references**, paste the prompt, set length to **original + 1 s**, test at 720p or lower, and generate.
8. **Iterate in the same Claude chat**: describe what went wrong, get a revised prompt, regenerate. Rourke went through at least 7 attempts:
   - Attempt 1: head explosion worked and clothing changed, but **wrong weapon**, and the zombies in the background weren't moving toward him.
   - Attempt 2: zombies moving more, but the weapon shot the wrong place and **the grenade wasn't swapped in**.
   - Attempts 3–4: the gun changes between generations, the grenade is still missing, the zombies run with more pace.
   - Attempts 5–7: added explicit beats ("the subject clicks the detonator with his thumb", "the moment he ducks down, the explosion detonates behind him"). This produced good shots, e.g. a zombie flying toward the screen.
9. **Post**: once a generation is "perfect", colour grade it and add graphics or effects in any editor.

### Prompts (verbatim)
- Prop sheet: **"create me a prop sheet in the same style as this character sheet that has all the angles showing of this grenade"**.
- Claude request: ask it **"to make you a Seedance 2.5 prompt with these changes added to the original video."**
- Iteration message to Claude: **"Okay, Claude, I need you to go back in there and fix like I need the zombies to be running towards me, take our original prompt, but you know, change it."**
- Beat-level additions that improved the result: **"the subject clicks the detonator with his thumb"**; **"the moment he ducks down, the explosion detonates behind him."**
- **Gore/blood workaround wording**: **"thick, bright red paint, a stylized practical prop, paintball, no wounds, no injuries, no gore."** In Rourke's words: "if you're describing it as thick, red, bright paint, then it actually works."

### Rules of thumb
- **+1 s length rule**: "if you do it the same length, it's going to condense and squish your video. Some of the movements might be slightly off, but if you generate a video that's 1 second longer, then you're going to get better outputs."
- Respect the 30 s cap: keep source takes ≤29 s.
- Make a sheet for every character *and* every swapped prop. Unswapped props (the grenade without a proper reference/prompt beat) tend not to appear. (inference from attempts 1–4)
- Add precise, ordered action beats (who does what, when) when the model misses actions.
- Iterate in **one Claude chat** so the context accumulates.
- Film locations close to the target look. AI is for modest changes.

### Failure modes and fixes
- Wrong weapon or prop: prop sheet plus prompt iteration. It still varied between takes.
- Extras not doing the intended action (zombies not advancing): explicit direction via Claude.
- A missing swapped object (grenade): more explicit beats (detonator, explosion timing).
- Content filter on blood: the paint/paintball/"no gore" wording.

### Generations, selection, cost, time
- Each generation was about 30 s long and cost **about $25**. **Total project cost: $525** (about 21 generations at $25, inference). Rourke has done video-to-video productions costing **over $1,000** in generations. "It is expensive. It is faster than traditional, but it is not as fast as people think… just one button click." Compared with "tens of thousands" for makeup artists, extras, locations and VFX done traditionally.

---

## 5. How To Create Ultra-Realistic AI Lip Sync Videos (InfiniteTalk AI Tutorial)
URL: https://www.youtube.com/watch?v=2gwF7ZxUdmU

**What it teaches:** A dialogue workflow: generate the performance video first (with camera motion, gestures and a **closed mouth**) in Midjourney, then lip-sync your own recorded or chosen audio onto it with InfiniteTalk video-to-video. Covers audio-length rules, J-cuts to hide weak sync, and upscaling with Topaz Astra.

### Tools/models
- **InfiniteTalk AI**: lip sync. Two modes:
  - **Image-to-video** (image + audio + optional prompt: "describe what you want the character to express or do").
  - **Video-to-video** (video + audio, prompt optional).
  - Resolution **480p or 720p** (Rourke picks 720 "because I'm focused on quality"). Videos **up to 2 minutes**. Audio formats **MP3, WAV, M4A**.
  - Rourke bought the **Pro subscription** and spent **about $50** testing. "Very cost intensive."
  - Strength: the character "acting out these lines", e.g. leaning in and animating to match the words' emotion. V2V "adjusts your facial expressions… to deliver the correct tone".
- **Competitors** (image + audio lip sync): **HeyGen Avatar 4.1** and **Dreamina OmniHuman 1.5**. Their open problem is hand gestures. Rourke thinks OmniHuman 1.5 gives more realistic photo-to-video lip sync than InfiniteTalk I2V. **Google Veo 3** has great lip sync "but it wouldn't be your voice" (no control over the audio input, at the time).
- **Midjourney**:
  - Images with **Omni Reference** (face photo). **Strength slider "about 150"**. You need "a lot of different generations… to just get one that ends up looking like you".
  - Video via **"Animate manually"**, which uses the image as the start frame plus a prompt and makes about 5.2 s clips (4 outputs).
  - **"Extend video" → "low motion"** adds about 4 s per extension.
  - **Download "for social media"** to get the highest resolution, **1080p**.
- **Topaz Labs Astra**: upscaling. **Precise upscale** (control and fidelity, choose 1080p or 4K) vs **Creative upscale** (guesses new pixels). Frame rate selectable **up to 120 fps** for slow motion.
- **Premiere Pro**: Rourke recorded their own dialogue audio there. J-cuts are done in editing.

### Workflow
**A. Image-to-video (baseline)**
1. Midjourney image with Omni Reference of Rourke's face, strength about 150. Generate many and pick the most like Rourke.
2. InfiniteTalk, Image to video. Upload the image and audio, choose 720p, and write an action/emotion prompt.
3. Result: "relatively good job" on lip sync but not perfect.

**B. Video-to-video (Rourke's preferred dialogue method)**
1. In Midjourney, generate several **videos** of the action (e.g. gun up to the eye, looking down the scope) and pick one.
2. InfiniteTalk, Video to video. Upload the video and the same audio, choose 720p, no prompt needed.
3. **Output length = audio length.** A 5 s Midjourney video came out at 2 s because the audio was 2 s. Fix: make the audio as long as the video you want (pad with silence: "you can add in and just leave it as complete like a complete pause right afterwards"). With 5 s of audio, the first half's sync was weak and the second half good, which a J-cut can hide.
4. A clip where **the gun covers Rourke's mouth** gave a *better* result. The cheeks kept moving behind the scope: "super believable for storytelling."

**C. Long dialogue scene with camera motion (car phone call)**
1. Midjourney stills of Rourke in a car from a face reference. They rejected the ones looking at camera and picked one looking away with "warm temperature lighting".
2. I2V test with a 13 s acted audio clip and the prompt "a man on the phone in the car… visibly frustrated" ("frustrated was the key word"). The acting was "okay" but "this is actually not a good generation. I would never use this in any project."
3. Instead: Midjourney, **Animate manually** with a prompt for **handheld camera, looking out the windscreen, listening, mouth closed** (verbatim below). Pick 1 of the 4 outputs. The chosen one had some eyebrow raising, which Rourke worried would carry into the final output.
4. **Extend → low motion** repeatedly: 5.2 s → 9 s → 12.9 s → 16.7 s. The video must be **at least as long as the audio** (13 s).
5. Download "for social media" (1080p).
6. InfiniteTalk V2V with the 16 s video and 13 s audio, 720p, prompt left blank ("I wanted it to figure it out for itself"). Result: "I thought that was amazing… gamechanging".
7. Critique: lip sync is about **5.5–6/10**. Too much mouth movement on "bye bye" at the end. **The start and end of clips sync worse than the middle.** Fix with **J-cuts**: start the audio over a preceding shot (e.g. an aerial establishing shot of the traffic) and cut to the face once the sync is good.
8. Untested (result not shown): a clip where Rourke's face turns away mid-line, with audio recorded in Premiere Pro.
9. **Upscale** the chosen clip in Topaz Astra. It cleaned up "pixel hallucination", dusty pixels and hat detail, but **skin texture is lost** ("slightly more plasticky"). Converting to **60 fps was "a mistake"** because it smoothed away the handheld rawness. Keep the native **25 fps** and use precise upscale at 1080p. Rendering had taken over **1 hour** without finishing.

### Prompts (verbatim)
- Midjourney Omni-Reference image: **"the man in the reference photo is wearing a beige Vans hat with a green brim… he is crouched down behind a World War II bunker… and it's a close-up of his face. He is paintballing and holds a paintball gun and he is muddy."**
- InfiniteTalk I2V action prompt (paraphrased in the video): lift the barrel up to their eye, "maybe close one of the eyes and look down the barrel and deliver these lines". Also tried: **"it's cold environment. So as he breathes out condensation comes out from his mouth."**
- Dialogue line: "Easy does it now."
- I2V car prompt: **"a man on the phone in the car"** + **"visibly frustrated"**.
- Midjourney Animate-manually prompt as dictated: **"a man is on the phone in a car. The camera movement is handheld… the man is looking straight out the front of the car… he is not talking, but he is listening to someone on the phone. His mouth stays closed."** ("his mouth stays closed is very important").
- The actual prompt used: **"The man is in the passenger seat of a vehicle that is driving down a highway. The camera is handheld and the man looks out the front of the car. He is holding a phone to his ear and his lips are not moving. He looks blankly out the front of the car."**
- Why handheld: "handheld camera movement implies that it's just a cameraman who's sat in the seat next to him… we're going to get like the bumps… natural motion".

### Rules of thumb
- **Generate motion first, lip-sync second.** Prompt the base video with a closed, non-talking mouth so the lip-sync model has a clean canvas. You control the camera move, background action, gaze and gestures up front.
- **Audio length drives output length.** Video length must be ≥ audio. Pad audio with silence to keep the full video.
- Sync is weakest at clip heads and tails: plan **J-cuts** (audio leads the picture).
- An occluded mouth (prop in front) can *help* believability.
- "It just needs to be believable enough… a fine line… where things are good but not great."
- **Shot length for dialogue: about 12 s** before cutting to another angle, made by regenerating the angle in Midjourney or with Nano Banana, then animating and lip-syncing it. Real shows rarely hold a 20 s uncut dialogue shot. For more than about 20 s of uncut dialogue you'd need I2V, since video generators top out around 18 s (Midjourney via extensions).
- Use your own voice (recorded) for control. That's the advantage over Veo 3.
- Upscale: precise, 1080p, keep the native frame rate, and watch for skin smoothing.

### Failure modes and fixes
- Background objects moving at random (paper on the desk moved as if picked up): an artifact. No fix given.
- Output truncated to audio length: lengthen or pad the audio.
- Weak sync at start or end: J-cut.
- Over-animated mouth on short words ("bye bye"): accept it or cut around it.
- I2V performance unusable for an emotional car scene: switch to the V2V pipeline.
- Upscale skin smoothing or 60 fps smoothing: keep 25 fps and use precise mode.

### Generations, selection, cost, time
- About $50 spent on InfiniteTalk Pro. Midjourney: 4 video outputs per run, pick 1. 3 extensions to reach 16.7 s. Many Omni-Reference image generations to get one that looks like Rourke. Topaz render over 1 h.

---

## 6. How to Swap Anyone Into Any Video With AI (Higgsfield Genjutsu)
URL: https://www.youtube.com/watch?v=dT55XcSCqxc

**What it teaches:** Using Higgsfield **Genjutsu** (video-to-video swap, "effectively using Seedance") to change the character's outfit or identity, the location and the product in one real take while keeping its motion and timing. Then multiplying one ad into localised variants for A/B testing. The transcript cuts off at the cost breakdown.

### Tools/models
- **Higgsfield Genjutsu**: upload the original video plus references. "Same movement, the same timing, just multiple things swapped": clothing, characters, products, lighting, background. Works "even if there's crazy motion graphics on the videos". It "is effectively using Seedance… a very expensive video model". The per-second cost at 1080p was shown on screen and is not in the captions.
- **GPT Image 2** on Higgsfield, for character, prop and product sheets: "hands down the most effective image model and realistic so you don't get those plasticky skin textures".
- **Claude**: describes location references for Midjourney and writes variant character prompts.
- **Midjourney**: location plates (4 outputs per run).
- **Google Images / Google Shopping**: location and product references.
- **ElevenLabs voice changer**: change the voice of swapped presenters using the original dialogue.

### Workflow
1. **Film the original** on phone or camera. Tips: **keep the camera steady**, **keep the face clearly visible**, and **hold the product up in front of the camera** so it can be swapped later.
2. **Character sheet**: screenshot your face from the video. In Higgsfield Image with GPT Image 2, describe the new outfit (e.g. "navy pinstripe, double breasted suit, red tie"), with **front, side, back, and close-up** views. Rourke's template sheet (in the description) is the structural reference.
3. **Genjutsu pass 1 (outfit)**: upload the original video and the new sheet, prompt (verbatim below), generate.
4. **Location plate**: search Google Images (e.g. "Wolf of Wall Street office") and save a still. Upload it to Claude and ask for a Midjourney prompt inspired by it (verbatim below). Paste into Midjourney, pick 1 of the 4, and reprompt until happy.
5. **Genjutsu pass 2 (location)**: upload the *pass-1 output* (the suit video) and the new office image, prompt (verbatim below). This chains passes.
6. **Product sheet**: from Google Images or Shopping (e.g. "whey protein chocolate"), collect **multiple angles: front, side, back, top-down, label close-ups**. "One screenshot isn't enough." Upload them all to Higgsfield with GPT Image 2 plus a character or prop sheet as a *style* reference to get a product sheet. Then use Genjutsu to swap it in place of the held object (an empty jar became a whey tub).
7. **Batch variants for A/B tests**: attach your own character sheet in Claude and ask for **four GPT Image 2 prompts in the same style** for new presenters, e.g. "two women… two men, one Spanish, one Chinese, one Indian, one African, whatever the market". Generate each sheet in Higgsfield with your sheet as reference, then run Genjutsu on the original ad once per presenter. "Same take, same version, but just tailored to each market." Do the same for product flavours and variants.
8. **Voice**: upload the original dialogue to ElevenLabs' voice changer to match each new presenter.

### Prompts (verbatim)
- Outfit description for the sheet: **"navy pinstripe, double breasted suit, red tie"**. Views: "front, side, back, and closeup".
- Genjutsu outfit swap: **"keep the man the same. Change his outfit to match the character sheet."**
- Claude location description: **"write me a Midjourney prompt inspired by the look and feel of this image."**
- Genjutsu location swap: **"swap the location inside this scene"** / **"keep the man and his movement the same but change the location."**
- Claude for variants (paraphrased): four GPT Image 2 prompts "in the same style as the original character sheet" for two women and two men of the target ethnicities and markets.

### Rules of thumb
- Character sheet = "a version of you from all sides… front, the back, the side, the close-up of the face" so Seedance/Genjutsu has full context.
- "The quality of the reference is really really important."
- **Don't reuse copyrighted images directly.** Have Claude describe them, then regenerate in Midjourney ("that is a simple copyright breach… use that image as inspiration").
- Products need **multi-angle** references compiled into one product sheet.
- Prompts in swap tools state what stays fixed ("keep the man/movement the same") and what changes.
- Chain swaps one variable per pass: outfit, then location, then product.
- "Volume is truly the new play for creatives": one winning ad becomes many variants (presenter, product, background, lighting) for Meta A/B tests.

### Failure modes and fixes
- None shown on screen. (The quality caveat is the cost: Seedance-based and expensive.)

### Generations, selection, cost, time
- Midjourney: pick 1 of 4, reprompt as needed. Genjutsu cost per second at 1080p was on screen only, so not captured. Called "very expensive".

---

## Cross-video patterns

1. **The character sheet is the main consistency mechanism** (videos 2, 3, 4, 6). A multi-view sheet (front, side, back, face close-up, details) is made with **GPT Image 2** using **Rourke's template sheet as a structural/style reference**, from a screenshot of the real person or an inspiration image, with all wardrobe and appearance changes written in *before* lock-in. Settings quoted: **16:9, 2K, 3 outputs**. Prompt shape: "Create me a character sheet for this character, [one-line identity + wardrobe]" + details.
2. **Prop and product sheets in the same style as the character sheet** (videos 2, 4, 6). Any object that must appear or be swapped gets its own multi-angle sheet. Objects without one (or without an explicit action beat) tend not to appear.
3. **The "ingredients" model for Seedance 2.5**: source video (if V2V) + character sheet(s) + prop sheet(s) + location plate + style frame + audio reference, *all* uploaded as references. The same files are also uploaded to **Claude**, which writes the Seedance prompt. "The higher the quality of our ingredients, the higher quality our output."
4. **Claude as prompt writer and fixer** (videos 2, 3, 4, 6). Upload the media, describe the intent (timecodes → angles; action + exact dialogue; scene changes), and ask "write me a Seedance 2.5 prompt…". Rourke uses their own Claude skill (one free version for camera angles and ElevenLabs voices, one paid Seedance skill full of cinematic terminology), but says plain Claude works. **Iterate in the same chat**: describe the failure, get a revised prompt. When the audio or video changes, re-upload the new file so the prompt matches it.
5. **Duration = source + 1 s** for Seedance 2.5 V2V (videos 2, 4), to avoid "squished/suffocated" motion. Seedance 2.5 max is 30 s, so source takes should be ≤29 s.
6. **Test cheap, finish high**: experiment at **480p/720p**, final at **1080p** (videos 3, 4). Always lock the aspect ratio (16:9 in practice).
7. **Rerolls are normal and budgeted**: 3–4 generations per sequence (video 2); attempt 3 got the angle (video 2); 7+ attempts for the zombie scene (video 4); 2 resolutions in parallel per prompt (video 3). **Selection = keep the best segments from several takes and stitch them** (Premiere Scene Edit Detection). Cost reality: **about $25 per 30 s Seedance generation, $525 for one V2V scene, >$1,000 on others**. Seedance/Genjutsu are "very expensive".
8. **Real footage as the motion driver** (videos 2, 4, 6): film the base take yourself (steady camera, face visible, stand-in props held to camera, locations resembling the target, more people for interaction), then restyle, re-angle or swap with AI. **Change one layer per pass** and feed each output into the next pass (angles → outfit + grade → background; outfit → location → product).
9. **Style via language, not copied frames** (videos 2, 6): take a ShotDeck/Google still, have Claude describe its look, grade, camera body and lens as a prompt, then regenerate the style frame or location (GPT Image 2 / Midjourney). Stated reason: copyright.
10. **Explicit, ordered action beats fix missed actions** (videos 3, 4, 5): "the subject clicks the detonator with his thumb", "the moment he ducks down, the explosion detonates behind him", "His mouth stays closed". Describe the camera's *view*, not a camera object (video 1).
11. **Voice consistency** (videos 3, 5, 6): design the voice from the character (Claude writes an ElevenLabs Voice Design prompt from accent, age, pace, loudness, confidence and background, ≤500 characters), or clone (10 s instant; up to 30 min professional, including whispers and shouts). Feed Seedance either **exact TTS lines** (v4, [bracket] emotion tags, audio-effects matched to the space) or a **phonetic-pangram voice sample** ("a character sheet but for a voice") and let the prompt carry the dialogue. Ambient sound (wind, helicopter, kids) can be prompted in Seedance without breaking the voice. For lip sync, own-voice audio drives the length of the output.
12. **Likeness of real faces** (videos 1, 5): reference/training quality and variety (close-up, half, distance shots; no single-angle bias) decide likeness. Wardrobe in references leaks into outputs. Use a **hero image** as the anchor for further angles in a scene. Spam generations and pick the closest.
13. **Editing tricks to hide model weaknesses** (videos 2, 5): intercut AI angles with the original footage; **J-cuts** to hide weak lip sync at clip heads and tails; cut dialogue to about 12 s per angle. Then colour grade, add graphics and VFX, and upscale (Topaz precise, 1080p, native fps; watch for plastic skin).
14. **Recurring quality complaint: plastic, over-smooth skin** (Higgsfield Soul, Ideogram's non-face areas, Topaz upscale). GPT Image 2 is chosen for sheets specifically to avoid it.
