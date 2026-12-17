# Notes G: 3D (Claude + Blender), AI UGC, HeyGen avatars, and the industry view (Netflix exec)

Source: auto-generated captions with no timestamps. Caption errors are fixed where the meaning is clear (Higsfield → Higgsfield, Sea Dance/Seance → Seedance, Hey Gen/Hen/Hunen/Agent → HeyGen, Craw/Clawude → Claude, Vo/V3 → Veo). Anything I add myself is marked **(inference)**.

---

## 1. Fable 5.2: Make 3D Animations With Claude and Blender
URL: https://www.youtube.com/watch?v=DU9vZGXkD0Y

**What it teaches:** A 10-step framework with copy-paste prompts (kept in a linked doc). Claude Code running Fable 5.2 builds, animates, renders, grades and sound-designs a 3D CG sequence in Blender, and the creator needs no 3D skills. The CG sits between two real live-action clips. A second "realism route" uses Blender only for grey blocking and camera, then AI (Nano Banana + Seedance 2.5) supplies the photoreal look.

### Tools / models
- **Claude Code with Claude Fable 5.2**: the whole pipeline (story, set build, storyboard, animatic, render, grade, cut, sound). Plan: **Claude Max, $200/month**. All the animation work in this project used **about a quarter of one week's limit** ("$50 a week… only used a quarter"), and that covered **22 iterations**.
- **Claude Opus 5.5**: "hours of fine-tuning" on the sound design.
- **Blender** (free): 3D build and render. Strong on places, physical locations, products, materials and lighting. **Weak on photoreal people and animals.** Unreal Engine is suggested for that, in a future video.
- **ffmpeg**, installed for Claude: "Without this, Claude can't actually see your videos." It lets Claude read through frames of footage, reference videos and its own renders.
- **Higgsfield MCP**, connected inside Claude via Connectors (search "Higgsfield"), or via the MCP instructions on the Higgsfield site. It is used to run **Seedance 2.5** from inside the same Claude chat. Sign-up gives **3 days of free unlimited generations** with the Higgsfield MCP.
- **Seedance 2.5 (on Higgsfield)**: (a) video-to-video restyle of real footage (lighting, background, swapped products) while keeping the acting; (b) in the realism route, turns the grey Blender animatic into photoreal footage.
- **Nano Banana / Seedream** (captioned "Cadream") / "any other AI image model": in the realism route, paints the photoreal look onto the start frame of the grey render.
- **Higgsfield image generation** (via MCP or website): makes the character sheet / prop sheet.
- **ShotDeck**: library of real film frames, recommended for location and colour-grade references.
- **Render farms**: "pay like $5", upload the .blend file, back in **about 30 minutes**, versus **about 2.5 hours** on the creator's MacBook.
- **Sound effects libraries**: a local SFX folder uploaded to Claude, free SFX libraries, or SFX libraries connected via MCP.

### Project structure used
- One short **real clip at the start**, one short **real clip at the end**, and **CG from Blender + Claude sandwiched in the middle**. The middle uses no AI-generated footage.
- AI was used only to **restyle the real footage**: new lighting and background for a more cinematic look.
- The real shot: the creator says the opening line, stands, walks out of frame, comes back round, sits with a laptop and puts a Coke can on the bench. "It doesn't need to look cinematic at this point."

### Workflow (numbered, in order)
**0a. Shoot the real bookend footage.** Plain footage is fine.

**0b. Restyle the real footage (Seedance 2.5 via Higgsfield MCP, inside Claude).**
- Inputs: the original video, a reference image for the new background/colour grade, and reference photos of any objects to swap in.
- **Keep the whole project in ONE Claude chat:** "You do not at all during your process… want to be jumping between multiple different Claude chats… That way Claude fully understands the project and has full memory context."
- Prompt (as read out): *"Use seed dance 2.5 on Higsfield to restyle the lighting and the background of our scene, but do not edit or change anything else inside the scene. Keep the acting and everything else the same. Replace the product that we want."* (For example, replace the cup.) You can swap clothing, background, lighting and held objects. The aim is to "keep the exact acting performance, but replacing anything that we want."
- Output: restyled clip. Make several variations to try different lighting styles, then pick one.

**0c. Install ffmpeg.** Prompt: *"check whether ffmpeg is installed and tell me how to install it if not."*

**Step 1: Brief / story approval (prompt 1 from the doc, fields in square brackets).**
- **Story idea:** "verbally vomit all your ideas" for what happens.
- **Length:** 30/45/60 s up to about 2.5 min. **Recommends about 30 s** because of token use and render time. 30 s takes **about 2.5–3 h to render on an up-to-date MacBook**, longer on weaker machines.
- **Aspect ratio:** 16:9 wide, or portrait for social.
- **Real clips?** Describe and **attach** them. Or say *"there is no real footage. All of this is just going to be made inside Blender."*
- **CG part:** e.g. "I have my first clip… my last clip… in between I want 30 seconds of animation that connects in between these two scenes."
- **Character:** attach a **character sheet showing the character from all angles** (3/4 profile, "full 360 context"), not "a 2D flat asset". **State size and proportions** (10 cm? 1 ft? 3 ft? 5 ft?). The sheet can be made with Higgsfield, e.g. asking for "a character sheet of a character that looks like Claude from any angle. It has a little mask on, a little cape" (paraphrase).
- **Mood:** "up to three words", i.e. three adjectives for tone/mood/style (theirs: comedy, whimsical).
- **Reference (optional):** a link to a video with an animation style you like. Claude downloads it, watches it with ffmpeg, works out what makes it unique and borrows from it.
- **Closing instruction (verbatim):** *"Before you build anything, tell me the story back in one sentence. Send me a timestamped structure of the film and list everything you need from me."*
- Output: a one-sentence story to approve, a **timestamped beat structure** for checking pacing (and where Claude plans the comedic moments), and a list of what Claude needs from you.

**Step 2: Set / location + character build (prompt 2, fill the curly brackets).**
- Attach the real footage MP4 (if any) **plus a still frame or reference image of the location**. Even with no real footage, a location reference is recommended because it sets the general look.
- Location reference: generate one, or find one online, e.g. on **ShotDeck** ("real cinema… high quality location references with beautiful color grade").
- No-reference option: *"there is no real footage. Design the location from this description"* + a description. It works, but "you are gambling" on the look and grade.
- Attach the **character sheet**. Recommended subjects: **not people yet**. Use inanimate or non-real objects: AirPods, headphones, a small animated character, jewellery, a product.
- Output: **side-by-side of the Blender CG render vs. the location reference**, plus **character close-ups**. Go back and forth until the set is right.
- **Continuity check against the real footage:** every element must match for a seamless real→CG transition. Example: the laptop faced the wrong way, so they told Claude to fix it. Claude didn't know what the back of the laptop looked like, so they **supplied a reference photo**, and Claude then rendered the stickers correctly.
- **Exit criteria:** the side-by-side "looks like the same place", and you like the character standing still.

**Step 3: Storyboard (prompt 3).**
- An animatic is "a timed sequence of storyboards". Claude makes the full storyboard.
- **Density benchmark: 22 frames/shots for a 35-second CG scene.** That is their recommendation after testing. Scale it up or down with length. A 30 s piece needs a chain of action events to stay interesting.
- Section 2 of the prompt lists **key moments**. Theirs: the character peeks round the laptop to check the coast is clear; the editing program crashes; he exports the video; he emails it to a client; the client asks for a change; he hides when Rourke returns.
- **Screens in shot:** use the phrase *"design each thing shown on the screen as its own picture"* ("key verbiage"). Then list the screens: a real-looking video-editing timeline, a crash error message, an export bar, an email being sent. **Upload UI screenshots as references** (Gmail, Premiere Pro).
- Included rule: *"Text must be large enough to read but at the same time appear in the shot."*
- Camera rules used: "a variety of shots. No wide shots with nothing happening." Show the character working and typing. "Make sure it's either from the side or from above so that the screen is visible."
- **Closing instruction (verbatim):** *"render one low-quality test picture for every shot and send them to me as a single sheet in order with the shot numbers."* Low-quality test renders save tokens. Everything stays low quality until a single high-quality render at the end.
- Output: **shot list + storyboard contact sheet with numbered test pictures.**
- **Exit criteria:** "someone else can follow the exact story from your story board… without needing to explain it."
- Watch for **tiny text on screens**. Example fix prompt: *"Send me back the story board. Don't change anything else. Make sure that you keep everything else the same. Only change storyboard number four. Make the text a little bit bigger."* Text has to be readable on phones (Reels, Shorts, TikTok).

**Step 4: Animatic (prompt 4).**
- The whole movie at low resolution. It "will render it in minutes".
- Fill in **how the character, camera or product moves** (e.g. AirPods float out of the case; the character's particular style of movement).
- Output: a rough video + "a short list of what Claude has actually checked".
- **Don't judge picture quality here.** Judge only timing, pacing, camera moves, and how the character/product moves and interacts.
- Exit: happy with the video from start to end, rough look and all.

**Step 5: Note loop.**
- Back-and-forth critique until the animatic is right. **It took 22 iterations.**
- Don't say "please fix all the things that aren't working", because there's nothing for Claude to aim at. Give **timecoded, specific** notes, e.g. "at 32 seconds this specific problem is occurring. Please go and change it by doing this"; "at 18 seconds this thing happens. I don't like it and go and fix it by doing X."
- Always add: "don't change anything else. Only change these parts here." Otherwise Claude remakes parts you liked.

**Step 6: Full-quality render (prompt 6).**
- Wording paraphrased from the read-out: the film is locked, don't change the story; "write out a bulleted list of how this picture will improve between the animatic and final render. How long will the render take? And also measure one full quality first frame. Do not guess."
- Approve that one full-quality frame, then Claude renders every shot at full quality.
- Output: a render-time estimate for your machine and a message when all frames are done. Theirs: **844 frames across 22 shots**.
- Exit: Claude confirms **every shot has the right number of frames and no errors**.

**Step 7: "Max pass" (optional, prompt 7).**
- Tell Claude what looks fake, e.g. "the surfaces look too clean and nothing is moving". Ask for dirt, wear and tear, and subtle camera drift.
- Template line: *"push the blend[er] quality as far as it will go"*. **"Without this, it actually won't do it."** Claude reviews its own render with ffmpeg and pushes Blender toward realism.
- Results shown: **individual grass blades**, **motion and folds in the cape**, **motion blur on the character**.
- Output: a list of weak points + a **before/after sheet** to approve before the re-render. Their re-render took **2.5 h** (a render farm costs about $5 and takes about 30 min).

**Step 8: Grade-match to the real footage (prompt 8).**
- Match the CG grade to the camera footage for a seamless cut. Claude makes "micro adjustments to shadows, blacks, and whites".
- Output: a **comparison sheet with a table of numbers**. Example: CG shadows measured **46**, real-clip shadows **20**, so the CG shadows were adjusted to **28**.
- Exit: "the sheet looks like the camera that you filmed it on."

**Step 9: Final cut.** Claude joins everything (prompt 9). Watch it at normal speed.

**Step 10: Sound design (prompt 10).** Claude did all of it (hours of tuning with Opus 5.5). Claude can use SFX libraries: upload a folder of your own SFX, download free libraries, or connect libraries via MCP, and Claude places the sounds.

### Alternative: "Realism route" (for photoreal humans)
1. Run the same process up to the storyboard and animatic. Blender does **camera work and layout only, as untextured greyscale shapes**, with basic lighting, shadows and depth. "Seedance understands that too."
2. Export the **greyscale animatic MP4**.
3. Take the **start frame** of each shot and re-render it photoreal with **Nano Banana** (or Seedream, etc.), adding reference images for textures.
4. Upload the grey video as reference to **Seedance 2.5 on Higgsfield**, which "turns that gray video into the real footage". "Almost every shot is a Seedance take."
- Trade-off: it looks much more real ("video game" → "hyper realism with the shadows, the lighting"), but **AI scrambles text on phone and computer screens**. Blender keeps UI text accurate.
- Cost: the realism-route "Amazon project" cost **1,400 credits**. The dollar figures for both routes were only shown on screen and aren't in the transcript. Cost is described as "slightly more expensive" than Blender-only; render time is "about 30 minutes, but it does cost a little bit of money" (that line may refer to the render farm; context is ambiguous).
- The video promised a breakdown of "30 second adverts with this workflow" for clients. Beyond the Amazon realism example, the transcript doesn't cover it separately.

### Prompt patterns
- **Fill-in-the-brackets master brief:** story, length, aspect ratio, real footage, CG section, character (sheet + size), mood (≤3 adjectives), optional reference link. Ends with a **read-back gate** ("tell me the story back in one sentence… timestamped structure… list everything you need from me").
- **A gate at each stage that asks for a cheap proof** before spending: a one-sentence story → numbered low-quality test sheet → low-res animatic → one measured full-quality frame ("do not guess") → before/after sheet → numeric grade table.
- **Scoped revision template:** "[timecode/shot #] … [problem] … fix by [X]. Don't change anything else."
- **Explicit quality push:** Claude won't max out quality unless told to ("push… as far as it will go").
- **Key phrase for on-screen UI:** "design each thing shown on the screen as its own picture" + UI screenshot references + readable text size.

### Rules of thumb that carry over to narrative AI film
- **Quality of input (references + information) = quality of output.**
- Use **multi-angle character sheets with stated real-world size/proportions**, not a single flat image.
- Get a **location reference with the colour grade you want** before building (ShotDeck). Describing the location only is "gambling".
- **Plan density:** about 22 shots per 35 s (**about 1 shot per 1.6 s**) **(inference: the ratio)**. Fill the runtime with a chain of action beats, and avoid wide shots where nothing happens.
- **Approve story and timing before pixels.** Judge pacing on a rough animatic, not on final quality.
- **Lock the film**, then render. Don't change the story at render time.
- **Continuity between real and generated material:** object orientation, props (the laptop back), and a numerically matched grade (shadows/blacks/whites).
- **AI video models scramble on-screen text and numbers**, so avoid readable screens in AI shots or composite them separately **(inference for the app)**.
- One persistent context (one chat) per project, so the model keeps the whole project memory.
- Readability for mobile: on-screen text must be large enough for phones.

### Failure modes → fixes
- Claude can't see video → install ffmpeg.
- Object facing the wrong way / unknown object detail → instruct the fix + supply a reference photo.
- Tiny on-screen text → scoped fix of a single storyboard frame.
- Vague notes cause regressions → timecoded notes + "don't change anything else".
- CG looks too clean/fake → "max pass" asking for dirt, wear, camera drift, motion blur and max quality.
- CG and real footage don't match → numeric grade comparison and adjustment.
- Slow renders → render farm (about $5, about 30 min).
- Blender can't do photoreal people → realism route (Blender grey layout → Nano Banana start frame → Seedance 2.5).

### Cost / time
- Claude Max $200/mo; about ¼ of one week's usage for the whole project (22 iterations).
- 30 s render ≈ 2.5–3 h on a recent MacBook (their max pass: 2.5 h). Render farm ≈ $5 / about 30 min.
- 844 frames / 22 shots for 35 s of CG.
- Realism route: 1,400 credits (Amazon project).

---

## 2. How to Make Ultra Realistic AI UGC Videos (Full Tutorial)
URL: https://www.youtube.com/watch?v=QZ5u4Nt3g9w

**What it teaches:** Longer AI UGC (user-generated-content style) videos with a consistent character, voice and location, built inside **Arcads**. Make a set of consistent still frames first, then animate between start and end frames with **Veo 3.1**, using an LLM-written structured prompt. Motion can also be driven from your own recorded performance (Kling 2.6 motion control).

### Tools / models
- **Arcads**: all-in-one AI UGC platform (image → video). Tabs: talking actors, video, image, "see more". Extras include skin enhancers, background removers and fashion try-ons.
  - **Image** tab = **Google Nano Banana Pro**. 3 outputs per run. Aspect ratio portrait or 16:9. Accepts a reference image plus natural-language edits.
  - **Video** = **Google Veo 3.1** (under "see more"), with **start frame and end frame** slots.
  - **Kling 2.6 motion control** (under "see more"): reference video + reference image → the character performs the motion from your video. Added to Arcads after Rourke suggested it to the CEO.
- **Pinterest**: source of character, location and style reference images.
- **GenHQ "image prompt helper"**: a custom-trained LLM. Upload any image and it returns a "tokenized" prompt in square-bracket fields.
- **Google Gemini or ChatGPT**: writes variant prompts (camera angles) and the Veo prompt from a template.
- **Photoshop**: optional clean-up of stills.
- **Premiere Pro**: trim and assemble the clips.
- Snapchat filters: optional extra realism on social posts.

### Workflow
1. **Find a reference image** on Pinterest whose location and style you like, and download it.
2. **Turn the image into a structured prompt** with the image-prompt-helper LLM. Output fields include: photography type (e.g. "high angle selfie"), subject description, wardrobe, lighting, background (e.g. "bedroom with hardwood floors, pink accents, makeup scattered on the floor"), wide-angle lens, **specific camera lens**, **film stock** (e.g. **Kodak Portra 400**).
3. **Generate in Arcads Image (Nano Banana Pro).** Paste the prompt, set the aspect ratio, run several times for variety, and iterate. Optionally clean up in Photoshop.
4. **Pick the "hero image".** This is the foundation and **start frame**. "The foundations is the start frame… and then the second part is the end frame. And we need to build both of those with consistency."
5. **Generate camera-angle variants** with an LLM (Gemini/ChatGPT). Upload the image prompt and ask (verbatim): *"Write me five different camera angles where the camera that she's holding is on the floor slightly angled up towards this creator here. On the floor, we can see like lots of makeup and it should stay consistent to the original image. Give me the prompt and don't generate me the image."* Gemini will otherwise try to generate the image itself.
6. **Paste each variant into Arcads with the hero image attached as reference.** Generate and keep the best. Theirs went from the character not looking at camera to her having put the phone down.
7. **Chain frames:** every time you get a new frame you like, **replace the reference image with it** and prompt the next beat in plain language:
   - *"she starts applying the makeup on her face and she's holding one of the makeup products in her hand"*
   - *"she comes close up to the camera and shows her lips"*
   This gives a sequence of consistent keyframes.
8. **Animate in Arcads → Veo 3.1.** Start frame = hero shot, end frame = the next keyframe.
9. **Write the Veo prompt with an LLM from the Veo 3.1 template.** Template fields: **shot description, primary subject, action/interaction, dialogue, secondary elements, environment, technical specs, atmosphere, audio context**. Instruction read out: *"this is the template for a prompt that I would like you to help me write for Google Vo 3.1. I don't want you to create a video but I want you to help me write a good prompt."* Then describe the action between the two frames, with **a specific voice/accent description**: *"I would like you to write a prompt where this female actress in her like mid20ies who has a southern SoCal Californian accent… and it's slightly deeper than usual… she is holding the camera on the phone and she places it down in front of her. She then covers her mouth… while she's doing all of that, she's talking to the camera and she's saying, 'Oh my god, guys, you won't believe what I've just figured out how to do. It's insane.'"* Rule: "be specific about her accent so that we can create repeatable [captioned 'reputable'] accents throughout every single prompt."
10. **Generate multiple variations:** a different start/end frame pair (e.g. from another frame to the "shocked face" frame) and a manually written prompt too.
11. **Edit in Premiere Pro:** trim the bad frames at the start ("her eyes are totally messed up") and keep the usable middle.
12. **Optional performance-driven motion:** Arcads → Kling 2.6 motion control, with a reference video (you acting) + a reference image (the AI character). Tip: **"generate your image first"**, then record yourself "in a similar composition structure" to the image.

### Prompt patterns
- **Image→prompt "tokenization":** bracketed fields for shot type, subject, wardrobe, lighting, background, lens, camera body and film stock.
- **Film stock as a "latent space" targeter:** naming a stock (e.g. Kodak Portra 400) "poke[s] at very specific parts" of the model's training data, pulling the look toward images with that stock's look. GenHQ has film-stock references, from cinematic stocks to military infrared.
- **LLM as prompt writer:** "Give me the prompt and don't generate me the image" / "I don't want you to create a video but… help me write a good prompt."
- **Veo 3.1 prompt formula:** shot description → primary subject → action/interaction → dialogue → secondary elements → environment → technical specs → atmosphere → audio context.
- **Iterative reference-swap editing:** the latest good frame becomes the next reference, plus a one-line natural-language change.

### Rules of thumb for narrative AI film
- **Build stills first (start and end frames), then animate between them.** Consistency of character and location comes from chaining references.
- **Lock the voice by describing it identically in every prompt:** age, regional accent, pitch ("slightly deeper than usual").
- Use real-world references (Pinterest) and photographic vocabulary (lens, camera, film stock) for realism.
- **For motion you can't prompt, act it yourself** and transfer it with motion control. Match your recording's composition to the generated image.
- Generate several variants per shot and pick the best. Expect to trim.

### Failure modes → fixes
- **Artifacts at the start of a clip** (messed-up eyes) → trim the head of the clip.
- **Hard "jump" cut at the end** while the model rushes to reach the supplied end frame → the creator's note: "we actually have to make sure that the end of the video is the seamless part". They generated more variants and run from the start frame so it plays seamlessly. **(Inference: end frames can cause forced morphs. Trim before the snap, or let the end of clip N be the start frame of clip N+1.)**
- Gemini generating images instead of prompts → explicitly say "don't generate the image".

### Cost / time
- None quoted.

---

## 3. How To Make Ultra Realistic AI Avatars & Clones (HeyGen)
URL: https://www.youtube.com/watch?v=mEJt04P9lQw

**What it teaches:** An interview and demo with Nick Warner (head of growth at HeyGen). It covers how to train a realistic digital twin (video and photo avatars), voice options (cloning, design, ElevenLabs integration, voice mirroring), the script-based editor, B-roll generation inside HeyGen, and how creators and agencies make money with avatars.

### Tools / models
- **HeyGen digital twin (video avatar):** trained from your footage. HeyGen "map[s] mathematically… all of the pixels and all of those different angles of your face and… your eyes as you're talking".
- **HeyGen Avatar 4:** generates the video from the script "in perpetuity". Older models (and others) loop the training footage, which makes them "stuck in place like a bobblehead" when trained on about 30 s. Avatar 4 attracted a new, more creative type of user.
- **Avatar identities + "looks":** one identity (a person) holds many looks. **The more images/looks you add, the better it generates new looks.** Example: about 20 images; Nick's partner has 93. New looks (e.g. "sitting in a desk") are generated with **Nano Banana or Flux**, with an optional reference image. HeyGen does a first pass, then sends a "mainline direction" to Nano Banana to match the person's look. Apart from Avatar 4, most models are HeyGen's own.
- **Public avatars** (thousands, added constantly) and community avatars.
- **Voices:** (a) **clone** your own voice. The recommendation is an **iPhone voice memo** ("the iPhone mic is pretty state-of-the-art"), or a professional mic if available. (b) **Voice design:** a prompt returns 3 samples to choose from (like ElevenLabs voice design). (c) **ElevenLabs API integration** imports all your ElevenLabs voices by copying in an API key.
- **Voice settings:** speed ("lower the speed… down to a tenth"); apply accents (Australian, Kenyan, etc.) while still speaking English, for localisation. Accents and voice generation "are kind of at odds", so experimenting with voice settings helps with harsh accents.
- **Script-based editor (AI Studio):** type the script. Features: **punch-in zooms** on chosen script sections; **custom pronunciation** for unusual or foreign words (also works with ElevenLabs voices); **pauses** via an ellipsis or a line break, or an inserted pause of a set length (e.g. 0.5 s) for lines like "no cameras, no studio, no waiting"; new scenes; text and text animations; background remover.
- **No alpha-channel export yet.** The caption reads "you can export avatar videos as with an alpha channel right now", but it is framed as "what we don't have… we're working on getting that right", so read it as not available (my reading of the contradictory caption).
- **Voice mirroring:** upload or record any audio performance, and HeyGen layers your selected voice onto it, keeping the delivery and emphasis. HeyGen's CEO Joshua's videos are almost all voiced by Nick or the content team, mirrored into their voice. It also works with **ElevenLabs v3 audio exported as MP3** ("perfect for… character creation"). Demo: a female employee's voiceover came out in Nick's voice.
- **B-roll inside HeyGen:** images via Seedream ("Cream"), Ideogram, Runway, Nano Banana, Flux Kontext. Video via Kling ("clean"), Seedance, Veo 3 ("V3"), Hailuo ("Halo").
- Output: **4K at a premium tier**. Frame rate: generate at a higher frame rate and **match the frame rate of the original avatar footage** (theirs was 30 fps, so generate at 30).
- Video translation (mentioned as a core product, not demoed in this cut).

### Workflow: training a digital twin
1. Choose a source: **video** (the true digital twin: mannerisms, micro-expressions) or **photo**.
2. Record **1–2 minutes** of footage. The on-screen directions say: "record 30 seconds with no gestures and then after that 30 seconds start gesturing for at least 5 seconds."
3. **Capture spec:** "ProRes 422 high quality" works very well. **Record in 4K** where possible. HeyGen staff shoot **4K ProRes on iPhone**. "It's a game of pixels… the more pixels you give our system, the better the output."
4. **Gesture detection:** **on** = "presentation mode", where the model focuses on and reuses the gestures from your training video (more precise, dynamic hand/body movement). **Off** = it generates natural-looking gestures automatically. Nick says the model is good enough that they often leave it off.
5. Upload by drag-and-drop, webcam, phone (QR code), or **a Google Drive URL, the fastest option**.
6. **Consent script:** read a verification statement plus a token code (anti-deepfake). Celebrity and known-face detection blocks uploads of other people.
7. In AI Studio: paste the script (from ChatGPT/Claude; authors paste book pages, instructors paste a whole lesson). Select a voice. Add pauses, pronunciations, zooms and scenes. Optionally use voice mirroring. Add B-roll. Generate.

### Prompt / script patterns
- Pauses: an ellipsis or a line break; avoid fancy bracket tags. ElevenLabs v3's bracket/quote tags exist, but Nick recommends ellipsis/line break or the pause tool.
- Write pronunciations phonetically for slang or foreign words.
- Use voice mirroring when emphasis and timing matter: perform the read yourself, then swap the voice.

### Rules of thumb for narrative AI film
- **Training quality caps output quality:** high resolution, high bitrate (4K ProRes), and enough footage. Too little footage gives a looping "bobblehead".
- **More reference images per identity gives better consistency** when generating that person in new settings/looks.
- **Separate performance from voice identity:** record the emotional delivery with any human, then map the character voice on top (voice mirroring / ElevenLabs v3 → MP3 → mirror). **(Inference: useful for consistent character voices with directed line readings.)**
- Match generated B-roll frame rate to the avatar footage frame rate.
- Format matters: the "half style" (avatar speaking + B-roll) works very well (Rowan Cheung example).

### What buyers/audiences want; business models
- Main HeyGen use case is the digital twin. The typical user is subscriber-focused entrepreneurs and creators without Premiere or DSLR skills, working on iPhones; usage is global.
- **HeyGen-as-a-service agencies:** HeyGen runs an agency programme. "Solo agencies" make avatars for CEOs or specific industries. CEOs shoot **multiple looks** with a long "shelf life", then the agency "crank[s] out content… over and over" without the CEO on camera. "**They charge a premium**", because a CEO's time is expensive.
- **"Founder stack":** the founder shoots a new avatar in each day's outfit; the media team has access and builds a bank of looks, then sources news, makes and publishes quickly.
- Case studies: **Varun Mayya** (captioned "Verun Meer") is openly an avatar, updates it about monthly with a background change, has about 1.2M followers and an editing team. **Rowan Cheung** uses the half-style format. **Vaibhav Sisinty** (captioned "Vib"), CEO of Growth School, was stuck at about 200k followers for about a year and has used mostly avatar content since February on YouTube, Instagram and LinkedIn.
- **Hook testing via Instagram Trial Reels:** make **5–6 avatar versions with different hooks**, post them as trial reels (shown to non-followers only, not on your profile until published), **kill the losers, publish the winner**.

### Failure modes → fixes
- Bobblehead/looping avatar from too little footage → more footage + Avatar 4.
- Robotic pacing → ellipsis / line break / timed pauses. Mispronounced words → a phonetic pronunciation override.
- Harsh accents with AI voices → experiment with voice settings.
- Slow uploads → Google Drive link.

### Cost / time
- 4K is a premium-tier feature. No other prices quoted. The YouTube cut ends early, with the rest behind GenHQ.

---

## 4. Netflix Exec Reveals How AI Can Help Creatives Make Money
URL: https://www.youtube.com/watch?v=mifEFcwBcG8

**What it teaches:** Industry context, not a tool tutorial. Rourke interviews the former head of product innovation at Netflix studio (name captioned "Cidi/City Sundar"). Topics: creative fear of AI, why creativity (not tools) is the moat, adoption, quality vs. volume, how to learn tools, and which tools and companies are durable. Recorded **22 September 2025**. The YouTube version **cuts off** before the low-budget-entry question is answered, and the "financial models" and "skills commanding a premium" promised in the intro aren't covered in detail in this cut.

### Guest background
Film school, then assistant director in Bollywood, then tech. **7.5 years at Netflix**, leading a team at the intersection of technology builders and creatives worldwide (filmmakers, editors, VFX artists, marketers, designers, technicians), translating creative needs into what tech teams build. Left about three months before recording to "democratize" this knowledge for creatives outside the LA/NY/Mumbai bubbles (t-shirt designers, jewellery designers, etc.). Their worry: "in two to three years, it'll be too late."

### Where AI fits in film/TV production (as said)
- **Animation is "one of those areas that's the most prime for AI innovation"**: backgrounds, characters, voice. "Consumers are able to accept AI generated content even more just by nature of the genre."
- **At Netflix's scale, AI is a scale lever:** "You're producing a thousand TV shows in 200 different places… AI becomes a really interesting lever."
- **For an average studio (10–20 shows/films a year), "I don't think it's a scale play"**. It's "how do you get wild creative ideas on screen that were never there before."
- AI is useful across "conceptualization, storyboarding, visualization" for creative work broadly.
- Reframe adoption as **reducing barriers to getting art made**: (1) monetising your creativity, (2) finding the right audience, (3) getting ideas made that were blocked by **budget constraints, traditional studio gatekeepers, or distribution models**. "This is a way to get… your ideas access to the world and the world access to your ideas."

### What makes AI work good (as said)
- "**The tools are commoditized and creativity is the ultimate… moat.**"
- AI slop = "people who aren't creatives and who aren't artistically brilliant using tools to flood the internet with garbage".
- "The arbiter of whether or not something is good is **whether consumers love it and how strong a vision you have**." "It's really you directing the tools. It's not the tools doing the work for you."
- Rourke's view: about 20% of people given "a pencil" can draw; the other 80% hitting a few buttons and posting is what produces slop. The 20% with traditional media experience (10–20+ years) are largely not adopting yet.
- **Evidence that volume ≠ lower quality:** a Stanford Graduate School of Business study (this year) of creative marketplaces flooded with AI content found **quality, economic potential/viability for creatives, and diversity of items all went up**. A Chinese art marketplace showed the same pattern, with consumer-perceived quality "higher than ever". Their read: "you can make a lot more stuff at above average quality compared to before" (they're "still wrestling with it").
- Rourke: to cut through the noise you need an understanding of **human psychology** and of what sets you apart. Keep testing formats and adapting fast. **Consume a lot of content** to calibrate where "average" and "high quality" sit, then aim for the top 1%. Taste comes from repetitions (Netflix's thousands of shows taught it what's good vs. bad).

### How creatives make money (as said)
- **T-shirt designer example:** used Midjourney to make **100 variations of t-shirt SKUs** and went from **about $1,000/month to about $20k/month**.
- Rourke: AI enables **bespoke, one-of-one / personalised** products instead of mass-printed identical designs.
- **Creative partner programmes** at AI companies are "an amazing way" to make great content more cost-effectively for people already invested. Caveat: they mostly hear from the 1% of power users.
- Community habits Rourke praises: **one spec advert a week**, and **posting AI content seven times a week on LinkedIn**.
- **Learning → output ("Mr. Beast philosophy"):** commit to using each new skill (e.g. a Higgsfield plugin, Nano Banana in Photoshop) to **make one thing better in your next project**, so the skills stack.
- **Don't try to master 15 tools.** Pick a few that fit your practice, or you'll be "endlessly caught in the learning loop without actually making anything". Rourke counters that a generalist overview is valuable because single-tool specialists get burned. Example: **Hedra** (a lip-sync/avatar model) lost value when **Veo 3** and **ByteDance** models came out. The guest agrees broad awareness is a strength; they just warn against paralysis from thinking you must learn all 8–10 video tools.
- **Durability rule:** "Never build your business or practice around a tool or a company that may not have durability three to five years from now." Midjourney faces IP lawsuits with an uncertain outcome. **Google is the most durable bet:** it has the data, owns the models, owns distribution (YouTube) and has creator tooling (Flow). "Every month there's a new best video generation tool", so build a *selective* tool portfolio.
- On AI companies: to reach about 30M creatives (the "Adobe Creative Cloud of the future"), image/video-gen companies must pitch to everyday creatives. Example: Runway Aleph targeting After Effects users. "I'm not quite sure a lot of… image and video generation companies are… quite there yet."
- **Adoption estimate:** "still very, very early days… the ratio still is like a thousand to one". Socials make it look further along.
- Anecdote: an animation student about $200k in debt was told by their school (May 2025) not to learn AI tools "because the unions are going to come and save us". The guest's advice is to find the specific fear (job loss, losing the human touch, preserving craft) and address that.

### Rules of thumb for narrative AI film
- The value is in **vision, taste and directing**. The tool choice isn't the value.
- **Animation/stylised genres get more audience acceptance of AI**. A good place to start narrative work **(inference: stylised looks are more forgiving than photoreal humans)**.
- Use AI to realise **ideas previously blocked by budget or gatekeepers**, rather than for volume alone.
- Stay **model-agnostic**: the "best" video model changes monthly **(inference for the app: abstract the model layer)**.

---

## Cross-video patterns

1. **References before generation.** Every workflow starts with gathered references: ShotDeck frames and UI screenshots (Blender), Pinterest images turned into prompts (UGC), 20–90+ images or 4K footage of a person (HeyGen). "Quality of input… equals the quality output."
2. **Lock identity assets first, then animate.** Multi-angle **character sheets with stated size** (Blender); a **hero image/start frame** with chained keyframes (UGC); an avatar **identity with many looks** (HeyGen). Motion is only generated once the look is fixed.
3. **Cheap proofs before expensive generation:** a one-sentence story read-back → low-quality numbered test sheet → low-res animatic → one measured full-quality frame → before/after sheet (Blender). Multiple low-cost image variants before video (UGC). Trial-reel hook tests before publishing (HeyGen).
4. **Scoped, specific revision instructions:** "don't change anything else", timecoded notes, "only change storyboard number four", plus reference-swap edits of one change at a time (UGC).
5. **An LLM as director/prompt-writer working from a fixed template.** Bracketed brief templates (Blender); image→tokenized prompt and the Veo 3.1 field template (UGC); scripts from ChatGPT/Claude into HeyGen. Tell the LLM explicitly to write the prompt, not generate the media.
6. **Hybrid real + AI beats pure AI for realism.** Real bookend footage restyled with Seedance 2.5 keeps the acting performance. Kling motion control transfers your own performance. HeyGen voice mirroring transfers your own vocal delivery. Blender grey blocking drives Seedance for camera and layout control.
7. **Consistency levers recur:** one persistent context per project (one Claude chat), the same accent/voice description in every prompt, the same reference image reused or chained, matched frame rate, numerically matched colour grade.
8. **Known AI weak spots:** on-screen text and UI get scrambled (so use Blender or avoid readable screens); artifacts at clip starts (trim); forced jump-cuts when chasing an end frame; photoreal humans in Blender (route to AI); looping/bobblehead avatars from thin training data.
9. **Recurring tool stack:** Nano Banana (Pro) for stills and look-painting; Seedance (2.5) via Higgsfield, plus Veo 3/3.1 and Kling (2.6 motion control) for video; ElevenLabs for voices; Claude as orchestrator (Fable 5.2 for Blender, Opus 5.5 for sound design); Premiere Pro for the edit.
10. **Pixels and capture quality matter:** 4K ProRes 422 HQ training footage, full-quality frames measured rather than guessed, render quality pushed explicitly.
11. **Business framing:** clients pay for saved time and premium output (CEO avatars, 30 s product ads, UGC). Test variants and keep the winners. Creativity and taste are the moat while tools commoditise. Stay model-agnostic and favour durable platforms (Google). Each video also funnels to GenHQ (the course, $97).
