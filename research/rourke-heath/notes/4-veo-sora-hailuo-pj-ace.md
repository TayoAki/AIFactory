# Notes D: Veo 3.1, Hailuo 2.3, Sora 2, PJ Ace (Veo 3 ads)

Source: auto-captions, so names are garbled. Normalised here: "Higsfield" → Higgsfield; "Clling/Cling" → Kling; "Cadream / Seamream / Cream" → Seedream (inference); "Hal Luo / Haluo / Halo / Hello Luo" → Hailuo; "Koshi / Calci / Cali" → Kalshi (inference); "Hawkston" → Hawkstone; "SVX" → SFX; "Whisper Flow" → Wispr Flow (inference); "Pupperman / pepperon" → probably PJ Ace's "Puppramin" spec ad (inference).

---

## 1. Master Google VEO 3.1: AI Video Generation, Storytelling & Ad Creation Guide
URL: https://www.youtube.com/watch?v=O8-vsMM8hSI

**What it teaches:** Veo 3.1's three new features on Higgsfield: "Ingredients" (up to 3 reference images combined into one video), first + last frame (with audio), and Higgsfield's "multi-shot mode". It also shows a 360° spin trick in Kling 2.5 for getting reference images of a character from every angle.

### Tools / models
- **Google Veo 3.1 (via Higgsfield, Video tab):**
  - **Frames:** upload a start frame and an end frame, or only a first frame for plain image-to-video. The AI "connects the dots" between them. Rourke says its advantage over Kling 2.1 first/last frame is that Veo 3.1 adds **audio and sound design** on first/last frame clips.
  - **Ingredients:** "up to three reference photos which you can combine together to create a single video", e.g. character + location + product. "It doesn't matter about the aspect ratio of your image."
  - **Multi-shot mode (Higgsfield feature):** "splits your prompt into scenes and adds camera cuts". It runs a back-end prompt enhancer that rewrites your prompt into a timecoded shot list. There is also a separate **Enhance** toggle.
  - **Resolution:** 720p by default, with a 1080p option. Rourke says the 1080p option "is just upscaling it inside of the Google V3.1 model" and that this can "wash out a lot of the skin detail and it'll give you that plasticky look." Clip length is 8 seconds (from the enhanced prompt, "An 8second cinematic video").
  - **Access:** Higgsfield offered "unlimited generations for the first week of release", only on some subscriptions, plus unlimited image generation.
- **Seedream (spoken as "Cadream"/"Seamream"):** Rourke's favourite image model "because of just how good it is at actually creating 4K imagery… high crisp high resolution images". Used for the character design and the full-body shot.
- **Higgsfield Soul:** Higgsfield's own image model, tried for character concepts.
- **Nano Banana (Google):** used for the location (car interior) and for product images. "When you're uploading images of specific products which might have text on it… Nano Banana is probably your best model." Rourke warns its output is low resolution, "roughly 1,000 by 1,000" (about 1 megapixel).
- **Kling 2.5:** used for the 360° character spin, as a 10-second generation.
- **Kling 2.1:** named as a competitor that already does first/last frame "very successfully".
- **LLMs (Gemini, Claude, ChatGPT, "whichever one you have a subscription to"):** used to write a first/last-frame prompt optimised for Veo 3.1.

### Workflow A: multi-shot text/image-to-video
1. Write a plain prompt. Rourke's test prompt: "a man who is working on cleaning an engine inside of a car. The camera cuts to a closeup of him wiping the sweat off of his brow. He then says, 'Damn, this is a hard day's work.'"
2. Attach a reference photo made in Seedream (4K) and turn multi-shot on.
3. The generation errored. **Fix: remove the word "Damn".** "A lot of the time the generations actually end up getting blocked" when characters swear.
4. The enhancer rewrote the prompt (verbatim as read out, Rourke's "X, Y, and Zed" stands for omitted detail): "An 8second cinematic video with seamless cuts and steady camera work. 0 to 2 seconds medium shot on a man leaning over the hood of the Land Rover. [details] 2 to 3 seconds, quick cut to a closeup of his face. 3 to 5 seconds, slow zoom on his face. 5 to 7 seconds, medium shot, pulls back out. 7 to 8 seconds, final shot lingers on the Land Rover badge on the engine cover."
5. Result: the 5-shot plan came out as **3 shots** in the 8 seconds. Prompt coherence was "pretty accurate", but Rourke expected more cuts.

### Workflow B: consistent character via "Ingredients"
1. **Design the character** in the image tab, running several image models (Higgsfield Soul, Seedream and others) on the prompt: "their head is a television screen and they're wearing abstract clothing on a white background." Pick the best result (Rourke picked Seedream's for its crisp detail).
2. **Get a full-body sheet:** in Seedream, upload the chosen image and prompt "generate me a full body shot of this character on a white background." Rourke notes that for client work they "would probably go into much more detail on the character."
3. **360° spin for angles (the "expert level tip"):** in Kling 2.5, upload the full-body image. Prompt: "the character spins on a full 360. So we see all angles of the character. He moves around in a full rotation." Use a 10-second generation. Pause the video and screenshot any angle (side profile, back) to use as reference images later.
4. **Design the location** with several image models and pick the best. Prompt: "an image of a car and the camera is positioned outside of the front of the windshield and it's looking into the car so we can see the passenger seat and the driver's seat and there is nobody driving the car. So the car is empty and it is nighttime… and we can just about see inside the car." Nano Banana "did a pretty bang-up job". Rourke downloaded two candidates.
5. **Get the product image:** a web image of a white iPhone ("going to provide a bit of contrast").
6. **Run Veo 3.1 Ingredients** with all three images (character, location, product). Prompt: "the character who has the TV as the head is sat inside the car and he is driving the car. He has one hand on the wheel and he's holding an iPhone up to his ear and he is talking. And as he is talking, the light on the TV monitor flickers to visually represent each time he's talking. And he's in a heated debate with his girlfriend on the phone. And in the background, we can hear his girlfriend talking on the phone and then he's replying to his girlfriend and he's getting frustrated." Rourke generated at both 720p and 1080p to compare.
7. **Result:** "Google V3.1 refused to generate someone who was on the phone and behind the driver's wheel." This is a safety block on the content, not a technical failure.

### Workflow C: product transition with first + last frame (marketing)
1. **Get a product image:** a Kellogg's cereal box from the web, checked for being "big enough" in resolution.
2. **Make the frames** in Nano Banana with the product as reference. Prompt: "on a black hue background with slight tint of orange, I would like you to add this product floating in space… and give it a 3D depth environment." Aspect ratio: **portrait**, "as though we're creating something for social media". Rourke generated **8 images** and downloaded 2: a close-up, and one with orange particles.
3. **Veo 3.1 Frames:** first frame = close-up, end frame = particle shot. Prompt: "The cereal is floating in the air, and the camera slowly moves around the box. The box slants ever so slightly as it's floating in the air and orange particles starts to circle around the box showcasing a cool product transition shot."
4. **"Make sure you have enhance off and also multi-shot off otherwise it will change your prompt."**
5. **Alternative (LLM-written prompt):** upload both frames to an LLM and ask: "write me a simple first and last frame transition shot between the close-up image of the cereal box to the last frame which has the orange particles swirling around it. In between these two frames, I would like to have the product floating in the air. And I would like these orange particles to circle around the box, creating a very cool transition. Can you write me a prompt that's optimized for Google V3.1?" Paste the result into Veo.
6. **Result:** the product rotates, then the transition effect plays. Rourke calls it "very very basic… generated in no time at all."

### Prompt patterns
- Plain natural-language prompts; dialogue goes inline: "He then says, '…'".
- **Manual cut without multi-shot:** write "the camera cuts to a side profile of the character talking on the phone" in the prompt, and "it will generate that cut maybe halfway through the video for you."
- **Timecoded shot list** (what the multi-shot enhancer produces): `[length] cinematic video with seamless cuts and steady camera work. 0–2s [shot size + action]. 2–3s quick cut to [shot]. 3–5s [camera move]. 5–7s [shot]. 7–8s final shot lingers on [detail].`
- **Ingredients prompt:** refer to each ingredient by its visual description ("the character who has the TV as the head", "the car", "an iPhone"), then give action, a visual cue for speech (the screen flickers when he talks), off-screen audio (the girlfriend audible on the phone) and emotion ("getting frustrated").
- **First/last frame prompt:** describe the motion between the frames: subject behaviour, camera move ("camera slowly moves around the box"), and the added effect (particles circling).

### Rules of thumb
- **Feed video models crisp, high-resolution images** (upscaled or highly detailed). Veo 3 "often smoothed out the skin and… adjust[ed] the coloring". Low-res images (e.g. raw ~1 MP Nano Banana output) "only give you poor outputs".
- **Avoid the 1080p option** for human/skin shots: it is an internal upscale from 720p that can make them look plastic (Rourke's advice for a cinematic look).
- Prompt enhancer and multi-shot "can add in things that you don't want". Turn them off when you need exact control, and always for first/last frame.
- Generate each asset with several image models and pick the best one as the reference.
- Rourke calls Veo 3.1 prompt coherence "significantly better" than Veo 3's, with improved voices (Veo 3 gave "really tiny voice outputs").

### Failure modes → fixes
- Swear word ("Damn") blocks the generation → remove it.
- Phone use while driving refused → no fix shown (inference: change the action).
- Multi-shot planned 5 shots but delivered 3 → no fix shown; accepted.
- Enhancer adds unwanted content → turn off enhance and multi-shot, and write cuts yourself.
- 1080p washes out skin → stay at 720p (implied) and feed high-resolution inputs.

### Generations / cost / time
- Multiple image models run per asset; 8 product images per batch; character and location each picked from several candidates.
- Video was basically a single take per test, plus one 720p vs 1080p comparison. Cost covered by Higgsfield's unlimited launch week.

---

## 2. Hailuo AI Video Masterclass: From Beginner to Pro (Full Guide 2.3)
URL: https://www.youtube.com/watch?v=BnwcL1mhoPY

**What it teaches:** Hailuo 2.3's strengths (complex body motion, keeping the start frame's colour and lighting) and weaknesses (slow-motion default, sport physics, weak first/last frame), plus a key rule: **don't start an image-to-video in the middle of an action**. Start frames came from Nano Banana Pro and prompts from a custom GPT (not shown in this part).

### Tools / models
- **Hailuo 2.3 (Chinese model, "competes with models like Kling"):**
  - Durations: **6 s or 10 s**. Resolutions: **1080p or 768p**. "You cannot generate 10-second long videos in 1080p" on 2.3.
  - Two tiers: a quality version (Rourke used this for everything) and "a slightly cheaper version".
  - **No first/last frame on 2.3.** The UI says "switch to Hailuo 2.0 for first and last frame function".
- **Hailuo 2.0:** has first/last frame, but it is "nowhere near as good as Kling 2.5 first and last frame… I wouldn't rely on the first and last frame integration feature with Hailuo at any point."
- **Hailuo templates:** VFX templates, some with sound design.
  - Example: "Upload a character photo and enter a film/TV scene that you would like to be placed into" (Rourke entered "Friends TV show"). Cost: **69 credits**.
  - Runs an **agentic workflow**: an LLM creates a first-frame image of the scene with you in it, then a last frame, then the video between them.
  - One template output was **15 seconds** made of 3 stitched clips: "it generated these frames… prompted in between all three of those frames and done the editing as well."
- **Pricing:** Pro plan **$34** (with a Black Friday discount), sold monthly, quarterly or yearly. After "about 6 hours" of generating they still had **half their credits left**. The plan page says "roughly around 375 videos", but fewer at 1080p. Rourke recommends going straight to Pro if you're serious.
- **Google Nano Banana Pro:** made all their start frames, at **2K resolution**. It accepts **up to six reference images**.
- **Custom GPT:** wrote Rourke's Hailuo prompts (Rourke says they will share it; not shown here).
- **Adobe Premiere Pro / CapCut:** used to speed up clips and speed-ramp in post.
- **Google Flow / Veo 3:** shown as a contrast for colour shift.
- **Kling 2.5:** named as better for first/last frame.

### Template agent instructions (verbatim, as read off screen)
"Step one create a simple description about the person's characteristics based on the provided image. Step two, generate an image where the person in the reference photo appears in a memorable scene from a popular TV show. The image should blend naturally… lastly, create a video where the described person tears open a rift in space and falls into the scene. The character in the scene reacts with surprise leading into the final frame of the generated image."

This is a reusable agent pattern: describe the subject → generate the first frame → generate the last frame from the first frame's context → write the transition video (inference: a useful template for an app).

### Workflow (image → video with Hailuo)
1. **Generate the start frame** in Nano Banana Pro (2K). Give it **multiple reference angles of the person**: "a front-facing image and a side profile image and potentially… a three-quarter kind of angle". This "will help you get more dynamic shots from different angles and overall improve the consistency." With only a front reference, the likeness was off ("That is not my nose and nor are those my eyes").
2. **Inspect the start frame before animating.** One frame had a Vans hat clipping through a helmet: "I definitely could have regenerated that until I got a better one."
3. **Make sure the start frame shows the moment before the action**, not the middle of it (see rules).
4. **Write the prompt with the custom GPT**, upload the frame to Hailuo 2.3 (quality), and pick the duration and resolution (6 s at 1080p, or 10 s at 768p).
5. **Review and "mine out" the usable segments**: trim to the part that works.
6. **Post:** if the clip came out in slow motion, speed it up or speed-ramp it in Premiere/CapCut until it looks real-time, then export.

### Example prompts
- Parkour (verbatim, the best physics result): "a highly realistic parkour athlete sprinting at full speed towards a concrete wall, planting one foot, running three steps up to the wall, then performing a backwards gainer flip, and landing cleanly on the rooftop edge. Dynamic full body physics, realistic momentum transfer, accurate foot friction, muscle tension, and midpoint rotation, wide-angle camera action, smooth motion, [etc.]". Rourke calls the tail "a bunch of buzzwords". The result had correct shadows, hood and jump physics, and a solid backflip and landing; only the feet were off, and the jacket edges were slightly off.
- Orb/portal (paraphrased by Rourke): "I threw the orb into the air. It created a portal and I looked up in amazement and the light was reflecting off of my face." Rourke was "very happy" with it.
- Camera orbit + zoom on a shocked face (paraphrased): a poor result, "lost… coloring and the detail in my face… the life in my eyes is kind of gone."
- Skateboarding: the board went backwards. Adding "it moves forwards" made "my body just flip in lots of different directions."

### Rules of thumb
- **Never start an image-to-video in the middle of an action.** "The start frame… is in the middle of an action shot… the AI video generator has to try and figure out contextually what speed should I be playing this video at… it's like information overload." "If you generate the before-the-action start shot, you can prompt it to then go into the action right after." Example: start before the dribble, then prompt dribble → dunk. Rourke saw "this trend… continues" (it also broke a badminton shot).
- **Hailuo keeps the start frame's colour and lighting** ("no lighting change whatsoever… super consistent to the artistic integrity of the AI image"). Veo 3 / Flow image-to-video "every time" shifts colour on the first frames: more contrast, darker, losing a muted grade.
- **Slow-motion default:** Hailuo often renders at "0.75 speed or 0.6 speed" without being asked. Speeding it up in post works **when nothing in the background moves at a separate speed** (shallow depth of field, blurred background). In Kling slow-mo, "the subject is slowed down, but the background is still moving in normal speed". Speeding that up makes the background race, so it doesn't work.
- **Hailuo is best for complex human motion** (dance, backflips, parkour). A dance clip had a correct mirror reflection and "camera movement looks super real".
- Sports with props/balls (football with Messi, tennis, badminton) are glitchy: "the training data isn't quite there". Use only mined fragments.
- Don't believe the homepage showcase; judge a model by your own generations.
- Know when to stop: "I'm probably actually ending up going further down a rabbit hole here than I want to. Let's just move on."

### Failure modes → fixes
| Failure | Fix |
|---|---|
| Likeness drift from a single front-facing reference | Give 3 angles (front, side, three-quarter); Nano Banana Pro takes up to 6 refs |
| Slow-motion output | Speed up / speed-ramp in post; only works on a static or blurred background |
| Physics breaks in a mid-action start frame | Start frame before the action, prompt into the action |
| Object clipping in the start frame (hat through helmet) | Regenerate the image before animating |
| Glitchy sports or long clips | Mine usable sub-segments. Rourke's better sports result was a 6 s 1080p clip after a glitchy 10 s one ("shorter is better" is an inference) |
| Template output: an actor walks through the sofa | No fix; accepted as a flaw |
| First/last frame morphing on Hailuo 2.0 | Use Kling 2.5 for first/last frame instead |
| Direction wrong (skateboard going backwards) | Prompting "moves forwards" made it worse → abandon and move on |
| Gore/graphic content | Hailuo is said to be "very unrestricted" on gore, but it didn't render a shooting. It still gave cinematic shots worth mining |

### Generations / cost / time
- About 6 hours of testing used about half of a $34 Pro plan.
- Multiple attempts per concept: sports 2–3 attempts, skateboarding "a couple of variations".
- Videos "take quite a while… to load".
- Template video: 69 credits.

---

## 3. Sora 2: AI Beginner To Advanced Tutorial (Watch All)
URL: https://www.youtube.com/watch?v=8gB0loMV-OQ

**What it teaches:** using Sora 2 for multi-shot ads and showcase videos (real estate, products, beer), using "timeline prompting" built by a custom GPT and a community "structured cinematic" prompt format, plus iterating for consistency, removing music for stitching, fixing content violations, and removing watermarks.

### Tools / models / settings
- **Sora 2 (sora.com app):**
  - **Free tier: 100 generations per 24 hours.**
  - Requires a ChatGPT account login and an **invite code**. Outside the US Rourke uses a **VPN** (NordVPN).
  - **Pro subscription: $200/month.** In settings: duration up to **15 s**; quality **High = 1080p**; orientation portrait or landscape. The default output is **720p**.
  - "Each time you… refresh the page, it will default you to the standard version", so re-select High and 15 s every time.
  - The site is buggy: it crashes, freezes and shows "Something went wrong" (retrying worked). It has a lot of traffic.
  - Generations take a long time and can end in a **content violation** after you've waited.
  - Drafts are under the profile picture → Drafts.
  - Output carries a **moving watermark**.
  - **Cameo:** tag @someone to put a specific real person into the video (e.g. Sam Altman's public cameo or their own). Creating your own cameo needs the phone app and an American Apple/iTunes account. Other people's cameos can be used on desktop.
  - Pro has a larger prompt character limit than free.
- **Sora 2 via Higgsfield (Video → Sora 2):**
  - Prompt plus image upload. Doesn't support human faces in uploads, but product or location references are adhered to.
  - "Unlimited generations… under the pro subscription"; **up to 12 s**; wide or portrait.
  - No watermark (also true on **Freepik**). Slower queue than sora.com. No cameo feature.
- **Custom GPT ("prompting GPT"):** Rourke's free GPT that turns a one-line idea into a Sora 2 timeline prompt (named that way because "Sora 2" was trademarked).
- **ChatGPT (regular):** fixes violations, iterates on prompts, converts the community prompt structure.
- **Wispr Flow (speech-to-text):** about $15/month; "131 words per minute".
- **Watermark removal:** a site Rourke calls "enhancer" ("Enhancor" — inference) → "content-aware inpainting", about **15 minutes per video**. **Premiere Pro** is used to build a custom mask.
- **ElevenLabs:** mentioned as what people used to replace Veo 3's voices. Rourke says Sora 2's voiceover "doesn't sound AI".
- **Nano Banana:** suggested for generating multiple angles and close-ups of a scene for better showcases.

### Key concept: Sora 2 vs Veo 3 cuts
- Sora 2 adds its own cuts: "you could simply write in a property walkthrough video and… upload an image of the property and it would add in a real estate agent… close-up shots, macro shots, different angle shots, low angle, top view down."
- In Veo 3 you had to write e.g. "**hard cut to** a side profile of the individual" to get a cut inside the 8-second clip.

### Prompt pattern 1: "Timeline prompting" (credited to a friend, "Serio"; built into their custom GPT)
Break the clip into timed segments. Each segment has labelled lines: **CAM** (camera motion), **SFX** (sound effects), **Emotion**, and **VO** (voiceover) when used.
- **0–3 s = HOOK** ("needs to be intense").
- **3–6 s = CONTEXT.**
- **6–9 s** and **9–12 s** follow (inferred from the example: 6 s payoff shot; 9–12 s resolution).
- Rourke pastes only the timeline block into Sora: "I don't include any of this vibe, genre, any of that nonsense."

Example output from "make a video on Clash Royale" (lines as read out):
- 0–3 s Hook. CAM: "rapid zoom in on the smartphone screen showing Clash Royale Arena loading". SFX: "crowd cheering mixed with digital whoosh". Emotion: "anticipation builds as the match begins".
- 3–6 s Context. CAM: "over the shoulder shot of the player's fingers, swiping fast". SFX: "card placement sounds, zap, arrows, elixir drop".
- 6 s: "cinematic slow motion of a giant smashing the enemy tower. Sparks and debris fly." VO: "This is the push that wins it all."
- 9–12 s: "camera pulled back, player smiling in victory, screen flashing".
- Another segment shown: CAM "dynamic aerial shots sweeping over the Clash Royale arena at sunset. banners ripple in the wind"; SFX "roaring crowd mixed with deep bass drop"; Emotion "tension and anticipation before battle".
- Result: matched the prompt; in-game SFX were correct; the VO was not cheesy; skin tone stayed consistent across cuts (fingers → face).

### Prompt pattern 2: "Timeline structured cinematic prompting" (found in Sora community posts)
- Structure (as described): **title and subtitle → scene-setting block** (audience, tone, reference images, subject type and key features, scale, motion, lighting, background elements) **→ timed shots → audio and sound design**.
- It uses headers, markdown bullets and time cues. Designed for Sora Pro because of the longer character limit.
- ChatGPT's explanation, which Rourke read out: "a structured cinematic syntax, which is part of the Sora 2 Pro timeline parser, which recognizes headers, markdown bullets, and time cues for semantic layers. It's currently the most reliable way to lock art direction between shots, maintain continuity across multiple prompts, and generate consistent pacing and cinematic movement." (inference: this is ChatGPT's unverified claim, not documented Sora behaviour.)
- One community prompt they fed to their GPT had a vibe line: "lowfi, analog surrealism, eerie intimacy, haunted realism".
- Instruction to ChatGPT (verbatim): "I want you to use this prompt structure as the specific prompt structure for this video and I would like you to generate me another prompt with following the same structure. And the video should be about a horror scene where it should be like really eerie and there should be a creepy girl in this horror scene."
  - Result ("Weeping Hollow"): very accurate to details (decaying hallway, peeling wallpaper, dripping pipes) and to the prompted audio.
- Another output from this structure had **on-screen captions that were prompted**.
- **Editing a shot:** take the prompt back to ChatGPT: "adjust the second scene so that there is a rapid zoom in…". "Obviously, we'll have to regenerate the whole thing, but the idea is… locking in as much consistency as possible."

### Workflows
**A. Property showcase from one listing photo**
1. Take a listing photo (a bathroom from a UK listing) and upload it to Sora and to ChatGPT (custom GPT).
2. ChatGPT instruction (verbatim): "Create a property showcase with a real estate agent lady inside of this bathroom. Create macro close-up shots of certain parts of this room. But do not generate anything that this image cannot see. Everything that is shown in the video must be seen inside of the actual image. I don't want the AI video generator to generate anything that exists beyond the realm of the image that I've provided. The real estate agent should be consistent throughout the video."
3. Copy only the timeline section → paste into Sora (High, 15 s) with the image attached → generate.
4. Result: close-up macro of the bath, an agent walking people around, an orbit shot, consistent tiles and background. VO: "Welcome to a space designed for comfort and serenity. Elegant design, impeccable detail. Your next home awaits."
   - Improvements Rourke suggests: "roll this a couple of times", tweak the prompt, or pre-generate extra angles and close-ups with Nano Banana.
   - A better earlier version kept the same agent and added macros of the sofa and a vase of flowers.
5. **Exterior with no structure:** plain prompt (verbatim): "a real estate agent is stood on the patio of this house. the camera zooms into her and she talks about how impressive the property is and the camera cuts to different angles of the exterior of this property." Result: a good talking-agent walkthrough with a spoken script.
   - Rourke suggests uploading several room photos for a multi-room tour (their speculation).

**B. Niche product (Etsy Moroccan tile) as a pre-production visualiser**
- Chose a product "this video model will not have a lot of pre-existing training data on".
- ChatGPT instruction (verbatim): "I would like you to use this image as a reference for a kitchen that has the back feature wall of the kitchen has this tile that is showcased along the back wall of the kitchen. And I would like you to generate a property real estate agent showing someone around this fancy well-designed kitchen. and I would like you to write me a prompt that showcases like different macro close-up orbit shots. Let's generate a bunch of different scenes, but having the feature wall of the kitchen with these tiles on it be the main focal point."
- Result: "relative consistency could probably use a little bit of work, especially between the tiles".

**C. Beer commercial (Hawkstone), product consistency across generations**
1. Upload the product image to the GPT. Prompt (verbatim): "Write me a 12second commercial that showcases Hawkston beer being enjoyed by farmers during golden hour. And at the end, I would like a Hawkston beer end screen." The GPT returns a full ad: shot list, SFX, VO.
2. Paste into Sora with the **product reference image attached**.
   - Result: "a couple of actual usable generations". Logo and branding correct. VO: "For those who earn their days beneath the sun."
3. **Extend the set with consistent scenes:** start a new ChatGPT chat with the previous prompt plus (verbatim): "I would like you to maintain relative consistency across all of these scenes when it comes to lighting, characters, sound, music, and everything. I would like you to then also generate a brand new set of scenes where we have different farmers who are like driving on tractors and having a drink of Hawkston. We've got farmers who are like petting cows and also drinking Hawkston and lifting hay bales and also drinking the beer. Can you generate these shots as well?"
4. **Remove music so clips can be stitched** (verbatim): "Can you remove the music from all of the future generations that I ask you to generate?" ChatGPT then strips the music and instrument cues.
5. "Don't forget to upload a reference photo of the product each time you go in and do these iterative pieces."
6. Repeat "over and over… until we can actually stitch together our own sequence that we like", then edit and chop.
   - Result: the second structured generation had "the same lighting as our first video generation… it's achieved consistency across both".
7. **Unstructured comparison** (15 s, High). Prompt (verbatim): "Create a beer advert for this beer. the focus of it should be on the English country side."
   - Result: Sora wrote its own VO ("barley brushed by the breeze along winding lanes and clear spring water. We craft a beer that carries the countryside in every drop. Bold, crisp and unmistakably English. Hawkstone IPA…"). Rourke's verdict: "Not bad, but… R1 [the structured one] is better."
8. **Product dropped into a community-style scene:** "Using the last prompt, add the beer inside of this scene as the focal part of this scene, and it should be an advert for the beer. Make it 15 seconds long." The GPT added a tagline end screen.
   - Result: "remotely close to being… usable… I don't think it's blended it in whatsoever… completely unusable."

**D. Creative/transition concept** (verbatim idea given to the GPT): "a fire and water helix intertwines together and creates… really cinematic motion where the fire licks up at the water and the water bites away at the fire and it creates this really cinematic equilibrium between the two and it transitions and the helix goes away. And from behind this huge eruption of the helix is the New Hampshire fire department". Generated at High, 15 s. Result: "super impressive".

**Other one-prompt examples shown**
- UGC: "a white tiger outside with a pizza box with a man filming with his iPhone in pajamas".
- A CGI trailer in the style of *Robots*, a *Black Mirror*-style piece, a Pixar-style holiday trailer, and a war-movie trailer: "One prompt made all of that video all edited together."
- "create me an advert for the Masters" → VO and sound design all done.

### Rules of thumb
- Sora 2 is strong at multi-shot editing within one clip, scripts and VO, niche-specific SFX, on-screen UI and graphics ("gets user interface really really accurate"), and art direction.
- A **structured shot list gives precise control**, but "could also suffocate it" for longer videos. Giving Sora "creative freedom" with a generic prompt "can come up with some really great stuff". Bounce between the two.
- **Hook in the first 3 seconds**; the timeline puts the hook at 0–3 s.
- **Strip music from clips you plan to stitch**: "when you have music in the background of these videos and you try to stitch them together, there's nothing you can do about it." Add music in the edit instead (inference, consistent with PJ Ace).
- To keep a product consistent, attach the product image to every generation.
- Use real-world image references and tell the LLM not to invent anything outside the image, so the scene stays faithful (real estate).
- For brand consistency across clips, carry the same prompt context into new prompts and explicitly ask to keep "lighting, characters, sound, music" consistent.
- 15-second branded clips can be posted as Meta ads.

### Failure modes → fixes
| Failure | Fix |
|---|---|
| Content violation after a long wait | Paste the prompt into ChatGPT: "this prompt is giving me some content violation guidelines. Please can you go in and fix it so that it doesn't have any issues on Sora 2." Caveat: it swapped Clash Royale for "generic fantasy terms", so the output lost the IP look ("not exactly what we were looking for") |
| "Something went wrong" | Retry the same prompt |
| Site crashes or freezes | Close and reopen the tab |
| Settings reset to standard / 720p after refresh | Re-select High + 15 s before every generation |
| Watermark on sora.com output | Generate via Higgsfield/Freepik (no watermark), or inpaint it out (below) |
| Music baked into clips blocks stitching | Ask the LLM to remove all music cues from future prompts |
| Product not blended into the scene | No fix shown; "using a separate prompting structure, we could do a lot better" |
| Phone screen shown from the back (Clash Royale end shot) | Accepted; prompt coherence was otherwise good |

**Watermark removal steps:**
1. Download the video from Sora.
2. In the inpainting site, use content-aware inpainting with the default mask template. The logo moves top-left → middle → bottom-left.
3. For a custom mask: in Premiere Pro, scale the 720p video up to the 1080p frame, then draw **white rectangles** over every logo position.
4. Hide the video layer, then **export frame** and upload that frame as the mask.
5. About 15 minutes per video. When the logo sat over branding text, inpainting garbled the text: "sometimes have to regenerate it a couple of times… it does fix itself."

### Generations / cost / time
- Free: 100 per day. Pro: $200/month. Higgsfield Pro: unlimited.
- Rourke ran several parallel generations per concept (three at once) and calls the results "rapid iteration". Expect rerolls ("roll this a couple of times").
- Watermark inpainting adds about 15 minutes per clip, plus rerolls.

---

## 4. PJ Ace Reveals VEO3 Prompt Hacks, $100K+ AI Adverts & What to Charge as a Creator
URL: https://www.youtube.com/watch?v=twUp-qTLkS8

**What it teaches:** PJ Ace (15-year commercial director; built a 1M-subscriber YouTube channel; produced a Hollywood show at "a million plus… per episode") breaks down their Kalshi ad, made entirely in Veo 3 text-to-video and shown during the NBA Finals. It covers ideation → lines → locations → one-prompt-at-a-time LLM prompting → the "cut to" consistency hack → tight editing. There is also strategy on virality and earned media.

**Note on pricing:** the "what to charge" section is **not in this transcript**; the YouTube cut ends with "that's all we have time for on YouTube". The only money figures said are:
- Intro: PJ Ace charges "up to $50,000 per video". The title says "$100K+ AI Adverts".
- Kalshi ad reach: "50 million views across platforms": "3 mil organic, then… 10 mil across media and then 40 mil earned media".
- (In video 3, Rourke separately mentions people "charging 10K plus for AI adverts".)

### Tools
- **Veo 3:** text-to-video for the whole Kalshi ad (made "two weeks after V3 launched", when only text-to-video existed). PJ Ace now uses image-to-video too. Clips are 8 s.
- **ChatGPT:** ideation ("GTA-inspired Florida man style bunch of locations") and the shot-by-shot prompt writer.
- **Midjourney:** mentioned as an option to "generate Midjourney shots and then animate them".
- **Music:** "a basic… music track" added in the edit. Otherwise it relies on Veo's built-in sound design.

### PJ Ace's ad process (numbered, as described and summarised by Rourke)
1. **Brief from the client:** the topics to cover were Indiana vs OKC (the NBA Finals teams), "will egg prices go up", and "how many hurricanes this year". Other world-event bets were dropped.
2. **Ideate crazy visual scenes and locations** for a "dopamine-centric" style, inspired by the GTA 6 trailer and Florida-man culture. PJ Ace's list:
   - "Muscle Beach in Miami"
   - "outside of a gas station, freshly caught manatee"
   - "old guy surrounded by a ton of hot girls"
   - "alligator entering a gas station while the customers don't even care"
   - "Fast and Furious street race"
   - "cops holding guy in handcuffs"
   - You can do this with ChatGPT: "Hey ChatGPT, I want like a GTA-inspired Florida man style bunch of locations. Go." "It's very iterative."
3. **Write spoken lines** for each topic, with "a bunch of variations": "Indiana gonna win", "I'm all in on OKC", "Will egg prices go up this month?", "How many hurricanes this year?"
4. **Marry lines to characters and locations** in a simple script doc:
   - "man getting escorted by police in basketball court"
   - "iced out kids in their 20s… on a swamp boat"
   - "lady in front of the pickup truck"
   - "country bumpkin farmer"
5. **Turn the script into prompts with ChatGPT, one at a time.** Give it the master prompt structure plus the script: "Okay, here's my script. I want you to go one by one and create prompts for these." **Big tip: "You only want it to give you one prompt at a time… it will condense the crap out of this if it gives you 10 prompts at a time."**
6. **Generate in Veo 3** and review.
7. **Iterate through the LLM, not by hand-editing.** Paste the prompt back into ChatGPT with a change ("make him an old man", "make it a bit closer", change the camera), then paste the new prompt into Veo 3. "That's how you kind of iterate rapidly back and forth." PJ Ace realised mid-way the character should be an old man because "it wasn't as funny" otherwise.
8. **Client revisions:** the client said "old people don't use our app, it's college kids", so PJ Ace made young attractive college kids the interviewers of the old people as the tie-in.
9. **Edit tight:** basic music track, built-in sound design, then "condense condense condense".

### Master prompt structure (their reusable template; "not the stupid JSON prompt… super overrated")
`[cinematic] [handheld] [medium shot] → [person description] → [what the person is doing] → [secondary person + their action, e.g. "she's walking beside"] → [dialogue: "and he says 'Indiana gonna win.'"] → (optional: time of day, shot type, lighting, environment)`
- **"cinematic"**: "to try and get the slightly blurry background".
- **"handheld"**: "helps offset the AI mystique".
- **"medium shot"**: medium shots are "not as blurry as… wide shots can be with face details".
- Reused across clients: "with this new script for Coca-Cola, I'm still going to tell you this prompt structure and then I need you to… go through my shot list and turn my shot list right here into a prompt list, but only one at a time."
- **Energy:** "I like to have characters screaming… put it all in caps… 'she screams at the top of her lungs'."

### The "cut to" hack (Veo 3 consistency)
- In one 8-second generation, the woman says her line, then "it says cut to in brackets, and then he finishes the line." Example addition: "**we cut to a close-up shot of him responding**". This was the only difference between the two prompt versions.
- Benefit: "same exact farmer, same exact coloration, same framing". This gives scene and character consistency that "would actually be pretty hard" across separate generations.
- With image upload you can screenshot a frame and prompt "close-up of her face", or even "a reverse close-up of her as she's turning around". "Cut to is now the best tool within Veo 3 now that you can upload."
- Rourke compares it to "a Flux Kontext kind of derivative, but inside of Veo just through prompting".

### Text-to-video vs image-to-video
- **High-end client work → image-to-video:** "they like us being able to storyboard… pre-sign-off on everything". With text-to-video "you have to regenerate the commercial like six times if you're generating one as a rough draft for the client and then they want tweaks". Image-to-video lets you "just get pre-approvals".
- **Spec ads / young creators → text-to-video:** "just do VO3… It's fast, it's easy… there's a lot of power in just text to video."

### Editing rules
- Cut in on the line: "I'd cut on my end point here and then as soon as she's stop saying it… we cut out this dead space… then we hit our input right as he starts to speak."
- PJ Ace hides morphing faces by cutting so "you barely even see his face".
- "What makes the difference between a lot of amateurish creators [and] more advanced filmmakers is just knowing how to cut out as much fluff as possible."
- Rourke: "Please do not just use [the 5–10 s generations] as your actual output. You have to mine the actual useful data… condense everything to be as short as possible."
- **Length:** "a 30-second ad that's tight that everyone watches through… [beats] a 45 or 60-second one that people only go halfway through." PJ Ace's viral ads are still 30–45 s: "pretend you're making a TV ad", but optimise for social.
- **MrBeast structure:** a fast montage up front of what's coming, a hook for why to watch to the end, and an exit "within like two seconds" of the payoff.

### Storytelling / strategy rules
- "This brand is dead or alive based on the first… 4 seconds… the opening shot has to be viral." Ask "how do we stop the scroll?"
- "Cocaine marketing": "straight dopamine in your face with every shot". Every scene is a visual hook. Then switch "from opening crazy visual to connect it to the brand."
- PJ Ace is funny through visuals more than writing ("more of a director than… a writer"). A recurring device is absurd characters, e.g. 90-year-olds in underwear wearing American flags. The Kalshi opener: an old man "in tidy whitey underwear getting arrested by cops, but being interviewed while he's being arrested while wearing an American flag."
- **Ideas beat execution:** technical skill is "relatively easy as the tools just get better". "Processes, everyone knows most of them. Prompts don't really… taste is the one thing."
- **Time releases:** PJ Ace made a viral spec ad the day Veo 3 dropped (3M views next morning). "Timing your viral videos around new products is definitely like a hack."
- **Pick niches that can go viral:** fun brands go viral on TikTok (Popeyes 3M). "A B2B SaaS company" won't go viral with 18-year-olds; match the platform (the Twitter tech crowd).
- **"The story about the story":** pitch brands on cheaper, faster production plus earned media ("whoever is making the first NFL spots with AI, they're going to win").
- **Post breakdowns:** "half of why people click… they just want to know how'd you make it." Breakdown videos often outperform the spec ad. Give away prompts: "the more you're helpful to other creators, the more helpful people will be back."
- Rourke: each of their social videos takes about 13 hours, and "the first eight hours is the first 5 seconds".

### Failure modes → fixes
- Veo 3 faces are "pixelated and morphy" (especially wide or secondary faces) → use medium shots, and cut so the bad face is barely on screen.
- A separate generation for a reaction shot loses consistency → use "cut to" inside one generation.
- Character not funny or wrong (not an old man) → ask the LLM for a revised prompt and regenerate.
- A batch of prompts gets condensed or flattened by the LLM → ask for one prompt at a time.
- Product insertion goes wrong: a sock-brand creator ("Bombast", possibly Bombas, inference) asked how to insert their product, and "it gave him the weirdest leg". No fix given.

### Generations / cost / time
- No take counts are given for the Kalshi ad.
- Text-to-video client work can mean regenerating the whole commercial about 6 times through drafts and tweaks. This is why PJ Ace moved to image-to-video with storyboard pre-approval.

---

## Cross-video patterns

1. **An LLM writes the prompts; the human directs.**
   - Every video routes prompts through an LLM: a custom GPT for Sora and Hailuo, ChatGPT for PJ Ace's Veo 3 shots, any LLM for Veo 3.1 first/last frame, and Higgsfield's built-in enhancer.
   - Iteration happens by **pasting the prompt back into the LLM with a change request** ("make him an old man", "adjust the second scene… rapid zoom in", "remove the music", "fix the content violation"), not by hand-editing.
   - PJ Ace: **one prompt per request** to avoid condensation.
2. **Several shots inside one generation, for consistency.**
   - Veo 3: "cut to" / "hard cut to" in brackets. Veo 3.1: "the camera cuts to…" or Higgsfield multi-shot. Sora 2: automatic cuts and timeline prompts.
   - Cuts within one clip keep the same character, grade and framing. PJ Ace, Rourke (Veo) and the Sora skin-tone note all cite this.
3. **Timecoded shot-list prompts.**
   - Higgsfield's enhancer (0–2 s / 2–3 s / 3–5 s / 5–7 s / 7–8 s with a shot size and move each) and Sora timeline prompting (0–3 s hook, 3–6 s context, … with CAM / SFX / Emotion / VO per segment) are the same idea.
   - The structured community format adds a scene-setting header (audience, tone, references, subject, scale, motion, lighting, background, audio).
4. **The hook is the first 3–4 seconds.** Sora timeline 0–3 s "hook… needs to be intense"; PJ Ace "dead or alive based on the first 4 seconds"; Rourke spends 8 of 13 hours on the first 5 seconds.
5. **Character and asset consistency through references.**
   - Multi-angle reference sets: front, side and three-quarter in Nano Banana Pro (up to 6 refs); a 360° spin video in Kling 2.5, screenshotted for angles.
   - Full-body character on a white background.
   - Separate generated **location plates** and **product images** combined via Veo 3.1 Ingredients (3 images).
   - Attach the product image to every Sora generation; Sora cameos for real people.
   - Explicitly ask the LLM to "maintain consistency across lighting, characters, sound, music".
6. **Start-frame quality decides the output.**
   - Use crisp, high-resolution frames (Seedream 4K, Nano Banana Pro 2K; avoid ~1 MP images).
   - Regenerate flawed frames (clipping) before animating.
   - **Start before the action, not mid-action** (Hailuo).
   - Nano Banana is the pick for products with text/labels.
7. **Model-specific quirks to route around.**
   - Veo 3 / Flow shifts the colour grade of image-to-video first frames and smooths skin. The Veo 3.1 1080p option is an upscale that plastifies skin.
   - Hailuo keeps the grade but defaults to about 0.6–0.75× slow motion; fix in post.
   - Hailuo 2.0 first/last frame is weak (use Kling 2.5).
   - Kling slow-mo slows only the subject, so speeding it up fails.
   - Sora settings reset after refresh, and sora.com output is watermarked.
8. **"Mine" the clips; never ship raw generations.** Every video trims usable fragments out of 6–15 s generations. Cut dead space, cut in on dialogue, hide morphing faces, keep ads tight (30–45 s; a tight 30 s beats a half-watched 60 s).
9. **Sound strategy.**
   - Native audio is a selling point: Veo 3.1 first/last frame with audio, Sora 2 VO that "doesn't sound AI", Veo 3 built-in sound design for PJ Ace.
   - Strip **music** from individual clips (prompt "no music") and add one music track in the edit, so stitching works.
   - Veo 3 voices were weak and often replaced with ElevenLabs; 3.1 improved them.
10. **Moderation blocks are routine.** Swearing ("Damn"), a phone at the wheel, gore and copyrighted IP (Clash Royale) all get blocked. Fixes: remove the word, change the action, or have the LLM rewrite to generic terms (which loses IP fidelity).
11. **Structured vs free prompts.** A structured shot list gives control and consistency. A loose prompt lets Sora's own editing and scriptwriting shine ("could also suffocate it"). Rourke alternates; PJ Ace keeps one reusable natural-language template and calls JSON "overrated".
12. **Expect several attempts per shot.** "roll this a couple of times", 8 images per batch, several image models per asset, 2–3 attempts per sports shot, about 6 full regenerations in text-to-video client work. Know when to abandon a shot instead of chasing it.
13. **Platform choice and cost.**
    - Higgsfield is the hub (Veo 3.1, Sora 2, Kling, Seedream, Soul, Nano Banana) with unlimited windows: Veo 3.1 launch week, Sora 2 on Pro up to 12 s, no watermark.
    - Native sites are faster or have exclusive features (Sora cameo, 15 s at 1080p on $200 Pro).
    - Hailuo Pro is $34 for about 6 hours of heavy testing at half the credits.
