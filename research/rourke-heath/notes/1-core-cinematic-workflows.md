# Notes A: core cinematic process (Rourke / @RourkeHeath)

Source: auto-captions, no timestamps. Transcription fixes used below: "Shop Deck/shot deck" = ShotDeck; "Sea Dance / Seance / Zance / C Dance / SeeDance" = Seedance; "Seed Ar / SeaArt 2.0" = Seedance 2.0 (inference); "Higsfield / Hexfield" = Higgsfield; "GPT-2 / GPT image 2" = GPT Image 2 (OpenAI image model; inference); "Melanote" = Milanote; "whisper flow" = Wispr Flow (dictation app; inference); "lummetry" = Lumetri Color (Premiere Pro); "Dreena" = Dreamina (inference); "SeaDream" = Seedream; "area/Ariel Alexa 35" = ARRI Alexa 35; "Rogue/Roark/Rock" = Rourke. Quotes are verbatim from the captions, with [bracketed] fixes.

---

## 1. Seedance 2.5 Tutorial: Cinematic AI Video From Start To Finish
URL: https://www.youtube.com/watch?v=H0Ahmz2xuvs

**What it teaches:** Rourke's full end-to-end process for a ~1-minute two-character dialogue short (the "Tamagotchi / AI agents" park-bench film): references → location design → script → character/prop sheets → Claude-written Seedance 2.5 prompts → 30-second generations → feedback loop → "mining" → edit, sound, music, grade. Rourke says they left their mistakes in on purpose to show the fixes. Most process-dense of the four.

### Tools / models and what each is used for
- **ShotDeck**: library of movie/commercial frames, each with hex codes for the color grade, filming location, camera body, lenses, film stock and lighting. Used for (a) ideation and choosing a vibe/emotion, (b) a "dummy feed": scroll it as if it were a social feed and pick frames that "cut through the noise", (c) the "similar images" panel under each frame (similar composition or lighting), (d) screenshotting the frame *plus its metadata panel* to give to Claude so it can lock camera/lens/grade.
- **Instagram page of Midjourney-made cinematic environments** (creator not named): treated like a Pinterest board of location ideas.
- **Midjourney**: location design.
  - Upload the reference screenshot as **both** a *style reference* and an *image prompt*.
  - **Attach to prompt** recreates "that exact scene the exact same" (use it when you want the same composition).
  - **Edit** (edit → new image → upload): remove characters and add foreground elements by describing them ("water in the middle and add a bush in the foreground is blurred out on the right side"). Rourke says MJ edit beats Photoshop's generative fill because MJ has richer training data.
  - **Personalization** on: their personal style key, trained by picking left/right images at sign-up; they like "crisp photorealistic portrait style imagery". They turned it on because some outputs looked "plasticky and grainy".
  - Settings: raise **weirdness** and **variety** so the 4 images in a batch differ more.
  - Upscale picks for crisp hi-res.
- **Claude**: writes the Midjourney prompts from images, the Seedance 2.5 prompts from the script, revisions from their dictated feedback, music prompts, and Nano Banana Pro re-grade prompts. Rourke calls it "our central place". Uses a custom Claude skill, **"video prompt builder"** (Customize → Skills): "an entire instruction list that takes your prompts and it formats it in the exact same way that our prompts come out", including "all of the best cinematic verbiage, tone". (The skill's text isn't shown.)
- **Milanote**: mood board for screenshots of color grades and references.
- **Google Docs**: the script.
- **GPT Image 2**: "I always use GPT image 2 to create my character sheets... It is the most photorealistic model for designing character sheets." Also the prop/product sheet.
- **Photoshop**: small cleanups on location frames; removing the "Tamagotchi" text from the product reference.
- **Artcraft**: where Rourke runs Seedance 2.5. Rourke's reasons: "less restrictions than... Higgsfield, Magnific"; its Seedance is "the Chinese version... less restrictions on copyright", so fewer content-restriction bounce-backs.
- **Seedance 2.5**: 30-second generations; prompt limit **10,000 characters** on Artcraft ("the maximum is 10,000 with seed dance"); references used: 2 character sheets, 1 location, 1 prop sheet, plus a voice sample uploaded as a **black MP4 video**.
- **Wispr Flow**: dictates their frame-by-frame feedback while the clip plays muted.
- **Premiere Pro**: edit. **Scene Edit Detection** auto-cuts a 30 s multi-shot clip at each camera change. **Lumetri Color** for saturation, exposure and temperature. Captions.
- **DaVinci Resolve**: mentioned for detailed grading if you want it.
- **Artlist**: sound effects (e.g. "riser") and stock music.
- **AI music model** (its name drops out of the captions; "it leaves us a[n] ___ prompt"): custom tracks from a prompt Claude writes. "This model... is incredibly fast at creating music tracks."
- **Nano Banana Pro**: re-grades their own real-world photos to match a ShotDeck look, to use as location references.

### Workflow (in Rourke's order)
1. **Find reference frames.** Scroll ShotDeck (or social media) as if it were a phone feed. Keep frames whose lighting, composition and color grab you and "spark curiosity" (e.g. an unreadable emotion on a face, a strange environment). Screenshot the frame and its metadata panel (camera, lens, film stock, lighting, hex codes). Build a Milanote board of these, because "it's going to... be really helpful later on when it comes to writing the sea dance 2.5 video prompts."
2. **Recreate the reference as your own location in Midjourney.** In: screenshot (as style ref + image prompt) and a Claude-written MJ prompt. Claude is given the image, plus the ShotDeck metadata screenshot if you have one. The resulting prompt carried "ARRI Alexa 35" and "Signature Prime wide lens" straight from the metadata. Out: 4 variants.
   - Near-copy route: "attach to prompt", then MJ Edit to remove people and add a foreground element, then Photoshop touch-ups.
   - Own-version route: style ref + image prompt only, with personalization on and weirdness/variety raised.
   - If a result drifts too far from the reference, send it back to Claude (prompt below), paste the revised prompt, rerun. "Getting the right color grade, getting the right location reference probably takes the longest... out of anything that you're going to do in the AI project."
3. **Write the script** in Google Docs, "as though I'm directing on set". Start from a message ("what is the message that I'm trying to deliver") and find an analogy or metaphor the audience can relate to (here: if someone else plays your Tamagotchi for you, it stops being fun, and that stands for AI agents in creative work). Ideas come from ShotDeck, music, movies and Instagram Reels. For every beat, specify camera position/angle, character positions, duration in seconds, audio/ambience, actions, the surface objects land on, acting micro-expressions, voice tone, and the character's accent and origin.
4. **Make the character sheets** in GPT Image 2: a reference photo of the face plus an existing character sheet as the layout template. Variations are made by editing an existing sheet ("add a summ[er]y graphic t-shirt onto this character"); wardrobe gets its own pass (Rourke's outfit with Crocs that say "AI agents").
5. **Make the prop sheet** in GPT Image 2: upload the character sheet plus a product reference photo and ask "create a product sheet for this product". The Tamagotchi name tripped Seedance's copyright filter (see failures).
6. **Record the voice reference**: read a pangram, export it from the editor as a black video (MP4) and use it as a video reference.
7. **Generate the Seedance prompt with Claude.** Upload the character sheets, location, a cinematic reference shot and the ShotDeck camera reference. Paste the whole script with: "Now create a seedance 2.5 prompt with this." + "You have 10,000 characters to get as descriptive as you can with the acting performances and nuances." Out: a 9,963-character prompt.
8. **Generate in Artcraft (Seedance 2.5, 30 s):** paste the prompt and attach all the ingredients (character sheets, location, prop sheet, voice video). The first run failed: a minute of script in 30 s (see failures). Rourke asked Claude to "maybe separate these out into two 30-second long prompts if it's going to be a minute long". Out: two prompts of about 10,000 characters each ("part two, 28 seconds to one minute"). Later they found they needed a third generation as well.
9. **Review and iterate.** Watch each 30 s take muted while dictating timestamped notes in Wispr Flow, paste them into the same Claude conversation, get a revised prompt, paste it into Artcraft, regenerate, "until I get something that I'm happy with". Often the only thing they change between versions is the acting performance.
10. **Mine** the best moments from every take ("I like to call this mining"). Premiere's Scene Edit Detection splits each 30 s clip at its internal cuts. They stitch the best parts across generations, including a single shot taken from an entirely different generation because its lighting, composition and eye detail were the best.
11. **Edit** in Premiere: shorten the opening, pull the first line of dialogue to the very start over the opening clip, cut dead space, add SFX on camera moves, change music tracks at impact points, apply Lumetri to every clip, add captions.
12. **Music:** stock from Artlist, or a custom track whose prompt Claude writes from the timecoded Seedance prompts, so musical hits land on story beats.

### Prompt patterns and verbatim examples
**Claude → Midjourney prompt from a reference image:**
> "I love this cinematic style. I love the lighting. I love the composition. I love a lot about this image. Can you write me a midJourney prompt that will help me recreate this image in the same style, lens, everything?"

Follow-ups: "let's try to keep it as consistent to the original as possible." When a result drifts: "right now, our image is too far away. I'm going to show you an example, and I'd like you to edit it so it's much closer to the original image that I provided you."

**Midjourney edit (natural-language inpaint):** "water in the middle and add a bush in the foreground is blurred out on the right side"

**Script-as-direction, verbatim beats (first ~6 s of the film):**
> "it starts with a wide shot of me and my friend sitting on a bench, and we can see it from an aerial down looking at me sitting on the bench from the same angle as the reference image."
> "the camera holds on this scene for 2 seconds, and we can hear the park ambience and subtle bird sounds."
> "it cuts to a shot of me watching my phone and I'm reacting to Instagram reel about AI agents and how they can do my whole job for me and there's no need to do any more work ever again."
> "I get visibly upset and frustrated. I throw my phone at the floor and I make a frustrated noise as I throw it at the grass."
> "You hear the thud of my orange iPhone 17 Pro Max hitting the floor."
> "[I say] in a frustrated tone... frustrated face. What's the effing point"
> "my friend is Australian who sits next to me while he's playing with a Tamagotchi. He looks quickly as though I'm overreacting and he's kind of chuckling and holding back a smile and he says of what?"
> Later beats: "cuts back to me. I roll my eyes. I fall backwards onto the grass. It cuts to a close-up shot of my face looking down at me."

Each beat names: camera position/angle → characters' positions → duration → audio → action → acting nuance → line with delivery tone.

**Claude → Seedance 2.5 prompt:**
> "Now create a seedance 2.5 prompt with this." [script pasted] "You have 10,000 characters to get as descriptive as you can with the acting performances and nuances."
> Split fix: "maybe separate these out into two 30-second long prompts if it's going to be a minute long."

**Global look block, locked at the start of every prompt:** upload the ShotDeck reference to Claude and say:
> "I want you to use the same camera lens, same camera body for each of these video prompts to get the same look as the reference image that I've uploaded."

Claude then opens each prompt with a header like "35 mm using the ARRI cam", i.e. the same lens and body "presets" in every shot. The prompts are timecoded ("0 to 2 seconds, 2 to 5 seconds").

**Voice reference tag inside the prompt:** "use @video1 as reference of man A" (man A = Rourke). Claude was given the audio sample's role so it writes the tag into the prompt.

**Voice pangram Rourke recorded:** "That quick beige fox jumped in the air over each thin dog. Look out, I shout, for he's foiled you again, creating chaos." Rourke's reason: it "pronounces every single word in the English alphabet", i.e. covers every phonetic sound. Advice: search for a sentence that uses every phonetic sound.

**Dictated revision feedback (timestamped), pasted into Claude:**
> "between 2 seconds, when 2 seconds start, I want to bite my lip earlier on in the scene and I want to raise my left eyebrow slightly earlier. I also then want it to cut to a wide angle shot of me here, not a close-up shot at 5 seconds where I throw my phone on the floor. I want it to be a wide shot. Then at 7 seconds, I want the character to look at me and be chuckling. As soon as we cut to this character... I want him to be chuckling straight away. And then he kind of says immediately, for what?... There's not like this awkward silence and pause in there... I want to fold my legs because... my legs are just... very stationary and static. I want there to be more acting nuances in there."

**Character sheet edit (GPT Image 2):** "use this character sheet here as a reference... add a summ[er]y graphic t-shirt onto this character". Prop sheet: "create a product sheet for this product" (inputs: character sheet + product photo). The full character-sheet prompts are shown on screen but not read out.

**Claude → Nano Banana Pro re-grade of a real photo:**
> "I want to change my original reference image to match the cinematic color grading of this reference that I found in shot deck. Can you give me a prompt that will adjust it with nano banana pro?"

Gist of the prompt Claude returned (paraphrased in the video): keep the composition, framing, geometry and architecture the same, and only adjust it to a 35 mm grain and the reference's cinematic style. Rourke reused the same prompt across several photos so all the location references share one grade.

**Claude → music prompt:** "I'd like a song for... a video that I'm making. And it's on like how AI agents I don't like them... it's like a cinematic piece. So, I want there to be like pianos. cuz I want it to be quite slow. The general like tempo and script of the video is this." Then paste the timecoded Seedance prompts so Claude knows the pacing. The output began: "slow piano 62 beats per minute C minor".

### Rules of thumb
- **Continuity comes from the camera:** Netflix-style continuity happens because every shot uses the same gear. If you don't tell the model the same camera, lens, aperture and depth of field, shots feel different. Lock these into a global-look header on every prompt.
- **Lock everything before generating:** voice, location, props, character refs, cinematic style. "That way we know that everything is going to look the same."
- **30 s generations beat chains of 6 s clips** for continuity: in one 30 s generation, "the characters stay in the same spot. The acting performance between the cut is the exact same." With separate ~6 s clips, "the positioning of your characters moves ever so slightly between the clips because it doesn't have that context of that previous generation."
- **Acting is the key skill:** describe micro-expressions (eyebrows, forehead lines, head tilt, eyes, lip quiver, dropped shoulders), and give the delivery tone of every line. "English writing is actually so so important."
- **Direct the audio physically:** say what surfaces things hit ("throw it at the grass"), or the model defaults to wrong sounds such as concrete. Specify ambience ("park ambience and subtle bird sounds").
- **Give every character an accent and origin** ("my friend is Australian", "from Austin, Texas"), and repeat it in every scene's prompt, for voice consistency.
- **Dialogue density:** "If you see your character speed of the audio picking up too quickly, it's because it's trying to get too much dialogue in in a very short space". In this project about a minute of dialogue didn't fit one 30 s generation, and the second half needed "a 30-second prompt plus an extra 10 seconds".
- **Hook:** for social, get into the action early, with something to see and hear at once.
- **Edit:** cut dead space and long reaction pauses, and keep only "the key part of the video that helps move the story forward".
- **Sound:** add an SFX where the generation has a camera move (a zoom-in got a riser). Use several music cues; they used 3 songs in the first ~15 s (plus a riser and a piano hit), fading one out before an impact moment and starting a new one.
- **Grade:** small Lumetri bumps to saturation and exposure "just to make it pop" on phones. Apply the identical grade to every clip.
- **Captions** for sound-off viewers.

### Failure modes and fixes
| Failure | Fix |
|---|---|
| A minute of script in one 30 s prompt: dialogue garbled and dropped, "the whole script's gone haywire" | Split into two 30 s prompts of about 10k characters each, then added a third generation |
| Speech audibly sped up | Too much dialogue for the duration; give it more seconds or another generation |
| Long, awkward pause before the friend reacts | Cut it in the edit (mining); in the revision prompt ask for him to be "chuckling straight away" and respond "immediately" |
| He falls backwards but is "already off the bench" (continuity break) | Re-prompted for the character to "fall forwards off the bench" and used that part of the new take |
| Characters swapped sides of the bench between generations | Explicitly state left/right positions, "or you just got to get a little lucky" |
| His face not visible while delivering key lines | Described the desired framing and nuances to Claude and regenerated |
| Tamagotchi name and logo blocked by copyright filter | Removed the text in Photoshop. The model kept re-adding "Tamagotchi" text, so Rourke told it not to mention the word; it relabeled the prop "pixel pal" and it got through. They also use Artcraft's Chinese Seedance for looser restrictions |
| MJ location "plasticky and grainy" / too far from the reference | Turned on personalization; sent the result back to Claude for a closer prompt |
| MJ near-copy has people or needs depth | MJ Edit: remove characters, add a blurred foreground bush |

### Generations, selection, cost, time
- Each 30 s Seedance take is reviewed, mined for usable moments, then revised. The final film mixes moments from several takes plus a single shot from a separate generation. "It takes us a lot of generations to get the exact thing that we're looking for." For the Harry Potter parody they show many generations that differ only in small nuances (wind or no wind, fog across the feet or not).
- "Sea dance is expensive. We don't just want to let clips go to waste", hence mining.
- Location design is the slowest step.
- Rourke claims the skills let you charge "between $5 to $50,000" (sic, probably $5k–$50k; inference) for AI projects.
- The same process was used for the Harry Potter parody (houses = Claude, Gemini, Grok, etc.). Ingredients there: character refs, object refs (MJ or GPT Image 2), extra characters, MJ-designed locations, still-frame references, and the same pangram voice sample.

---

## 2. I Made a Cinematic Film With 50 AI Image References (Seedance 2.5)
URL: https://www.youtube.com/watch?v=MY6f9xnYOwU

**What it teaches:** What's new in Seedance 2.5 (30 s, 50 refs, video/audio refs) and their idea → script → character/location sheets → Claude prompt → 30 s generation → "run 3 and mine" workflow, shown on a sun-cream ad ("Protects your skin. Not your dignity."). Sponsored by Higgsfield.

### Tools / models, settings, prices
- **Seedance 2.5** (on Higgsfield):
  - New in 2.5: 30-second generations ("You can one-shot prompts"); up to **50 image references** in the prompt bar, plus video references and audio references (for a consistent voice); you can upload "50 locations, 50 images of certain products".
  - Cost: "To generate a 30-second long video can cost you anywhere between $40 to $60 right now, which is criminal." They "spent thousands of dollars over the last week making three different projects for three different clients."
  - Higgsfield sponsor offer: unlimited Seedance 2.5 for 33 days; an "unlimited mode" toggle exists on that plan.
  - Settings Rourke shows: duration adjustable up to 30 s; aspect ratio, "I like to do 16 by 9"; quality "maximum is 720p".
  - Character limit: on platforms like Dreamina "you only get 5,000 characters", while Higgsfield allows "a lot more". Rourke argues long prompts are needed for 30 s generations "to be as detailed as you can... all the nuances, all the imperfections".
  - References are uploaded and then **tagged** to the names in the prompt's cast list (characters and the location).
- **GPT Image 2** for character sheets: "creates some of the most realistic characters with very good skin texture and detail. Nanobanana Pro gives you that plasticky skin texture look, so we don't want to do that." The sheets were made inside Higgsfield ("They've got all of the top image models").
- **Nano Banana Pro, Seedream, GPT Image 2**: run side by side for the location image to see which is best.
- **Pinterest, Cosmos**: references for characters and for cinematic color-graded frames.
- **Claude** plus their custom **Seedance skill**: "creates a prompt with perfect structure. It time codes everything... uses really nice camera presets... same camera lens, same camera body, same everything, same focal length."
- **Photoshop**: remove the AI-looking sign text from the location image.
- **Blender**: 3D camera-motion previs uploaded as a video reference, together with a location image and a character sheet "transfer[red] onto that mannequin". Rourke says Seedance (they say "2.0" here) "can actually adhere to that really, really well".
- **Premiere Pro**: subtitles, trims, optional Lumetri and film grain; their own music track.

### Workflow
1. **Ideation in a Google Doc:** write the core message ("we're promoting a sun cream brand"), then list what could be funny about it (rubbing sun cream on your mate's back makes some guys uncomfortable; add a character who's very up for doing it, and decide what they look like). Then a team discussion.
2. **Block the idea into acting performance**, the step "where most people will mess up". Write it like a director: the opening camera shot (medium / close-up / wide / establishing), actions, ambience, cuts, focus and depth of field, dialogue with how it's said and timing, background life. Visualize being in the location: "What would you hear? What would you see?" A 30 s script is "about a page and a half of writing".
3. **Character sheets** (GPT Image 2): one reference photo plus their character-sheet prompt, shown on screen but not read out. Layout: "front, side, back, front close-up, top down view, height of the character and then... all of the details... the tattoos, the skin textures, the eye colors, the color palette". Iterate looks: first version didn't feel right → added a hat → "surfy beach blondie hair" → happy. For the lady at the bar: an AI-generated image of her first, then a sheet from it, with clothing designed "all in our text prompt". Rourke's own sheet includes height, hat details and the shark print on their shorts. Find character looks on Pinterest but restyle them; don't copy, because you don't own the copyright.
4. **Location reference**, "one of the most important parts... because it locks in the color grade throughout the rest of your project". Avoid "overcast, boring, plain" grades. Find a beautifully graded frame (Pinterest, Cosmos), upload it to Higgsfield image gen with a descriptive prompt (below), run Nano Banana Pro, Seedream and GPT Image 2 in parallel, and refine the prompt for more life. Fix stray AI text in Photoshop, not with regeneration.
5. **Claude prompt:** paste the instruction plus the full script, and upload the character sheets, product sheet and location so Claude can use descriptive terms for them. The Seedance skill outputs a structured, timecoded 30 s prompt.
6. **Generate in Seedance 2.5:** paste the prompt, upload the sheets, tag each one to its cast name and to the location, set 30 s, 16:9, 720p.
7. **Test, refine, multiply:** "do one generation, test to see how it how it looks, how is the acting performance looking?... if it's not there, then we go back, we refine the prompt with Claude... Then you go back, you paste that prompt in and then you redo it again... Is it good? Yes, I'm happy. Okay, now we're going to use this three times. We're going to take the best parts of each of the prompts and we're going to put that together".
8. **Edit:** cut awkward silences ("an extra awkward second of silence"), add subtitles and their own music track for comedy. Optional subtle Lumetri grade and film grain "so it doesn't feel like something that's super polished that's come straight out of an AI video model". Rourke notes "The color grading is great out of the model".
- The viral opening demo ("50 references") was *not* one 30 s generation. It was built scene by scene: design the location, characters and objects for each scene, generate each short sequence, stitch in the edit.

### Prompt patterns and verbatim examples
**Script beats (verbatim):**
> "It starts with my friend taking a sip of beer, me applying sunscreen onto my arms."
> "We can hear the beach ambience, some seagulls, some general conversation ambience, the beach bar behind us."
> "It cuts to a side shot of me with my friend blurred in the background." (focus on him, shallow depth of field)
> "I'm looking down and I ask my friend, 'Do you mind doing my back for me?' I turn my body slightly and I point towards my back over my shoulder."
> "he spits out his beer... that's in his mouth and he laughs obnoxiously... for half a second." (timing explicitly bounded)
> "he also has an Australian accent. He says, 'Fuck off, I'm not doing that.'"
> "And then it cuts to a medium shot where we can see both of us looking at each other and there are people moving in the beach bar behind us."
> "I look disappointed with my friend and I plead... 'Come on. It'll only take'" then "I get interrupted from a voice in the distance and we hear a lady shout from behind us".

**Instruction to Claude:**
> "I have an idea for a video, uh, using Seedance 2.5. So, make the video 30 seconds. I want to give you, I've got like the idea mapped out here. I'm going to give you the script. I want you to then write it and put it all into a prompt that is 30 seconds long"
Also give Claude "all of the context of what the environments look like, the character sheets, the product sheets".

**Structure of the Seedance prompt their skill produces** (as shown):
1. **Global look**: camera body, lens, depth of field, "halation of the lighting", "fine organic grain". Identical at the start of every prompt ("custom baked into every single prompt").
2. **Cast**: one line per character with a short ID description, e.g. "Rogue, mid-30s, shoulder-length hair". This is where the uploaded references get tagged.
3. **Timecoded shots**: each with shot size (close-up / medium), camera position ("Behind them? Is it a reveal?"), action, dialogue, and acting nuance with timing, e.g. "obnoxious half laugh for a second, then flat and certain."

**Location prompt (Higgsfield image gen + reference frame):**
> "I like to design a nice sandy beach in the same environment with the same color grade, but I'd like there to be a wooden beach hut with a straw roof and a little sign that says love shack and a surfboard leaning up against a palm tree and there's got to be nice like deck chairs where people can sit on, but let's have no people in the scene"

Refinement added: "Add in... some alcohol and a shelf of alcohol in the... love shack. We also would like a little bit more life and soul, so maybe add some like fairy lights, some party lights, a lot more seating. We need more deck chairs, maybe like more like a couple of tables and chairs for people to sit at. We want more of like a community vibe"

### Rules of thumb
- Strong foundations (idea + acting blocking) before any generation, or "your project will crumble".
- **Bound every action's duration** ("for half a second") to control pacing; otherwise a laugh may run 2 s.
- **Add moving background elements** (people moving in the bar). "We need to add in these details, otherwise Seedance won't do it"; without them the scene feels like "a ghost town".
- Use descriptive verbs for acting ("plead", "obnoxiously").
- Location = color-grade anchor for the whole project; pick a graded reference, not a flat one.
- Generate location plates with **no people** in them.
- Don't fix details by regenerating in Nano Banana: "each time you regenerate the image it's just going to reduce that quality". Fix them in Photoshop.
- Same camera, lens, body and focal length in every prompt so cuts feel like one camera.
- More prompt characters = more room for nuance; prefer platforms with higher limits for 30 s generations.
- Aspect ratio 16:9 (their preference here).

### Failure modes and fixes
- Character didn't "feel right" → iterate the sheet (hat, then hair) until it does.
- Location "lifeless", "a little AI" → refine the prompt for more props and life; Photoshop the AI-looking sign.
- Nano Banana Pro skin looks plasticky → use GPT Image 2 for characters.
- First 30 s take "not bad to begin with" but imperfect → talk to Claude ("I want to change this") and "keep massaging it", then run 3 and mine.
- Awkward extra seconds of silence in generations → trim manually.

### Generations, selection, cost
- Pattern: 1 test generation → Claude revisions until the acting works → **3 final generations of the same prompt** → mine and stitch the best parts. "If you're really really talented, you might get super lucky on your first go, but that's a bit of gambling."
- $40–60 per 30 s generation at the time; thousands of dollars spent in a week on 3 client projects.
- Rourke mentions they're building an automation for "the entire process of creating cinematic ads" (no details).

---

## 3. How To Make Cinematic AI Films With Kling 3.0 (Full Tutorial)
URL: https://www.youtube.com/watch?v=KrEO2Hzv-PY

**What it teaches:** A start-frame-driven workflow in Artlist Studio (Nano Banana Pro images, Kling 3.0 video), shown on the "Artemis rocket / out of credits" short. Covers attention-grabbing opening frames, multi-shot prompting, character tagging, frame re-use for consistency, prompt iteration for acting, voice consistency, and edit tricks (masks, J-cuts, audio swaps, reverse, eye-trace). Sponsored by Artlist.

### Tools / models, settings
- **Artlist Studio** (all-in-one): image gen, video gen, SFX, music.
  - **Camera presets** for image gen: iPhone, RED V-Raptor, ARRI Alexa, plus lenses. Rourke used **ARRI Alexa + ARRI Signature Prime for every image**, so "everything feels like it's been shot from the same camera".
  - **Add character**: create named characters and tag them in prompts with `@Name`. Has a library of prebuilt characters.
  - **Add location**: generate several images of a location ahead of time (e.g. Nano Banana Pro), upload them, create a location, tag it in prompts. Prebuilt locations come with cinematic coloring.
  - Pre-prompt pickers: angle (low, eye level, high), shot type (macro, extreme close-up, close-up, full, wide), lighting. "I typically leave the lighting on auto because I'm not a huge fan of the presets".
  - "I always do four images because I like to get the biggest range."
  - Reference upload modes: "match it exactly" (use as a specific asset) vs "capture the overall look and feel" (style/inspiration).
  - **Directing** section: upload start and end frames for video.
  - Music via **Google Lyria**; SFX library (the rocket powering-up sound).
- **Nano Banana Pro** at **2K**: all images in the project. Why 2K: "sometimes the video models do not even like allow you to upload 4K resolution images", and 2K "is pretty much the industry standard" for video-model uploads. The only reason to go higher would be Kling's new 4K video output.
- **Kling 3.0**: all video. Why not Seedance 2.0: "I don't think that SeaArt 2.0 is the absolute be-all and end-all when it comes to natural conversations between characters and talking dialogue... Kling 3.0 with multi-shot prompting is by far the best."
  - **First and last frame**: upload start and end frames; "the AI is going to connect the dots".
  - **Multi-shot prompting**: upload one start frame, then direct the cuts in text ("now cut to a close-up of the scientist's face"); Kling generates the new angles consistently, so you don't have to make every first frame yourself.
  - Kling assigns a voice from a character's look and keeps it consistent across generations (see voice).
- **Claude**: brainstormed and wrote 25 Nano Banana Pro insert-shot prompts; helps write music prompts. **Not** used for Kling video prompts (see rules).
- **Premiere Pro**: masks (pen tool), export frame, J-cuts, audio swaps between takes, reverse, camera shake in post.

### Workflow
1. **Design the opening frame for attention**, Mr Beast-thumbnail style: immediately in the action, sparks curiosity, strong framing. In: a reference image of Rourke (hat, white T-shirt). Prompt: Rourke crouched down from a low-angle camera with a rope from their ankle to a rocket, Rourke on the right of frame and the rocket on the left. Result on short-form: 9.1K likes.
2. **Create the characters** in Artlist (Rourke, the space scientist, the man in the corner with glasses), and optionally locations.
3. **Generate start frames** in Nano Banana Pro at 2K, with the ARRI Alexa / Signature Prime preset, 4 images per prompt, tagged characters, and an uploaded reference image ("match exactly" for a specific environment).
4. **Animate with Kling 3.0**: multi-shot from one start frame (cuts directed in text), or first + last frame for specific transitions.
5. **Harvest new angles**: export a frame from a Kling clip (Premiere export frame), upload it back to Artlist as a reference image, and generate new start frames from around the scene. "I use Kling to cut to the different camera angle with consistency and then I take screenshots of those camera angles to help me get even more consistent other iterations".
6. **Iterate prompts per shot** for acting (see the button sequence below), regenerating until the performance and eyeline are right.
7. **Inserts:** Claude writes 25 "turning on" object prompts → spam-generate in Nano Banana Pro with one shared lighting reference image → keep only the frames with consistent lighting → Kling: "upload this as a start frame... now have [it] turn on".
8. **Edit** in Premiere: masks, audio swaps, J-cuts, eye-trace-aware cutting, reversing clips, using Kling's native audio for SFX, adding Artlist SFX.
9. **Music last**: generate tracks with Lyria from Claude-assisted prompts, and fit rises and booms to story beats.

### Prompt patterns and verbatim examples
**Character tagging (Artlist):**
> "@Roark is outside the bunker holding onto a rope while attached to the rocket. The rope is around his ankle."
> "[@Scientist] is stood inside a bunker looking out the window looking at @Roark, there is a second scientist who is sat in the corner of the bunker." (then tag that character)

**Kling multi-shot (one start frame, cuts directed in text):**
> "the man shuffles and looks over into the corner of the room" → "camera cuts to a medium shot of the scientist's face who says push the button" → "cut to the man who is sat in the corner of the room with glasses on and cut to a medium shot of him saying 'But, sir, he's never going to pull off this stunt.'"
Key: the man with glasses must already be visible in the start frame's background so Kling can cut to him consistently. Template: `[action from start frame]. Camera cuts to [shot size] of [character] who says "[line]". Cut to [character] [location in scene], [shot size], saying "[line]".`

**Acting iteration on the "Here goes nothing" button shot (prompt versions, verbatim):**
- v1 (start + end frame): "The man looks nervous and he raises his hand as the camera pans down to the control panel and clicks the red button and the button lights up red. He is trembling slightly from his nerves." → bland acting, no dialogue, odd camera motion. The end frame already had the button lit, but it needed to go from off to on.
- v2: "The man looks nervous and he gulps, and you see his Adam's apple move as he swallows. He says, 'Here goes nothing.' and he raises his hand and the camera pans down to the control panel where he clicks the red button and the button lights up red. He is trembling slightly from the nerves." → better, breathing and dialogue, still not right.
- v3: "The man shouts back, 'Okay!' and his head shakes in anger and frustration. He pauses, closes his eyes in disbelief and he swallows, which makes a loud noise. He sighs and says, 'Here goes nothing.' and raises his hand to the camera. The camera pans down to the control panel, [etc.]" → good impact hook, but he looks straight ahead when the eyeline should go toward the professor.
- v4: "The man looks to the left and shouts, 'Okay!' in an anxious tone and his head shakes in frustration. He pauses, closes his eyes in disbelief and swallows, gulps, which makes a loud gulping noise. He sighs and says, 'Here goes nothing.'" → takes 1 and 2 still didn't look left, take 3 was "Perfect" (but see the audio fix below).
- Method: each version keeps the previous prompt and adds more sensory/acting detail (a gulp, the Adam's apple, a loud swallow, closed eyes, a sigh) plus the eyeline direction.

**Insert-shot brainstorming with Claude:**
> "Can you make me all of these different shots where objects would turn on inside of a rocket ship? Write out prompts for Nano Banana Pro style." → 25 prompts (extractor fans, lights, levers and switches, "close-up of rugged... oscilloscope", display units).

**Image prompt with reflection detail (Nano Banana Pro, 2K, ARRI preset, refs = man's face + the "50,000 credits" graphic):**
> "The man with glasses is looking down at the control panel. In the reflection of his glasses, we can see the $50,000 credit reflected in a close-up on one of his glasses." Many generations: "a lot of it is kind of like slot machining."

**Handheld camera language Rourke reuses:**
> "camera shaky documentary handheld style motion where the camera walks in and gets a close-up of the man's face"
Video prompt: "shaky documentary handheld camera close-up to the man's face. He mutters under his breath, '50,000 credits.' He pauses and scoffs in disbelief. He mutters in excitement, 'Now we can make... more AI videos.'" → several takes (the ending sounded "too surprised"). The final direction became: "the man says, 'I don't believe it.' in disbelief. Then he runs his hands through his hair and he sits down in his seat. [He says] 'That's enough to keep this rocket ship alive.'... in excitement" ("I just tried to throw in all of these like emotive descriptive words").
- Also prompted an actor "to spit as he's talking", as heated professional actors do. Great acting in some takes, but the voice wasn't the best.

**Music prompting:** opera/"operatic", a set BPM for tempo, the emotion of the scene, and what's happening in the scene (given to Claude for context). For tension: horror orchestral with pianos and strings. Rourke asked for a specific rise leading to a "boom moment".

### Rules of thumb
- **Do not use an LLM to write Kling prompts:** "do not ever try to prompt with Kling with AI. If you try to use a large language model to help you write your prompts for Kling, it will mess up nearly 90% of your generations... It works best when you are concise, you use real language and you are straight to the point. Do not give it all of the AI fluff." Tell-tale signs of an LLM-written prompt: "slow motion kind of like action happening in the scene or... unnecessary morphing". Write it yourself and iterate. (Contrast with Seedance, where they use Claude for 10k-character prompts.)
- **One camera preset for every image** (ARRI Alexa + Signature Prime) for continuity.
- **Opening frame = thumbnail logic**: in the action, curiosity, subject placement chosen deliberately.
- **Eyelines** must point at the other character across cuts; keep the same background artifacts and props across shots in the same room.
- **Start-frame content matters for multi-shot**: anything you want Kling to cut to should be visible in the start frame.
- **Images at 2K** for video-model upload compatibility.
- **Lighting consistency for inserts**: use one shared reference image and discard outliers.
- **Pacing:** in a 2 s shot, cut at 1 s to a tighter shot of the same subject ("1 second out, 1 second in"); the cut-in refocuses attention.
- **Eye-trace:** keep the focal point near the center and in the same screen region from shot to shot, so "the viewer isn't having to work hard". Kling is "very very good at keeping that subject in the right spot."
- **Voices:** Kling reads the character's look and assigns a matching voice that stays consistent across separate generations. To hide small drifts, cut to a different speaker between lines from the same character ("your brain forgets").
- **Music comes last:** nail the acting emotion first, then complement it. Structure: rise → boom → cut/fade → silence → new track.
- Camera shake can be prompted or added in post.
- Bounce ideas off a friend: "what would make this acting performance more believable?"

### Failure modes and fixes
| Failure | Fix |
|---|---|
| Static shot through a bunker window: he's talking outside, but nothing moves | Regenerated the shot prompting him to move, overlaid it on the original, and masked only the window (Premiere pen mask). "Two layers on top of each other... just add in a mask" |
| End frame showed the button already lit (no off→on change) | Changed the approach (v2+ prompts describe the button lighting up); used the take where "the light did come on" |
| Bland acting, no dialogue | Kept adding specific physical and emotional beats and the spoken lines to the prompt |
| Character not looking toward the other character | Added "The man looks to the left" and rerolled; 3rd take worked |
| Key line ("Here goes nothing") delivered too quietly in the chosen take | Took that line's audio from another take and placed it after the camera pans off his face so lip-sync isn't visible |
| Opening of the chosen take has him not looking at camera | A J-cut: his shout is heard before the cut, hiding the mis-look and pulling the viewer in |
| Inserts with mismatched lighting | Uploaded one lighting reference for all of them; dropped the outliers |
| Acting good but voice weak (the "spit" take) | Chose a different take |
| Fire shot showed the engine turning *off* | Reversed the clip so it reads as ignition |
| Slow-motion or morphing in Kling | Caused by LLM-written prompts; write concise prompts by hand |

### Generations, selection
- Images: always 4 per prompt; many generations for hero frames (the glasses reflection took "quite a lot").
- Video: several rerolls per shot (at least 4 prompt versions, and 3 takes of the last one, for the button shot). "You're not going to get that perfect generation 100% of the time... take the best parts of different shots, combine those together."
- Rourke keeps "lucky fluke" accidents: two separate generations whose motion and eyeline happened to line up, found while editing.
- Credits: iterating by hand is "credit... heavy", but they say it's the only way to get the output you want.
- Final shot: slow-motion shot via first and last frame; ends on an emotional close-up, cut to black, music fading out.

---

## 4. How to Break Into AI Filmmaking (ft. Google's Henry Daubrez)
URL: https://www.youtube.com/watch?v=gC2_mK78I3I

**What it teaches:** Mostly an interview and bio of Henry Daubrez (ex-Dogstudio, now Google Labs resident filmmaker on Flow) and their mindset. The YouTube cut ends before the "Electric Pink" breakdown (the rest is on Gen HQ). Process content is thin; what's there:

- **Kitsune** (story about a fox): made with **Veo 2** ("V2"; inference) after early access in December, in a ~4-week sprint over Christmas. It started as a test that "was really promising". Earlier tools like Runway text-to-video made "everything... slow motion". Henry credits its success to telling a story: "there's a start and an end and there's... characters [with] arcs", not just a trailer or a music video.
- **Electric Pink** (Google I/O film): made with Veo 2; they only got Flow/Veo 3 access about two days before the event. Process: "**image to video... for like everything 100%**". They created each shot individually with **Imagen 3** ("imagine free"; inference), then was "**photoshopping my way out of every consistency issue, every artifact, every bug**" before animating, "sometimes just from first frame sometimes from... two frames" (first and last frame for transitions). Then "tons and tons of editing, sound design", and a voice for the teen character.
- **Voice:** they dug through a voice library ("digging in labs", possibly ElevenLabs; inference) for a voice "emotional enough" that sounded like a teenager. It cost more credits (a multiplier), but "I would generate four times and I would have like huge variations in tones", which they liked because it felt like real speech. They picked takes from those variations.
- **Photoshop daily:** "I'm still going to fast track a lot of it by going back to Photoshop and then doing some manipulation myself and then coming back". Rourke adds that outputs "still require a massive amount of human tweaking".
- **Mindset:** don't copy a director's style (e.g. Wes Anderson); have a point of view and put your own story in the film (Electric Pink is ~90% autobiographical, told through an AI character they created early on). "I don't like the idea... that it looks like AI. If we can fix it, why not", because AI artifacts give haters ammunition.

---

## Cross-video patterns

1. **Lock the "ingredients" before any video generation:** character sheets, location plate, prop/product sheets, camera/look, voice. Consistency is designed up front, not hoped for (videos 1, 2, 3; Henry fixes consistency in stills before animating).
2. **One camera for the whole film:** the same body, lens and focal length on every shot via a fixed "global look" header (Seedance prompts, videos 1–2) or a fixed image preset (Artlist ARRI Alexa + Signature Prime, video 3). ARRI Alexa / Signature Prime / 35 mm appear repeatedly. Film grain and halation are named in the global look.
3. **The location image is the color-grade anchor:** start from a strongly graded real reference (ShotDeck, Pinterest, Cosmos), recreate it as your own empty plate (Midjourney, Nano Banana Pro, Seedream, GPT Image 2), refine the prompt, and fix small details in Photoshop rather than by regenerating.
4. **Character sheets from a single reference photo, made with GPT Image 2** (more realistic skin; Nano Banana Pro looks "plasticky"). Layout: front, side, back, front close-up, top-down, height, plus detail callouts (tattoos, skin texture, eye color, palette, wardrobe specifics). Iterate wardrobe and hair by editing the sheet.
5. **Write the script like a director on set:** for every beat, camera position and shot size, character positions, explicit duration, ambience and sound sources (including surfaces), physical actions, micro-expressions, line plus delivery tone, accents and origins, and background life. Acting nuance is "the" skill and appears in all three tutorials.
6. **The LLM's role depends on the model:** Claude (with their custom Seedance "video prompt builder" skill) turns scripts into long, timecoded Seedance prompts (up to 10k characters), writes Midjourney, Nano Banana Pro and music prompts, and brainstorms insert lists. For **Kling 3.0 they say never use an LLM**: hand-write concise, plain prompts (an LLM-written prompt causes slow motion and morphing).
7. **The iteration loop:** generate → watch → write or dictate timestamped notes on acting, framing and eyelines → revise the prompt (via Claude for Seedance, by hand for Kling) → regenerate. Each revision *adds* specific detail to the last prompt. Once a prompt is good, run it about 3 times (Seedance) and keep many takes.
8. **"Mining":** no take is used whole. Cut the best moments from several generations (scene-edit detection helps), stitch them, swap audio between takes, and hide joins with cuts to another speaker, J-cuts, or cutaways when lip-sync isn't visible.
9. **Long multi-shot generations for continuity:** a 30 s Seedance generation or a Kling multi-shot keeps positions, eyelines and voices consistent across internal cuts, better than chained ~6 s clips. Keep dialogue per generation within what fits (sped-up speech means too much dialogue).
10. **Voice consistency:** a Seedance reference audio (pangram read in your voice, uploaded as a black MP4, tagged "@video1 as reference of man A"); a stated accent and origin per character, repeated in every prompt; Kling auto-assigns voices by character look; cut between speakers to mask drift.
11. **Post:** cut dead air and pauses, hook in the first seconds, change music cues at impact points (rise → boom → fade → new track), SFX on camera moves (Artlist), one identical light Lumetri grade (saturation, exposure) plus optional grain on all clips, captions. Music comes last, built around the timing of the acting (custom tracks from Claude-written prompts with BPM, key, instruments, emotion).
12. **Copyright and filter workarounds:** rename blocked props ("pixel pal"), remove text in Photoshop, or use less-restricted Seedance hosts (Artcraft's Chinese version).
13. **Cost and time:** Seedance 2.5 was $40–60 per 30 s generation and thousands of dollars per week of client work, which justifies mining every clip. Location design and acting rerolls take the most time. 2K stills for video-model compatibility; 720p max Seedance output at 16:9 on Higgsfield.
