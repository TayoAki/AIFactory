# E — Image-to-video, product insertion, character/brand consistency (5 videos)

Source: auto-captions, no timestamps. Quotes are verbatim from the captions, with filler words ("um", "uh") kept where they sit inside a quote. Speech-to-text fixes applied in my wording only: "V3/VO" = Veo 3; "Higsfield/Hicksfield" = Higgsfield; "Freepick/Freepic" = Freepik; "Flux Context" = FLUX.1 Kontext; "11 Labs" = ElevenLabs; "Miniax Haluo O2" = MiniMax Hailuo 02; "Charleslair / Max Vstappen" = Charles Leclerc / Max Verstappen; "Cabri/Capri" = Cadbury. Anything marked (inference) is mine, not the speaker's.

---

## 1. How To Put Products Into Google Veo 3 (Product Consistency Guide)
URL: https://www.youtube.com/watch?v=hSqznXKbp9Y

**What it teaches:** The annotated-first-frame method. You build one still image that holds the scene, a photo of the exact product, an arrow, and the written instructions. That image goes to Veo 3 as the start frame, and Veo moves or transitions the product into the scene with high one-to-one fidelity (app layout on an iPhone screen, text on a cereal box). It also covers mining short usable segments out of the 8-second clip.

### Tools / models
- **Midjourney**: generates the base scene with no product in it, or the "before" state (e.g. a deconstructed iPhone). Personalization is on ("it's understanding uh my taste"). The **Edit** feature erases a region (the product box) and regenerates it with an edited prompt.
- **Image Prompt** (a website called "image prompt"): you upload a screenshot (e.g. from a real ad) and it writes a text prompt tailored to a chosen model (Midjourney selected). 5 free uses per day.
- **Photoshop**: builds the annotated frame on a blank canvas, with the scene image layer, a product image layer, a new layer for a brush arrow, and text layers.
- **Higgsfield "Draw to Video"**: the same annotation canvas inside Higgsfield.
  - "Create blank" is Rourke's preferred start.
  - The default model is MiniMax Hailuo 02; Rourke switches to **Google Veo 3 Fast**, which they call "the best bang for your buck in terms of credits". It costs **80 credits per generation** on Higgsfield.
  - Canvas tools: scribble/brush, undo (Cmd/Ctrl+Z), eraser, a photo icon to upload an image (resizable), shapes (square/rectangle), lines, and a text tool (you can't drag out a text box).
  - **No text prompt is needed** in Higgsfield: it works from the image alone.
  - You can't download the annotated canvas, so Rourke screenshots it.
  - Higgsfield's own demos: explosion "splats" pasted onto a photo, after which the explosions appear in those exact spots; a car plus a robot added into a scene.
- **Google Flow → Frames to Video**: upload the image, then "crop and save".
  - Flow **requires a text prompt** of at least one word (e.g. "transition").
  - "Google V3 can only handle horizontal images and formats."
  - Upload policy error: "we do not allow uh image uploads of miners [minors] at this time. Please try a different image."
- **Flux Kontext (on Freepik)**: edits a character, here ageing a child up to a teenager so Flow accepts the image.
- **Video editor**: download the clip, scale it up to 1080p, crop in (to remove the white canvas or annotations), and cut.
- **Adobe After Effects**: suggested for correcting colour differences in post (the robot's panels came out blue instead of red).
- **Artlist**: sound-effects library for replacing broken audio.

### Workflow (in order)
1. **Concept and base plate.** Generate the scene in Midjourney *without* the target product, or with its "pre-transition" form. Iterate on the set: Rourke went from "metallic workshop counter" to the iPhone idea to a "cutting mat".
2. **(Ad variant) Reverse-engineer a real ad's look.**
   - Watch a real ad on YouTube (a Kellogg's advert) and screenshot a frame.
   - Upload the screenshot to the Image Prompt tool, select Midjourney, and generate a prompt.
   - Paste the prompt into Midjourney, **remove the parameters at the end**, and generate with personalization on.
3. **Strip the product out of the plate.**
   - In Midjourney Edit, erase the product (the box).
   - Scrub **every mention of the product from the prompt** ("anywhere in our prompt, we want to scrub through and remove anything where it mentions the product. That way when we regenerate ... it won't try to regenerate that").
   - Regenerate, then fix small details the same way (a messed-up milk jug became "a jug of milk on the table"). In Rourke's words: "craft and hone our first image frame here before we go ahead and give it to Google VO."
4. **Clear platform policy.** Flow rejected the image because it showed a child.
   - Midjourney edits to "a male teenager who looks excited" and "a man in his 20s" did not age the character enough.
   - What worked was **Flux Kontext on Freepik**: "replace, uh, the younger character to be a teenager".
5. **Build the annotated start frame** in Photoshop or Higgsfield Draw to Video:
   - the scene image;
   - the **exact product image**, as large as possible on the canvas (in Higgsfield Rourke sizes uploads to about a third of the canvas, but the product "as large as I can");
   - a simple **arrow/line annotation** from the area where the action happens to the product;
   - a **text box describing the action**, sized so it is fully visible inside the frame.
6. **Generate.**
   - In Higgsfield: Veo 3 Fast, blank prompt.
   - Or export/screenshot the frame and use Flow Frames to Video with a **minimal prompt that names only the first action**: "transition", "whip pan", "camera zoom in". In Rourke's words: "we're kind of basing this text prompt off of like the first um action that we're asking for this uh video generator to do for us."
7. **Review the rolls.** In Rourke's words, it is "kind of like pulling a slot machine". Compare product details side by side with the reference (icons, widgets, text).
8. **Iterate on the on-image text, not the prompt bar.**
   - When the output kept the white canvas or background, Rourke added a sentence at the *start* of the on-image text so it happens first.
   - When that still failed, they led with "no white background camera zooms into the image on the left to make it full screen" and then the action.
9. **Mine the footage.**
   - Download the clip, bring it into the editor, scale to 1080p, and crop in.
   - Cut the first ~2 seconds (the model "does this weird transition to kind of fill out the entire scene").
   - Keep only the best segment. "You do not want to use that entire 8-second long clip."
10. **Fix the audio.** If the audio is broken, remove it, take the audio from another roll, or lay sound effects from Artlist.

### Prompts (verbatim where given)
- **Porsche → Transformer on-frame text** (paraphrased by Rourke while explaining): "the Porsche drives really quickly through the warehouse, and as it's driving, it transitions into a Optimus Prime looking white transformer robot and stands inside the warehouse, and the camera swings around uh, and looks at the transformer." Rourke adds: "we're providing a little bit of camera motion in there. It's nothing too crazy, nothing too detailed".
- **Midjourney plate prompt** (deconstructed iPhone): "Bird's eye view of a cutting mat with equally distanced lines on a a cutting mat. Uh, laying on top of the cutting mat is a lot of tech parts that make up an Apple iPhone. The iPhone is completely deconstructed on the table, and the parts are neatly organized on the table. The scene is well lit with soft, professional, warm light."
- **On-frame text** (iPhone, Photoshop version): "all the components on the cutting mat rise into the air with zero gravity and transition into an iPhone with the screen on and all the apps showing on the mat."
- **Knight with props** (prompt bar left blank; the image was the only input):
  - On-frame v1: "camera pans right to show a closeup of the sword and shield on the ground."
  - On-frame v2: "knight rolls over and picks up the sword and shield."
- **On-frame text** (Higgsfield live build, iPhone): "the black iPhone rises up into the air. And all of the constituent parts of the iPhone also rise into the air with zero gravity ... the tech components combine in midair and creates a smooth transition into ... an iPhone with the screen on. The screen shows all the apps on the homepage and it sits upright on top of the cutting mat."
- **Fix 1, prepended to the on-frame text**: "The camera fills the screen with the cutting mat scene. And uh the whole screen is filled with the cutting mat and the wooden table uh underneath the cutting mat."
- **Fix 2, Rourke's stated rule of thumb**: "start your prompt with no white background camera zooms into the image on the left to make it full screen and then say what you want to happen."
- **Cocoa Pops on-frame text**: "the camera whip pans left to show the yellow cocoa pops. um box that is sat on the table. Um behind the Cocoa Pops box is a window and a bright light shines through the window onto the Cocoa Pops box." Flow prompt bar: "whip pan".
- **Cadbury Midjourney plate** (dictated): "a closeup image of a ... female who has her hand in her pocket. She is wearing blue jeans. Um, around the pocket uh is stitching ... the lighting has natural daylight ... she's sat in her car". Rourke varied the setting (car, underground train).
- **Cadbury on-frame text** (three instructions, read back by Rourke): "The camera zooms into her hand and the white background disappears. She is stood inside an office. The lady puts her hand into her pocket and pulls out the Cadbury Dairy Milk Oreo Bar. The chocolate bar is unopened. The camera pulls out and starts to zoom out as she pulls the chocolate bar out of her pocket." Flow prompt bar: "camera zoom in".
- **Flow prompt bar**, generally: "transition", "whip pan", "camera zoom in", always the first action only.

### Rules of thumb
- **Product size equals fidelity**: "the larger it is on the canvas, the more pixels it has to understand what the product actually is and all of the details around it."
- **Say "zero gravity" for floating/assembly transitions.** Video models try to keep physics plausible, so "if you tell it that there's zero gravity, it will then like help provide you with like a better transition."
- **Leave room in the frame for the product action.** For pulling a chocolate bar from a pocket, a wider shot is preferred over a super close-up: "it needs to make sense that the framing of the image has enough space for it". Rourke predicted the tight close-up "wouldn't work" but tested it anyway.
- **Instructions go on the image; the prompt bar holds only the first action** (Flow), or stays empty (Higgsfield).
- Put the camera instruction that must happen first (zoom to fill the screen, no white background) at the **start** of the on-image text.
- **Input count:**
  - "two image inputs definitely works really really well";
  - three inputs (a location plus two objects) has been done (Rourke covered it on Instagram);
  - multiple props in one scene are fine (the knight with sword and shield);
  - "trying to get multiple actions to happen, maybe it's starting to get a little bit complicated".
- Mining rule: don't use the whole 8 s, cut the opening transition, and start where the props/product are fully in (e.g. "start your video at the 4 second mark").
- Veo 3 at the time was horizontal only.
- When removing a product from a plate, remove it from the prompt too, or Midjourney regenerates it.

### Failure modes and fixes
- **Watch from cogs** (parts → watch): "it really really struggled with it". Abandoned.
- **iPhone from parts**: early rolls had "proportions ... pretty off". One roll matched app positions exactly: Safari, Apple Music, Settings, Wallet, Health, Apple TV, Podcasts, Maps and widgets.
- **iPhone via Flow screenshot**:
  - the status-bar time, battery and Wi-Fi differed from the reference, and there was a gap in the app grid;
  - the background was lost, leaving a white background.
  - Fix 1 (the camera-fills-screen sentence) gave "Not quite". Fix 2 (lead with "no white background camera zooms ... full screen") worked.
- **Transformer**: details matched (helmet marks, glass panels, wings, circular cog), but the panels were blue in the video and red in the frame. Fix in post (After Effects).
- **Cocoa Pops**: product text was almost entirely correct ("Real delicious, delightfully chocolatey. No artificial colors..."); only the last word was unclear.
- **Cadbury**:
  - Roll 1 was "so close" but showed "a bit of morphing as the Cadbury bar comes out of the pocket". Product fidelity was "pretty damn good".
  - Roll 2 had "the audio is completely messed up"; Rourke read the on-frame text aloud right before saying this. That the model spoke the on-image instructions is (inference). Fix: remove the audio and borrow it from the other roll or use Artlist.
  - Roll 2 could be mined as "a sneaky reveal", but roll 1 had better product fidelity, so they preferred roll 1.
- **Minors** blocked by Flow upload. Fix: age the character up via Flux Kontext.
- **Out of Higgsfield credits**: screenshot the annotated canvas and generate in Flow instead.

### Generations / selection / cost / time
- Each concept took several rolls (multiple Porsche/iPhone/knight/Vision Pro tries). Rourke keeps whichever roll best matches the product reference in detail, then mines a segment out of it.
- Cost: Veo 3 Fast is 80 credits per generation on Higgsfield. Rourke had used their whole month of Higgsfield credits.
- Midjourney plates also took several rounds (counter → iPhone → cutting mat; milk-jug fix; character age fix).

---

## 2. How To Make Viral Google VEO3 Videos (Image-To-Video Tutorial)
URL: https://www.youtube.com/watch?v=pZvSRHZxfiI

**What it teaches:** Two viral formats in Veo 3: the Bigfoot selfie vlog and the ASMR knife-cut. It covers keeping a character consistent across text-to-video generations by having ChatGPT put **hex codes** and unique identifying features into the prompt, keeping a voice consistent with the ElevenLabs voice changer, and swapping any product into an existing frame with Flux Kontext Max before animating it with Frames to Video.

### Tools / models
- **Google Gemini (Pro subscription)**: a video button, "generate with Google V3".
  - A text prompt gives audio with lip sync.
  - An uploaded photo gives audio but **no lip sync** (at that time). That is fine for ASMR.
  - Rourke says no VPN or US email is needed for this route.
- **Google Flow**: offers Text to Video, Frames to Video and Ingredients to Video; Rourke only uses the first two.
  - Settings: **Veo 3 Fast = 20 credits/generation** vs **Veo 3 Quality = 100 credits/generation**.
  - Rourke says "Do not use Google V3 quality". Fast is "just as good slash like on par".
  - Rourke sets the number of outputs to 2.
- **ChatGPT**: writes all the Veo prompts. Any LLM works ("You could use Google Gemini as well").
- **Wispr Flow / Super Whisper**: free dictation, activated with Option+Space, so they can speak long, context-rich briefs to the LLM. Rourke claims it gives "about 3x" productivity; typing the ASMR brief "would have taken us about 10 minutes".
- **MP4→MP3 converter** (any website), or export MP3 from Premiere Pro.
- **ElevenLabs voice changer**: upload the clip's audio, pick a library voice ("Arnold"), and generate.
- **Freepik → Flux Kontext Max** (Model → Flux → Flux Kontext Max): returns **4 options per generation**. "with a certain subscription, you actually get unlimited images".
- **Photoshop Generative Fill**: fills edges around the Kontext output.
- **Video editor**: layers the ElevenLabs audio over the original.

### Workflow A: consistent character (Bigfoot vlog), text-to-video
1. Dictate to ChatGPT:
   - the platform and goal;
   - a request for **hex/RGB codes** for the character's fur;
   - one **unique identifiable feature** (the hat).
2. Dictate a second message describing the action, camera POV and dialogue.
3. ChatGPT returns a prompt with hex codes for the fur and the hat. Rourke copies only the final combined prompt.
4. Paste it into Flow **Text to Video**, set Veo 3 Fast and 2 outputs, and generate.
5. Compare the two outputs. In Rourke's words they were "pretty much almost identical ... because we've got the hex code in here for the fur and we've also got the hex codes for the hat."
6. For a new scene, ask ChatGPT, in the same thread, for the same character with the same hex codes in a new setting. Generate.
7. **Consistent voice:**
   - download the video and convert it to MP3;
   - upload it to the ElevenLabs voice changer, choose the voice, and generate.
8. **Patch the audio in the editor.** Lay the ElevenLabs audio (green track) over the original Veo audio (blue track). Where ElevenLabs garbled a word ("vlog" came out "Glog") or a laugh sounded robotic, cut back to the original audio. "if your voices aren't too different ... it's quite hard to tell".

### Workflow B: ASMR knife video, text-to-video → product swap → frames-to-video
1. Start a new ChatGPT conversation and dictate a full brief (quoted below).
2. ChatGPT returns three separate prompts. Ask it to "combine this prompt into one master prompt" for an 8-second video.
3. Paste the result into Flow Text to Video.
4. Evaluate the output. The knife was consistent; the Minecraft glass block was not accurate. Ask ChatGPT to revise and "specifically mention a Minecraft glass block". Optionally ask it to define a more identifiable pair of trousers, because the pants changed between videos. Regenerate.
5. **Product swap:**
   - take a still screenshot of a frame;
   - in Flux Kontext Max, upload the frame plus a product photo (Nutella) and write the edit instruction;
   - you get 4 variants; pick one;
   - optionally run Photoshop Generative Fill around the edges.
6. **Animate the swapped frame.**
   - Flow, **Frames to Video**: upload, crop and save.
   - Upload the same image to ChatGPT and ask for an ASMR prompt "based on the reference image" with the new action (the cut, the spread oozing).
   - Paste the prompt into Flow and generate 2 outputs. Keep the better one.
7. Repeat with any product. The knife, board, background and hands stay identical; "all you have to do is just upload a reference photo of the thing that you're trying to change."

### Prompts (verbatim)
- **Bigfoot foundation (dictated to ChatGPT):**
  > "So, I'm looking to create a viral video for Tik Tok and Instagram using Google V3. I would like to create a Bigfoot character and I would like you to give me an accurate hex code or an RGB code of this Bigfoot character's hair. This way I will be able to unlock consistency between all of my future generations. So that way when we give this prompt to Google V3, they'll understand the exact color of the hair that I'm trying to have on my Bigfoot character each time we generate the image. I would also like to create a unique identifiable feature about this Bigfoot character. So for that, I would like to have the Bigfoot character wearing a beige hat that has the Vans logo in black written on top of the hat and the brim of the hat is green, like a light sage green."
- **Bigfoot action (dictated):**
  > "So, now I would like to create this character who is he's always holding like a phone in a selfie kind of camera mode. I would like him to be holding uh the phone in the kind of selfie camera mode. So, the camera angle is almost from like his arm stretched out that he's holding this this phone. And then I would like to have this character running through the snow and I would like him to be saying, "Hey, what's up guys? Welcome back to another vlog.""
- **Scene change:** "Now using this exact same character using the same hex codes, please can you put him sat in a comfy armchair by a fire and he's also recording himself on an iPhone." The generated line was "All right, guys. Today's vlog is a little more chill."
- **ASMR brief (dictated):**
  > "I'm looking to create a Google V3 viral video for Instagram and Tik Tok. I would like it to be an ASMR style video where there is a consistent character who is holding a knife. Let's give this character a few identifiable features. So maybe the blade or the knife that they're holding is made of gold. So, we have a golden knife and the handle is made of emeralds. Right now, uh the background for this, I would like the background to be um a grass desert biome, like a almost like African dried grass. So, it's like kind of yellow in color. And we can only see the man from the waist down. And the man is holding this knife. And it's a closeup of the man holding the knife. and he is chopping different objects on a wooden chopping block. The wooden chopping block should be very easily identifiable. So, please write in some descriptions of the wooden chopping block. And the man should have the same ethnicity. So, please label the man's ethnicity as white and you can then so that we can have like a consistent character throughout all of our future generations using Google V3. I would like you to have the object that the man is cutting through to be a glass block from Minecraft. So, please provide an accurate description of a glass block from Minecraft. And the man is chopping through the glass block. Um, and it's uh the focus is on the ASMR sound of the knife chopping through this glass block."
- **Merge:** "Please, can you combine this prompt into one master prompt so that we can create an 8-second long video and the knife chops through the glass block and it chops it into slices."
- **Revision:** "the prompt that you gave me and the output didn't actually give us the exact Minecraft block. So please can you create uh in the prompt and specifically mention a Minecraft glass block. It should be very accurate to the Minecraft glass like cube."
- **Wardrobe-lock suggestion:** "hey the trousers or the pants have changed in each of these videos here. So please can you actually go in and like help create like a more identifiable pair of pants?"
- **Flux Kontext Max swap:** "please can you change the green glass ball and replace it with a pot of Nutella. The pot of Nutella should sit seamlessly on top of the wooden log and the knife should be resting on on top of the lid of the Nutella."
- **Image-grounded video prompt request (image uploaded to ChatGPT):** "please create me a similar ASMR style video. However, it's based on the reference image. So, I would like the knife to chop through this uh jar of Nutella. And when the knife cuts through it, there's chocolate spread inside of the Nutella that kind of oozes out."

### Rules of thumb
- "the real secret is to use hex code". Codify colours of fur, clothing and props as hex/RGB in every prompt.
- Give the character **one unique, identifiable feature** (the beige Vans hat with a sage-green brim). Label stable attributes explicitly (ethnicity "white"; a described chopping block; identifiable trousers).
- LLMs are "very context heavy". Speak long briefs instead of typing short ones.
- Use Veo 3 Fast for iteration so you don't burn credits.
- For product swaps, edit the *still* (Kontext) and keep everything else, then animate. The animation prompt should come from an LLM that has seen the new still.

### Failure modes and fixes
- The selfie phone screen showed an odd effect. Rourke accepts this as normal hiccups and keeps the better roll.
- Logos varied slightly between rolls, though the hat colours held.
- Physics: one ASMR roll's "physics ... don't make so much sense"; one Nutella roll had "weird bit of physics". Rourke picks the other roll.
- Prop inaccuracy (the Minecraft block): re-prompt via the LLM with an explicit, accurate description.
- Wardrobe drift (trousers): ask the LLM to define a more identifiable garment.
- ElevenLabs speech-to-speech mis-transcribes words and makes laughs robotic: cut back to the original audio for those words.
- The Kontext output may have edge issues: use Photoshop Generative Fill.

### Generations / selection / cost
- 2 outputs per Flow prompt, then Rourke picks the better one.
- Kontext gives 4 variants per run.
- Credits: Veo 3 Fast is 20 per generation and Quality is 100. Rourke says "it is a fifth cheaper", meaning one-fifth the price.

---

## 3. How To Put Yourself Into Google VEO 3 (Image-To-Video Tutorial) July 2025
URL: https://www.youtube.com/watch?v=_5LuBKXSV5k

**What it teaches:** Making yourself the consistent, talking main character of an ad. Build a likeness image of yourself (Higgsfield Soul character, or Midjourney Omni Reference), put the exact product in your hand (Flux Kontext), upscale it (Magnific), and animate it with lip sync in Veo 3 Frames to Video (Flow) from an LLM-written prompt. Then make the voice consistent with the ElevenLabs voice changer.

### Tools / models
- **Google Flow, Frames to Video with audio / lip sync** (new at the time).
  - Access then required a **US-created Google email** (bought online for "less than a pound") plus a **VPN set to the US**. Outside the US, uploading an image of yourself errors out (Rourke attributes this to copyright laws).
  - **Wide aspect ratio only, no portrait.**
  - **Veo 3 Fast = 20 credits; Quality = 100 credits.**
  - Flow also has "add to scene": a timeline where you can make a whole ad or short film, adjust clip length, and **extend** a clip.
- **Higgsfield Soul, "create a character":**
  - Upload photos of yourself. Rourke used **20**; the limit is **up to 70**.
  - Use multiple angles and poses, smiles, and shots that show body size and frame.
  - Higgsfield scores dataset quality ("excellent") and auto-names the character ("curly sunlit wanderer").
  - Generation options: aspect ratio, high quality vs basic (faster), character set, style presets.
  - Images take about **2–3 minutes**.
- **Midjourney Omni Reference** ("add images" → omni reference): upload a photo of yourself. The **omni weight slider** is counter-intuitive: Rourke uses **100–150** for an accurate likeness; **1000** gives "crap", confused images.
- **ChatGPT, dictated via Super Whisper** (two-key shortcut): writes the image prompt tailored to the named model, and later writes the Veo prompt from the uploaded image. Any LLM works (ChatGPT, Gemini, etc.).
- **Freepik → Flux Kontext Max**:
  - puts the exact product (Dior Sauvage bottle) into the character's hand from a second uploaded reference image;
  - generates other angles of the same scene;
  - unlimited images on some Freepik plans;
  - outputs are **lower resolution**.
- **Magnific image upscaler**: upscales Kontext outputs and adds detail (e.g. hands). Can also style-transfer.
- **Photoshop**: replaces wrong branding text on a product.
- **MP4→MP3 converter**: "I literally just searched MP4 to MP3 ... Go to the first website".
- **ElevenLabs Voice Changer** (left sidebar → Voice changer):
  - upload the MP3 and choose a voice library voice (e.g. "Bradford");
  - the model is "11 Labs V2" (probably Multilingual v2 — inference). The v3 model is *not* available for voice-to-voice yet;
  - a voice clone needs "just 2 minutes worth of data";
  - Rourke recommends library voices ("they have days and days worth of training data"), including the "best voices for the V3" section.

### Workflow (in order)
1. **Access.** Get a US Google account and a US VPN for Flow Frames to Video with audio.
2. **Dataset.**
   - Take about 20 photos of yourself (up to 70): different angles and poses, plus very close-up shots of the face and facial features, so close-ups (e.g. posing behind a perfume bottle) come out well.
   - Wear the clothes you want in the outputs: unprompted, the model uses the clothing from the reference photos.
3. **Create the Higgsfield Soul character.** Upload the photos, check the quality score, name the character, and create it.
4. **Write the image prompt with an LLM.** Dictate to ChatGPT which model you are using (Higgsfield Soul plus your character preset), the ad type, the setting, the product and the lighting. ChatGPT returns a model-tailored prompt.
5. **Generate stills in Higgsfield Soul.** Use the General style; get "presets in through prompting" rather than the preset styles. Generate a couple of options and download the best ones.
6. **(Alternative) Midjourney with Omni Reference.**
   - Paste the same prompt, add your reference photo at omni weight 100–150, **and add a text description of yourself** (hat, hair).
   - Generate many images until one looks like you. ("I've generated a lot of images here to try and get one image that I'm happy with.")
7. **Product replacement.**
   - In Flux Kontext Max, upload the chosen still and a product photo, then instruct.
   - If it doesn't work, describe the product visually.
   - If you get a refusal, remove the brand name from the prompt.
8. **Upscale** the Kontext output in Magnific. Fix wrong label text in Photoshop if needed.
9. **Animate.**
   - Flow → new project → Frames to Video → upload the still as the **first frame**, then crop and save.
   - Upload the same still to ChatGPT and dictate the action, camera move, ambient motion and dialogue line.
   - Paste ChatGPT's Veo prompt into Flow. Choose Fast or Quality and generate.
10. **Review and regenerate.** "We could keep regenerating until we get something better." Compare Fast and Quality.
11. **Coverage.** Add the clip to the scene / timeline and extend it if needed. Generate more angles of the same scene with Flux Kontext (close-up, side profile, from behind), and animate those too.
12. **Consistent voice.**
    - Download the clip, convert it to MP3, and upload it to the ElevenLabs voice changer.
    - Choose a library voice or your own clone, then "generate speech".
    - Replace the audio in your editor.
    - If you use your own clone, **prompt the accent in Veo** (e.g. British). The voice changer changes "the tone, the pitch" but not the accent.

### Prompts (verbatim)
- **Dictated to ChatGPT for the Higgsfield Soul image:**
  > "I'm using Higsfield Soul and I'm using a character preset that I've created of myself. I would like to create an image of myself where I'm standing outside and this is going to be a perfume advert. So, let's put myself in a nice field and let's have like long growing crops that kind of come up to my waist height. And I would like me to be holding a Dior Savage perfume bottle. Please write me a prompt for that. And let's make it golden hour as well for the lighting."
- **Midjourney self-description additions** (with Omni Reference): "the man is wearing a beige hat and it has the Vans logo on top of the hat. The brim of the hat is green." and "the man has medium to long brown curly hair".
- **Flux Kontext Max, product into hand:**
  - v1: "the man in the field is holding the reference perfume bottle out to the camera." This did not work.
  - v2: "holding the black and blue perfume Dior bottle". This was refused, which Rourke assumes was because of the word "Dior".
  - v3: Rourke removed the brand name. This worked ("a little bit crap ... I could do a better job in Photoshop").
- **Dictated to ChatGPT with the still attached (Veo prompt request):**
  > "Using Google V3, I would like to turn this image into a intro for my product ad. I would like this character to hold the perfume bottle and present it to the camera. So they extend their arm and present it out to the camera. I would also like the camera to slowly zoom into the character who stood in this field and I'd like there to be a subtle breeze kind of blowing the crops around. I would then like my character to say here here's why you should buy this brand new product."
- **Kontext coverage prompts:** "generate a closeup shot of this man's face holding the perfume bottle" and "generate a side profile of this man in the field".

### Rules of thumb
- Character likeness:
  - clothing in the training photos becomes the default clothing;
  - include close-ups of the face;
  - more photos, up to 70, train "a much better data set".
- Midjourney Omni Reference: "Deceivingly you'd think that the higher the strength the higher the reference ... Wrong." Use **100–150**, and pair the reference image with a written description of the person's distinguishing features.
- Higgsfield Soul presets "mess up the visuals slightly". Use General and put the style in the prompt.
- Always tell the LLM which image/video model the prompt is for, and give it the reference image when you write the video prompt.
- Veo 3 Frames to Video read and preserved the product's branding from a wide start frame. On the zoom-in "we actually get a Dior and it's trying to ... put the word sage on here". The face stayed consistent through the zoom, which Rourke says was "a huge problem ... with other video generators in the past".
- Brand names in edit prompts can trigger refusals. Describe the product by appearance instead.
- Kontext outputs are low-res. Always upscale them (Magnific) before animating.
- The voice changer keeps the source accent, so prompt the accent you want in Veo.

### Failure modes and fixes
- Veo added unwanted **background music**. Fix: regenerate, or replace the audio in post.
- The Fast output was lower quality. Quality looked "relatively similar", but the label text was better ("the text looks bloody good on that").
- Midjourney likeness gives "characters who look a little bit wonky". Fix: omni weight 100–150 plus a text description, then many rolls.
- Kontext didn't place the bottle. Fix: describe the bottle. A brand-name refusal: remove the name. The result was mediocre; Rourke says Photoshop would do better.
- A Kontext alternate angle had wrong label text. Fix: upscale, then replace the branding in Photoshop.
- With your own cloned voice, an American accent came out with "a bit weird like European kind of twang" because Veo generated an American accent. Fix: prompt the accent in Veo, or use a library voice.

### Generations / selection / cost / time
- Higgsfield: "a couple of different options" per prompt, about 2–3 minutes each.
- Midjourney: "a lot of images" to get one good likeness.
- Flow: several rolls in both Fast (20 credits) and Quality (100 credits). Rourke showed 3–4 takes and called the second Fast take "actually really good".
- Kontext alternate angles "load in at lightning speed".

---

## 4. Master Google Nano Banana Pro (Hidden Features)
URL: https://www.youtube.com/watch?v=eqf_TT1g8ws

**What it teaches:** Nano Banana Pro as a still/start-frame engine:
- accurate product text from a reference image (fix it with closer shots);
- brand and style consistency by uploading **screenshots of a written guideline/brief** as reference images;
- celebrity and self-likeness from one face reference;
- a storyboard → shot-list → single-panel-upscale workflow for previsualising every shot of an ad from one image.

### Tools / models
- **Google Nano Banana Pro on Higgsfield.** It was unlimited 4K there at the time, with a Black Friday sale at 65% off monthly and annual plans. Rourke sometimes calls it "Nano Banana 2" / "Nano Banana 2 pro".
  - Resolutions are **1K / 2K / 4K**; the original Nano Banana was 1K.
  - Rourke recommends **2K**: it is quickest, and 4K "you basically have to generate it in 2K and then it upscales on the back end to 4K".
  - **Up to 8 reference images.** The aspect ratio is selectable (e.g. 16:9).
- **ChatGPT**: writes a brand guideline from a logo, or a style "brief" from a sample image.
- **Google Docs**: the guideline is pasted in, zoomed out, and **screenshotted page by page**. These are the "six pages of documents and instructions" they upload.
- **Higgsfield "Draw" section**: upload an image as media, draw a **rectangle** around one storyboard panel, add text, and "generate image" to regenerate that panel full-frame.

### Workflows
**A. Product shot with accurate packaging text**
1. Upload a reference of the product: a flat dieline ("net") or a product photo. Rourke found the dieline is not strictly needed.
2. Prompt the placement, scene and photo style.
3. If the label text is wrong ("favor reducer" instead of "fever reducer"), regenerate a **closer shot**. "the product is so far away. So, it's only got very small pixels to work with. But when you generate more close-up shots, you get a lot better results."
4. Try both a "professional photography" version and a "natural UGC iPhone style photography" version.

**B. Brand-consistent graphics via guideline screenshots**
1. Create a graphic (e.g. a health-info poster from the product photo).
2. Quick version: upload the logo and say "change the color design to match my logo" / "make the image match my brand style".
3. Robust version:
   - ChatGPT: "Write me a brand guideline for this logo here." The output includes hex codes.
   - Paste the guideline into a Google Doc and screenshot each page.
   - Upload all the screenshots plus the poster, keep the same aspect ratio, and prompt: "change the design of this poster to match the brand identity outlined".

**C. Reusable art-style profile ("style reference like Midjourney")**
1. Upload a sample image (a halftone-pattern design) to ChatGPT and ask for an exhaustive style brief.
2. Paste the brief into a Google Doc, screenshot the pages, and upload them to Nano Banana Pro, plus a product reference (iPhone).
3. Prompt "based off of the creative brief, ...". Later prompts with the brief still loaded inherit the style.
4. Rourke suggests making it a custom GPT so the prompting is automatic.

**D. Storyboard → shot list → hero frame (previs for an ad)**
1. Upload a style reference (a Red Bull ad image) and ask for a 6-shot sketch storyboard in 16:9.
2. Restyle the whole board with "change this to a Pixar animated style".
3. Upload the restyled board and ask for an 8-shot shot list from scene 1 (close-up, tighter close-up, product close-up, over-the-shoulder, holding the product, grabbing the product off the floor...).
4. Pick a panel. In Higgsfield Draw, upload the grid, draw a rectangle around the panel, add text, and generate. The result is that panel as a full-frame, high-quality image.
5. From that frame, edit anything or generate more camera angles.
6. For a planned camera move, generate the **start frame** (e.g. a close-up of the can in the same environment) at 2K, 16:9, intended for a shot that "pan[s] back out over her shoulder". That this close-up becomes a video start frame is (inference) from context; Rourke only generates the still here.

**E. Likeness**
- Celebrities need **no reference**: "You can simply write in their name".
- Self: one face reference plus a prompt.
- Products: one product reference (iPhone, camera) gives stylized product shots and multiple angles; "point to one of these" and generate it full-screen.

### Prompts (verbatim)
- Font edit: "replace the text in the paragraph to be Poppins bold and make it fit in the text box". It added a drop shadow; fix with "no drop shadow".
- Steve Jobs: "Steve Jobs holding the iPhone to his ear" (plus an iPhone reference image).
- Packaging: "create uh an image of this packaging with flawless text integration. Um, and add this box on the edge of a um a sink or a faucet in a bathroom. Professional photography style image."
- "Place this box of Advil on a uh let's say a kitchen countertop and have a older lady stood behind smiling looking down at the box of Advil."
- Close-up fix: "a closeup image of the uh box of Advil on a kitchen countertop um professional photography", plus a variant in "natural UGC iPhone style photography".
- Poster: "explain the possible health implications by taking this drug through a graphical poster".
- Brand: "change the color design to match my logo" / "make the image match my brand style".
- To ChatGPT: "Write me a brand guideline for this logo here."
- With the guideline screenshots: "change the design of this poster to match the brand identity outlined".
- To ChatGPT, for the style brief: "Write a entire uh brief for a brand identity around this halftone pattern style design. Get as detailed as you can so that um if we were to give this information to someone else, they'd be able to accurately recreate this half te pattern style for every image they create."
- "based off of the creative brief, create an image that represents the iPhone 17 in a graphic poster style" (plus an iPhone reference).
- "a graphic poster of um Harry Potter um standing with side profile with his back against the edge of the poster with his wand raised to his chin. text on the poster says ink bleeds uh in magic."
- Storyboard: "Make a sixshot sketch style storyboard for a Red Bull advert in the style of the reference image showing a commercial for Red Bull. Each shot should be in 16x9 aspect ratio." It returned 8 panels.
- Restyle: "change this to a Pixar animated style".
- Shot list: "take the first scene from the storyboard and generate a shot list of eight shots from this scene. Keep it in the Pixar theme."
- Panel upscale (Higgsfield Draw, rectangle around the panel): "generate this frame in uh in full 16x9 aspect ratio um crisp high quality Pixar details".
- Self plus celebrities: "get an image of this man on the Formula 1 podium wearing a beige Vans hat next to Charles Leclerc and Max Verstappen".
- Start-frame close-up: "generate a close-up image of the Red Bull can in a Pixar animation style in this environment" (2K, 16:9).

### Rules of thumb
- Text and label fidelity scale with the product's size in frame. Generate closer shots for packaging-heavy products (pharma etc.).
- Written guidelines work as image references: the model "got a really solid understanding of text inside of these briefs".
- A storyboard grid previsualises all angles in one generation. Then "point at the frame that we like and go, 'Yep, now generate that in full'".
- Nano Banana Pro keeps product proportions better than the original Nano Banana. With the original, a referenced shoe "would look way too big in comparison to the rest of the body".
- Fabric macro shots hold up well. Text stays crisp even on out-of-focus background sponsor boards.
- Use 2K for speed.

### Failure modes and fixes
- An unwanted drop shadow: add "no drop shadow".
- Small or distant label text misspelled: use a close-up framing.
- The brand restyle "changed the integrity of the actual product" (but added the logo unprompted, pulled from the web).
- Asked for 6 storyboard shots, got 8.
- One style-brief output was "just horrific"; the others adhered to the brief.
- Random text on the can in a stylised frame: look up the real can text and prompt it explicitly.

### Selection / cost
- Higgsfield unlimited 4K Nano Banana Pro at the time; 65% off sale.
- Rourke generates several aspect ratios and variants and picks the best ones. No per-image credit figures were given.

---

## 5. How to Make AI Images That Stay On-Brand (Magnific One)
URL: https://www.youtube.com/watch?v=johhEdV5ifQ

**What it teaches:** Magnific 1 (Magnific's own image model) with a **Brand Kit**: an uploaded guideline PDF plus up to 50 references, or a scraped website, applied to every generation. It also covers using Claude to build the brand kit and to write a prompt set for stress-testing an image model, and node-based character-sheet plus location references in Magnific Spaces.

### Tools / models
- **Magnific 1 image model**, selected in the models menu.
  - "trained by professional photographers", with stylized and cinematic output; Rourke says it outperforms Midjourney "according to benchmarks".
  - **1K / 2K / 4K** generation. Per-resolution costs were shown on screen but not read out.
  - Many aspect ratios. It can **resize assets** to 1:1, 9:16 and 16:9 creatively.
  - It was free and unlimited for 1 week after the video posted.
- **Magnific Brand Kit** (Library → Brand kit → Create):
  - upload files, up to **50 references**: Rourke used 49 images plus 1 PDF guideline;
  - or use the **website option**: paste a URL and the agent does "deep research" and pulls the logo, colours, fonts and imagery. It returned no assets in Rourke's test;
  - the kit holds **do's and don'ts**: logo placement, logo size and pixel size, voice rules;
  - it can be shared across team or enterprise accounts.
- **Magnific Agent**: takes a list of needed assets, or a document of prompts, and batch-generates them.
- **Magnific Spaces**: a node board. Image Generator node → choose Magnific 1 → connect reference nodes (character sheet, location). To pull in a brand kit, right-click and search "brand".
- **Claude desktop app**: scrapes your website into a brand-guidelines kit (PDF plus images) using a template prompt (in the description, not read out). Also writes prompts from a reference grid.
- **ShotDeck** (or any large image library): the source of reference stills for model testing.
- **Comparison**: "Nano Banana 2" gives higher contrast and very dark blacks. Magnific 1 gives "nice soft kind of lighting texture", more "cinematic blur in the background", and no "plasticky AI skin texture". Same prompts, different output.

### Workflow
1. **Build the brand kit with Claude.**
   - Give the Claude desktop app your site link and the template prompt.
   - It produces a guideline document and imagery: illustrative style, logos in light and dark mode, typography and weights (Poppins; display/heading/body/label), page screenshots, colour scheme, mission, do's and don'ts.
2. **Create the Magnific brand kit.** Library → Brand kit → Create → drag in the folder (49 images + PDF) → name it → create. The agent processes it.
   - The URL-only route is the alternative. "The best results ... by using Claude to actually go on your website."
3. **Set do's and don'ts.** Logo placement, logo size and pixel size, voice rules.
4. **Batch on-brand assets.** Write a long list of every image type the company needs and give it to the Agent with the brand kit attached. It generates social assets, LinkedIn spotlights, customer cards, stickers on laptop mockups, pitch-deck and one-pager pages, and hiring banners.
5. **Test a new model's range.**
   - Screenshot a ShotDeck grid of varied frames.
   - Claude: "Write prompts for each of these images individually and put it all into a document for me."
   - Give the document to the Magnific Agent and compare the generated set with the originals (lighting, motion blur, reflections, skin).
6. **Character-consistent stills in Spaces.**
   - Image Generator node, Magnific 1, short prompt, **character sheet connected as a reference**.
   - Run 5 generations at 4K in the chosen aspect ratio.
7. **Add a location reference node** and use the same short prompt; run 6.

### Prompts (verbatim)
- To Claude, for model testing: "Write prompts for each of these images individually and put it all into a document for me."
- Magnific 1 with a character sheet: "an editorial image of this man". Rourke notes "the prompt is so short".
- "create a Y2K poster of this man as the main character"
- With character plus location references: "create a Y2K poster style of this man"
- Do's and don'ts learned from Rourke's site: "don't use hype words, hypey language. Do use prices and facts. Use small AI in-jokes and error, you know, on empty states."

### Rules of thumb
- Feed the model a full brand guideline (fonts, colours, logo rules, do's and don'ts, page screenshots). The same prompt with and without the brand kit gives clearly different results: with it, output is on-brand; without it, generic.
- The **character sheet** is the standard identity reference "which we use in all of our projects". Locations can be referenced the same way.
- Batch through an agent from a list or prompt document instead of prompting one by one.
- Test any new image model against a ShotDeck-derived prompt set before relying on it.

### Failure modes
- The URL-only brand kit "won't specifically extract a lot of the imagery". Fix: upload files manually, built with Claude.
- Location reference adherence: **3 of 6** outputs ignored the location reference. "with a lot of guidance, I'm sure you could get a lot cooler results".

### Generations / cost
- 5 generations at 4K (character sheet only); 6 with character plus location.
- Costs per 1K/2K/4K were shown on screen only, not spoken.
- Unlimited for one week at launch.

---

## Cross-video patterns

1. **Still first, motion second.** Every workflow perfects a start frame (or a set of them) before any video generation, using Midjourney, Higgsfield Soul, Nano Banana Pro, Magnific 1 or Flux Kontext. Animation then happens in **Veo 3 Frames to Video**, via Google Flow or Higgsfield. Text-to-video is used only when there is no fixed product or likeness (the Bigfoot and ASMR formats).
2. **An LLM writes the prompts, briefed by voice.** Rourke dictates long, context-heavy briefs to ChatGPT or Claude (Super Whisper / Wispr Flow), **names the target model**, and for video prompts **attaches the start frame** so the motion prompt matches the image. The same LLM writes brand guidelines and style briefs from a single logo or sample image, and prompt sets from reference grids.
3. **Identity anchors that recur:**
   - **hex/RGB codes** for colours;
   - **one unique identifying wardrobe item**: the beige hat with the Vans logo and sage-green brim appears on Bigfoot, in Rourke's own Midjourney prompt, and in the Nano Banana F1 prompt;
   - explicitly labelled stable attributes (ethnicity, a described chopping board, identifiable trousers);
   - reference photo datasets (20–70 photos), character sheets, and Midjourney Omni Reference at weight 100–150 plus a text description.
4. **Product insertion is done on the still, at maximum pixel size.**
   - Flux Kontext Max (Freepik) takes the scene plus the product photo plus a one-line placement instruction and returns 4 variants. Its output is low-res, so upscale in Magnific; fix wrong label text in Photoshop.
   - Or composite the product photo straight onto the frame with arrow and text annotations and let Veo transition it in.
   - Both the Veo 3 and Nano Banana videos stress that **the bigger the product in frame, the better the text and detail fidelity**. Use close-ups for label-heavy products.
5. **Prompt-placement tricks for Veo 3 image-to-video:**
   - instructions written *on the image* work;
   - the prompt bar holds only the first action ("transition", "whip pan", "camera zoom in");
   - an opening camera instruction ("no white background ... zooms ... full screen") clears the annotation canvas;
   - "zero gravity" helps object-assembly transitions;
   - leave framing room for the action.
6. **Veo 3 Fast over Quality.** Fast is 20 credits on Flow (80 on Higgsfield) vs 100 for Quality, and in Rourke's view nearly the same quality. Rourke iterates on Fast. Veo 3 was wide/horizontal only at the time; clips are 8 seconds.
7. **Generation is a slot machine.** Rourke generates 2+ outputs per prompt (Flow ×2, Kontext ×4, Higgsfield "a couple", Magnific 5–6), picks the take with the best product or likeness fidelity, and iterates on the prompt text when every take fails the same way.
8. **Mine, don't use whole clips.** Cut the first ~2 s of an image-to-video clip, keep only the strongest segment, scale or crop to 1080p in the editor, and borrow audio from other takes or a sound-effects library when the generated audio breaks.
9. **Consistent voice in post.** Download → MP4→MP3 → ElevenLabs Voice Changer (library voice or your own clone, v2 model) → splice it over the original. Revert to the original audio on mis-transcribed words and laughs, and prompt the desired accent in Veo, because the changer keeps the accent.
10. **Coverage from one master image.** Get other angles by:
    - editing the hero still (Kontext: "close-up of his face", "side profile");
    - or generating a storyboard grid or 8-shot list in Nano Banana Pro, then regenerating the chosen panel full-frame (Higgsfield Draw rectangle plus text);
    - then animating each angle.
11. **Brand consistency comes from written guidelines used as references.** A ChatGPT- or Claude-written brand or style guideline goes in as page screenshots (Nano Banana Pro, up to 8 references) or as a PDF plus 49 images in a Magnific brand kit (up to 50). The same prompt with and without the kit differs dramatically.
12. **Policy blockers and workarounds:**
    - images of minors are blocked in Flow: age the character up with Kontext;
    - brand names ("Dior") can trigger refusals in Kontext: describe the product instead;
    - Flow frames-to-video with your own face then needed a US account and VPN (July 2025 video); the other Veo 3 video says Gemini and Flow need no VPN for its uses.
