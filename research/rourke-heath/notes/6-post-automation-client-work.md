# F — Post-production, automation, client pre-production, node systems (4 videos)

Source: auto-generated captions (no timestamps). Quotes are lightly cleaned. I removed fillers ("um", "uh") and corrected speech-to-text names in [brackets] (e.g. "Seance"/"Sea Dance" → [Seedance], "Merote"/"Miller note" → [Milanote], "UYU ID" → [UUID], "Hixfilth" → [Higgsfield]). Anything marked "(inference)" is mine, not the creator's.

---

## 1. How to Add AI to Premiere Pro & After Effects (Higgsfield)
URL: https://www.youtube.com/watch?v=Z5HLzd97EKw

**What it teaches:** How to install Higgsfield's official Adobe plug-in for Premiere Pro and After Effects, and the three uses the team found most valuable over two weeks: seamless AI transitions between real clips (first and last frame), removing people from moving-camera shots, and reframing to other aspect ratios. It also covers matching the AI clips back into real footage (scale and colour).

### Tools / models
- **Higgsfield Adobe plug-in** (extension) for Premiere Pro and After Effects, on macOS and Windows. It needs a Higgsfield account with credits ("cost-based crediting system"). No prices are quoted.
  - Panel features named: **edit video** ("one that we're using a lot right now"), **upscaling**, **reframing**, **draw to video** (also called "draw to edit"), **remove backgrounds**. The After Effects panel has the same options as Premiere ("not much of a difference").
- **Kling 3.0** inside the plug-in for start and end frames: "We like to use Kling 3.0 for first and last frame. It definitely gives you the most seamless transitions of the bunch."
- **Premiere Pro tools** for blending: Export Frame (PNG), "Scale to frame size", **Lumetri Color** (tint, temperature, contrast), crossfade transition, Scale / Scale Height / Scale Width. **DaVinci** is named as an alternative for colour matching.

### Install workflow
1. On the Higgsfield site, open the **plug-in** section, pick Premiere Pro or After Effects, pick macOS or Windows, then download.
2. Double-click the installer in Downloads, go through the steps and enter your system password.
3. In Premiere Pro, go to **Window → Extensions → Higgsfield**. A panel opens on the left. Click **"continue in browser"** and log in. Your profile picture at the top right of the panel shows that you are logged in.
4. After Effects is the same: **Window → Extensions → Higgsfield**.

### Workflow A: seamless AI transition between two real clips (first and last frame)
1. Go to the **last frame** of clip A and use **Export Frame**. Name it, press OK, and it saves as a PNG.
2. Do the same for the **first frame** of clip B (example name "lemon two").
3. Drag both PNGs into the Higgsfield panel as the **start frame and end frame**.
4. Choose **Kling 3.0** and enter a prompt. The prompt was only shown on screen ("you can pause it and take it"); it is not in the transcript.
5. Set the **duration** and **aspect ratio**, then generate.
6. Put the generated clip on the timeline between the two real clips. The framing doesn't match, so right-click it and choose **"Scale to frame size"** so it matches the clips on either side.
7. **QC:** zoom in on the cut points where the AI clip meets the real clips. There is "a slight color shift". Fix it with **Lumetri Color** ("tinker around until you have a seamless shot").
8. Optionally add a **crossfade** between the AI clip and the real clip to blend them. Use it together with the Lumetri fix.

### Workflow B: remove people from a moving-camera shot
- Why it matters: on static shots people are easy to remove with traditional VFX, but on moving-camera shots it "requires a huge amount of camera tracking".
1. In Premiere, set **in and out points** on the clip.
2. Open **draw to edit** in the panel, draw around the areas to remove, and prompt: *"keep the soldier in the middle, but remove the men from the background of the shot"*. Generate.
3. **Fallback:** "if the draw to video feature doesn't work, what I would recommend using is the edit video feature, where you don't draw in any specific things". Prompt: *"remove the person or people in the background"*. "We found both work, but sometimes it's much easier to just use the edit video feature."
4. Lay the result over the original and **scale to fit frame size**. Compare before and after.
5. Fix the small colour differences with Lumetri (tint, temperature, contrast) until it matches.
6. If the output is slightly **stretched**, adjust the scale (example: "2.0 one", i.e. about 201 (inference)) and fine-tune Scale Height and Scale Width until it lines up exactly with the original.

### Workflow C: reframe to another aspect ratio
1. Click **reframe** in the panel and pick the target ratio at the bottom (9:16 was selected; several options exist).
2. Generate. The original stays in the middle and the new area around it is generated ("we've got the reframed on the exterior").

### Rules of thumb / failure modes
- AI clips that you splice into real footage almost always need **scale and colour matching**. Check the cut frames zoomed in.
- If masked editing (draw to edit) fails, a plain-text **edit video** instruction often works better.
- Every operation costs credits. "If you have After Effects knowledge, you can probably get away with a lot of this just in After Effects." The plug-in is mostly for people without deep VFX skills.

---

## 2. How to Create Professional AI Projects for Clients (Step-by-Step)
URL: https://www.youtube.com/watch?v=y0TnC-uZ6k8

**What it teaches:** Rourke's "gold standard" pre-production method for client AI work, run in **Milanote**. It covers casting characters with a table and character sheets, designing locations from references with an LLM, building every angle of a set from one **hero shot**, re-lighting the set for different times of day with a reusable **master lighting prompt**, and placing the character into each shot with a **collaged character sheet** in Nano Banana Pro. The result is a board that a team or client can review, comment on and sign off.

### Tools / models
- **Milanote** (pre-production / organisation board; "for a solo creator or a big team"). Features demonstrated:
  - **Note**: rich text with headings, bold, italics and strikethrough ("cross it out if you've completed it").
  - **Link**: research articles (example: a Vice article on Soviet apartments), video links, and music links.
  - **To-do list**: example steps "character design → location design → location lighting → character integration", ticked off as the team finishes them.
  - **Line** (curvable connectors), **Draw**, and **annotations on images**. Example: draw directional lines on an image and write "god rays".
  - **Board** (nested boards, e.g. "Sequence 1") and **Column**: drag in several images and they stack vertically; you can rename them. Dropping an image *on top of* another replaces it, so drop it on the black bar below.
  - **Comment**: with replies, and collapsible so it attaches to an item. "The client can always go in, leave notes on things".
  - **Sketch**.
  - **Color** swatches used as **status**: green = client sign-off / good to go, red = needs changing. You can colour a whole column.
  - **Document**: write scripts in the board.
  - **Audio**: paste a Spotify link and it plays inside the board, so you can try tracks.
  - **Video**: paste a YouTube link and it plays inside the board. This is the advantage over FigJam ("just don't offer this capability").
  - **Table**: right-click → add column.
  - **Templates**: character profile, mood board, hex colour swatches, project plans, empty board.
  - Rourke will share the board as a template.
- **ChatGPT**: the LLM that turns references and spoken ideas into prompts ("verbally vomit my ideas into the large language model"). It also summarises and writes multi-angle and lighting prompts.
- **Pinterest** and **Cosmos** (cosmos.so (inference)) for reference images. Search terms used: "Russian apartment", "brutalism", "Russian grandma".
- **GenHQ image prompt helper**: a custom Gemini tool from a GenHQ module ("Marco"). You upload a file and an image and it "will use a really nice prompt structure and … extract all of that nice juicy data". This is an alternative to the ChatGPT step.
- **Higgsfield**: "an AI suite … access to all of the best image and video models all under one subscription". "The main reason I use it for image generation is because they have **unlimited Nano Banana Pro generations**", so you can explore without worrying about credits. Wait times vary with the subscription level.
- **Nano Banana Pro**: all image generation and editing (multi-angle, clothing replacement, re-lighting, character integration). "Nano Banana Pro is so so good at adjusting lighting and images."
- **Resolution: 2K.** "2K resolution is just as high as you need to go nowadays. 4K, some of the video models don't handle it very well … slash don't even let you upload 4K imagery." 2K is also faster.
- **Photoshop**: builds the character-sheet collage, using Select Subject to isolate figures.

### Client / project process (in order)
0. **Set up the board.** Home → drag in a **Board** → name it (e.g. "GenHQ Milanote V2"), set an icon or label → double-click to open an infinite canvas. Use the to-do list to track the phases. Use colour swatches for sign-off status and comments for client and team feedback. Keep research links, music candidates, inspiration videos (e.g. a GenHQ member's AI ad with 4.6M views) and scripts in the same board.

1. **Character casting table.** Add a Table titled "characters". Columns: Character 1/2/3, characteristics, **description (= the image prompt)**, **age**, **key features / key emotional features**. Treat it like Hollywood casting: "you need to have a relevant character that matches the tone and the vibe of your scene". Examples of traits written in: "self-possessed … calm, confident, projecting clarity" versus "guarded … quiet, cynical, vulnerable".
2. **Reference to prompt (ChatGPT).** Send ChatGPT this instruction first, then paste in a Pinterest or Cosmos reference image:
   > "I'm going to upload image references into this ChatGPT chat here. And I would like you to extract the data from this image and I would like you to write in a text prompt based on that image so that we can describe this character in detail. The image that you should generate in terms of the prompt should be a shoulder and headshot style image on a white studio background with white soft light shining on the character's face. They are well lit in this environment."
   - Generate the base character, then paste the description into the table. Set the age (example: 71). Then ask ChatGPT to **"summarize all these features in six bullet points"** for the key-features cell.
3. **Character turnaround (one column per character).** Drag the base image in, then prompt Nano Banana Pro manually for each angle "so we can get total control of this character". Prompts read out:
   - "generate a side profile of this lady" (run it a couple of times)
   - "generate an image of this woman from the back perspective of her head"
   - "generate a closeup image of her eyes so we can see details of her face close up"
   - "generate a full body shot of this lady wearing … cream trousers". The full body is needed for consistency of the whole outfit across scenes and for "context of our height".
   - Emotions: "generate an image of this woman looking disheveled, slightly … worried, concerned"
   - Outfit fix after a "too business-savvy" result, based on a "Russian grandma" reference: "generate a full body shot of this woman wearing a floral kneelength skirt and black tights, Russian style outfit". Rourke promoted this result to the **hero shot** at the top of the column.
   - **Clothing replacement across shots:** upload both images and prompt *"replace the collared shirt she is wearing where it is a closeup of her face with the Russian inspired clothing in the full body shot image"*. Then regenerate the side and back profiles from the corrected image.
   - Continuity props: "generate an image of this old lady's hands. She is wearing a wedding ring and engagement ring on her ring finger".
   - Duplicate the column with Cmd+D (Mac) and repeat for characters 2 and 3.
4. **Pick the cast.** Compare the three side by side. Rourke's criteria are emotional read and story potential: "she looks like she's got stories … I would rather sit down for dinner with the lady in the middle." Rourke also rejects "felt a bit spiritual".
5. **Location table.** Columns: Location/Set 1–3, description, key features. Find a reference on Cosmos ("Russian apartment", "brutalism"), then prompt ChatGPT:
   > "extract … all of the data from this image and I want you to write a prompt that's going to regenerate this scene in a Russian Soviet style apartment room. It should be full of key artifacts of the Soviet era and it should resemble a similar lighting structure to … what we have in the original reference photo."
   - Fix when people appear: "all of the prompts should have no people in the images, just the locations."
   - Generate in Nano Banana Pro (on Higgsfield) at 2K. "From the original reference image, these are actually so wildly accurate it's terrifying."
   - Example key-features text from the finished board: "modest rundown Soviet era apartment, feels clearly domestic and lived in, dated mismatched furniture with visible wear including single upholstered chair, patterned wallpaper with slight peeling and aged textures throughout the room. Muted yellow color palette, weak natural daylight … coming through the curtains and subtle clutter."
   - Imperfection is deliberate: "stains on the cushions … the wallpaper is peeling, things just seem dirty, imperfect."
6. **Pick the location** by how many props the character can interact with and how much story the set tells. Rourke rejected one set because "there's not a huge amount to go off here … what could our character even be interacting with". They chose the kitchen with a jar of pickles, open cupboards with stored jars and cans, a dangling bare bulb and a stereo ("tells me more of a story").
7. **Multi-angle coverage from the hero shot.** Upload the chosen location image to ChatGPT:
   > "write me seven different prompts that generate this room from multiple different angles, perspectives. And in there, you should include some close-up shots of different things that you can see in here. I'd love like a top down of the stove where we can see the pots and pans. I'd like close-up shots of the pickles … and the contents of what's on the table. I'd like close-ups of the cupboards on the left. I'd also like to get images of this room from different angles, maybe from the perspective of the light bulb hanging from the ceiling. I would also like a shot in there where it's almost like we're looking through the window outside into this room … Let's generate a close-up shot of the white china pot that is on the stove. And then let's generate an image from … the bottom right corner of the room, a low angle looking up towards the room … underneath the radio."
   - **Hero-shot rule:** "every image that we generate of this scene is going to use this image in the prompt bar. That way we can lock in the lighting and the location consistently across every shot." Paste the seven prompts one at a time into Nano Banana Pro with the hero image attached, then drop the results into the location's column. Keep iterating with "your ChatGPT assistant for prompting" for any extra shots you need. Repeat for the other candidate locations.
8. **Lighting / time-of-day table.** Columns: Lighting 1–3, **time of day**, **prompt** ("so that we can replicate the prompt"). The finished board had 7 a.m. sunrise, midday, 9 p.m. after sundown, and 6 a.m. overcast pre-dawn ("I absolutely fell in love with this 6 a.m. vibe"). Reason: "if … I was going to tell a long story with this character … inside of this location, I need to know that it looks good in all different times of the day."
   1. Upload the hero shot to Nano Banana Pro: *"change the lighting in this scene to be early sunrise at 6 a.m. lighting"*. "We can do it like six times and just take a look, see which one is the best."
   2. **Master lighting prompt:** upload the chosen re-lit image to ChatGPT:
      > "extract the data from this image and extract all of the information that I would need to create a consistent prompt that I could give to lots of different images which would then adjust the lighting in that image to match the exact lighting that we have in this scene. Include the time of day, the lighting style, the shadows. Be very descriptive of the lighting. And the prompt should start with 'adjust the lighting in this image to'."
      - It returns a "**reusable master lighting prompt**" that analyses shadow behaviour. Example opening: "adjust the lighting in this image to match a late afternoon, early evening interior". Note that **ChatGPT read a 6 a.m. image as late afternoon or early evening**, so check what the extracted prompt actually says.
   3. Apply the **same prompt unchanged** to every angle shot ("keep the same prompt and we can just swap out everything else"). Each time of day gets a new column next to the original column.
   4. Repeat for 11 p.m. (lights off). Pick between candidates: the one with the "too perfect" moon "looks AI generated". Reject any shot "missing the drop down of the light". "If you're doing client work, you want to make sure you're getting those small details right." Then extract a night master prompt the same way.
   5. Skip time slots that would look too similar (Rourke skipped 2 p.m.).
9. **Character sheet collage (Photoshop).** Put all of the character images into one Photoshop file. Keep the **full-body portrait large down one side** ("big enough so that when we upload this into the prompt bar, it's still going to be able to have context"). Arrange the side profiles around it, enlarge the eyes and face detail, add the hands and ring shot, and remove near-duplicate shots. Optionally use **Select Subject** to isolate each figure "so it has better contextual understanding". Export as one image. "Completely cluttered but somewhat organized" is fine.
10. **Character integration (Nano Banana Pro).** Upload a **location angle shot + the character sheet** (the sheet "doesn't change ever"), then direct the shot:
    > "add this woman into the scene. She is sat in the chair facing the camera and she is holding a cigarette in one hand and has her other hand on her lap. She appears tired." (run ×4)
    > Depth-of-field add-on: "the camera is focused on the pickles in the middle of the table and the woman in the chair is slightly out of focus."
    > "add this woman into the scene from behind as she is walking away from the camera as though we are looking at the scene over her shoulder. She is out of focus while the room is in focus. We can just see the outline of her shoulder and the back of her head."
    - **QC criteria used:** lighting and proportions "quite off" means reject. "Lighting has been changed in this one, so that's a no-go." Keep the one that "keeps the integrity of the actual corner of the table". Check that the ring and skirt carry over "for continuity purposes".
    - Shots made: looking out of the window, over the shoulder, cooking, picking pickles, cooking from a distance, outside looking in. Put them in a column.
11. **Video.** Rourke says only that "you can just generate the videos and you can upload them directly into Milanote". It was not demonstrated in this video.

### Prompt patterns
- **Reference image + intent → LLM → prompt.** Always attach a real reference and state the framing and lighting you want, e.g. "shoulder and headshot … white studio background … white soft light".
- **Short imperative edit prompts** to Nano Banana Pro with images attached: "generate a side profile of this …", "replace the X … with the Y in the full body shot image", "add this woman into the scene … [pose] … [emotion] … [focus/DoF]".
- **Write the prompt prefix into the LLM instruction** ("the prompt should start with 'adjust the lighting in this image to'") so the output is a reusable, image-agnostic edit prompt.
- Lighting vocabulary: "god rays" are the streaks of light through trees or windows. "If you ever want to prompt those you can prompt it by using the word god rays."

### Automation / organisation
- No scripting in this video. Organisation is structural: **one table per design dimension** (characters, locations, lighting) whose cells store the reproducible prompt, and **one column per variant** (character, location, time of day), with colour status and comments for approval.
- Reuse is the efficiency lever: one hero shot for all angles, one master lighting prompt for all angles, and one character sheet for all integrations.

### Rules of thumb / failure modes
- Design several candidates for each character and location and compare them visually before committing ("casting").
- Get the outfit right early, then propagate it with clothing replacement. Otherwise every later shot inherits the wrong outfit.
- Generate the turnaround (side, back, eyes, full body, hands, emotions). The full body gives outfit and height. Small props (rings, glasses) carry continuity.
- Run each edit several times (×4–×6) and choose. Rejection reasons Rourke used: lighting changed, proportions off, missing set elements, an "AI-perfect" moon.
- Work at 2K, not 4K. Some video models won't accept 4K uploads.
- Use Higgsfield's unlimited Nano Banana Pro for exploration so credits don't limit iteration.

---

## 3. I Automated My AI Content With Claude Code (Higgsfield CLI)
URL: https://www.youtube.com/watch?v=FQqkDXq1WEQ

**What it teaches:** A "self-improving" automated content pipeline. **Claude Code** (in the Claude Desktop app) drives the **Higgsfield CLI** to batch-generate images (Nano Banana Pro) and videos (Seedance 2.0) from a structured project folder. The folder holds reference images, Markdown descriptor files with Higgsfield **UUIDs**, rules, a prompt framework, a prompt log, a failure log, and a Google Sheets feedback tracker that Claude reads to learn your taste.

### Tools / models
- **Claude Desktop app → Claude Code**: runs the whole pipeline. You give it folder access with **"+" → add folder**.
- **Higgsfield CLI** ("make sure you're on the CLI option … not installing the MCP"). Why the CLI and not the MCP:
  - It "runs terminal commands directly on your local machine", so it can read local files and **upload reference images** to Higgsfield. "MCPs don't allow you to upload a reference image into a tool like Higgsfield … but a CLI does."
  - It can **download** finished images and videos, put them in a folder and name the files.
  - It can use **IDs (UUIDs)** for references.
  - It gives access to all of Higgsfield's image and video models (the MCP does too).
  - "generate, review, iterate, and repeat fully scripted", and it can be connected to a CSV or database.
- **Higgsfield skills** (installed in step 3): **Higgsfield Generate** (the key one: generate directly from the Claude chat), **Higgsfield Marketplace cards**, **Higgsfield product photo shoot**, **Higgsfield Soul ID**.
- **Nano Banana Pro** for images and **Seedance 2.0** for video ("full AI content", e.g. ads with shoes, a model and a perfume).
- **Midjourney**: made the 18 environment reference images.
- **Google Sheets via the "Google CLI"**: the feedback tracker. Connecting Google tools (Docs, Sheets, Calendar, Gmail) to Claude "takes probably about 30 to 40 minutes, but once it's done, it's done forever". Rourke followed a third-party tutorial (linked, not in the transcript). Without it, the tracker can stay a local CSV opened in Numbers or similar.
- **Wispr Flow** ("Whisper Flow"): voice dictation to Claude. "I can type at 139 words per minute with Whisper Flow … typing I can only do about 79."
- **Claude routines** (scheduled runs). Rourke says "I have 160 ads running in Meta ads right now. I generated them all overnight yesterday."
- Credits: Claude **checks the Seedance cost** before running "to make sure that we're not going to absolutely blow the budget with our credits". The UUID/reference file also shows the Higgsfield account's active credits. No numbers are quoted.

### Setup workflow
**Step 1: install and connect the Higgsfield CLI (three commands copied from the Higgsfield "new MCP and CLI" page into Claude Code)**
1. Copy the **install** command and paste it into Claude Code. If it fails, Claude offers options. Rourke picked "run with sudo, which is quickest". It needs your machine password, so you paste the command into **your own terminal** and enter the password ("added one package"). Then tell Claude you're done. Success message: Higgsfield "is on your path". On Windows, use its terminal the same way.
2. Copy the **sign-in** command and paste it into Claude. A browser popup opens → **Connect** → "device authorized".
3. Paste the **"plug the skills into your agent"** command into Claude. This installs the four Higgsfield skills.

**Step 2: build the project folder.** GenHQ's template is "Claude X GenHQ automation", which includes instructions in each file. Rourke's folder contained:
| Item | Contents / purpose |
|---|---|
| **Environment references/** | 18 Midjourney images of the campaign world (surreal, other-worldly, volcanic basalt landscapes). "If you want them all to be in a garage then you can upload all of the images of the garage in here." |
| **Environment descriptor (.md)** | For each environment: **UUID**, **title**, **text description**, and **when to use the text prompt versus the image reference**. |
| **Model refs/** | Character sheet per model, close-ups of clothing (shoes, jacket, logos, embroidery), **product sheets** (e.g. "trainer sheet"), and editorial shots of the model in environments. |
| **Model description (.md)** | For each model: **subject** (e.g. "a lanky male model with shoulder length, shaggy, dark curls, high cheekbones, and distinct nose"), **outfit description**, and the UUID for each reference file. |
| **Product references/** | Perfume bottle **product sheet**: front, side, back, bottom, top and cap detail, plus material descriptors (made of **obsidian**, shiny, so "we want the light to kind of refract off the bottle"). "Giving it that context actually really, really helped in the final output." |
| **Prompt log (.md)** | The "full prompt text for every shot across every batch process". A **batch** is one run such as "generate us 30 images, 30 videos". Claude uses it as history ("bookkeeping") to cross-reference with feedback and see "where it messed up". |
| **Reference IDs (.md)** | Every uploaded reference's UUID next to its file name. "This is an essential. We must do this process." |
| **Seedance prompt foundations / framework** | "2 years of prompting experience … the literal gold mine". It includes the **Seedance prompt structure**. The contents are not read out; they are in the paid/linked template. |
| **Seedance prompt failure log (.md)** | Rejections, failed generations and guideline blocks, with recommendations. |
| **Handoff (.md)** | "The instructions that we want to give to Claude with a bunch of rules in it": project overview ("automated fashion editorial campaign … set entirely in volcanic environments"), account and CLI access, which models/characters to use, a **master log of all UUIDs** (model 1, model 2, trainer sheet, cologne/product), and **rules**. |
| **Outputs/** | An empty folder where Claude downloads every generated image and video. |
| **Image/video feedback tracker (CSV → Google Sheet)** | Approval database (see step 4). |

**Why text descriptors and image refs both exist:** "Nano Banana Pro will use the environmental reference images as **gospel** and we want to make sure that we vary up the shots … We want it to get creative." When Claude writes the prompt it can use the text description and only use the image "as a style reference". Example: generating a whole city inside an environment doesn't need the literal reference image.

**What UUIDs are (as explained):** uploading an image as a reference in Higgsfield encodes it server-side into a UUID. That ID is visible in the asset URL after `=` (e.g. `higgsfield/asset/video/<uuid>`, starting "B43D…"). "Claude understands these UUIDs as image references", so a stored UUID can be reused as a reference without uploading again. UUIDs are per-user and not accessible by other users.

**Step 3: prompts used to build the folder files (read out)**
- Environment descriptor: upload the environment folder to Claude and "ask it to create a MD file for you where it writes out a description of each of the 18 images". Also instruct it to "upload each of these images as a reference inside of Higgsfield and then extract the UUIDs for each of the images and then write a text prompt to describe each of those images" and to "write when it is best to use the text prompt versus using the image reference instead".
- Model description:
  > "create me a description of each of the models. It should have a subject focus with a short description of the subject. It should also have an outfit description with a detailed description of the outfit. And then I would also like you to upload each of the images into Higgsfield as a reference and pull out the UUIDs and label each of those with each of the files so that you have an understanding of the UUID that is connected with each of these files. … do the same with both of the two models. Make sure you include the subject, the outfit, and also the image references that belong to each of those subjects. And make sure you pull out the UUIDs."
- Product sheet (in Nano Banana, from one or more product photos):
  > "white background, create a product sheet that covers all of the angles of this product. Create six separate images all inside of one photo." (Optionally ask for macro shots.)
- Prompt log:
  > "go and create a MD file that will store all of your prompts that you do for image and video generation. And maybe you can even separate them out. But make sure you keep an active log of every single image that we generate and make sure you're keeping a safe record of all of those in a MD file and update it every single time we do a generation."
- UUID tracker:
  > "add a MD file inside here that tracks all of the UUIDs and makes a note of them with the file name next to it so that you can reference it later on."
- Failure log:
  > "inside this file, I would like you to create a MD file that constantly analyzes all of our [Seedance] prompts and keeps a note of any failures or rejections from our prompts. For example, if the community guidelines rejects our videos, I want you to make a log of it and then make recommendations so that we can fix it in the future."
  - The file Claude made describes itself as: "a living log of [Seedance] prompt rejections, failed generations, and content guideline blocks. Every entry should make it easier to write the next prompt cleanly." Each entry has a **timecode**, the **verbatim prompt**, and the **UUIDs**. Purpose: a block often has no stated reason, so Claude records which words tripped it (e.g. gore in a horror scene) and tries alternatives next time.
- Handoff: "ask Claude to create a handoff document" covering account and CLI access, models and outfits, all UUIDs, and rules.

**Rules written into the handoff / reference file (quoted as Rourke dictates them)**
- "**Rule: character sheet + trainer sheet only.** Never use detail/editorial images as a reference. Detail images … are styled editorial shots. [Seedance] copies them as a literal frame into the video output."
- **Character ↔ product pairing:** each character is tied to its own shoe sheet ("if you are going to use this character you have to use this file right here as the shoe reference"). Reason: "we cannot include all the details of this jacket, the face of this character, plus the shoes all in one image". So a character's video always gets **character sheet + matching product sheet**, which "lock[s] in the entire outfit all in one prompt".
- Adapt this to your project: complicated garments or shoes need explicit reference rules. Multiple characters are good "because then they can interact with each other".

**Step 4: feedback database (Claude creates it)**
> "I would like you to create a CSV file with Google Sheets where we upload each of the images as a reference with the UUID attached to it and the file name. And then we can have a column that also has the status which is either going to be red for rejected, green for approved, or yellow for pending approval. And I should be able to click on them and toggle it. … And you are going to read this file with each of the images that we create and learn from each of those images as to which ones are good quality and which ones are bad quality. So over time you can understand more of the direction of what I like and less of the direction of what I don't like. Additionally, I'd like a notes section so I can provide feedback on images and videos. And it might be worth separating those into two separate pages for images and videos so that you have that contextual knowledge each time we generate an image or a video using the Higgsfield CLI."
- Claude produced an "image feedback tracker" / "Higgsfield feedback tracker" with instructions, **Images** and **Videos** tabs, a status dropdown (approved / rejected / pending; also "needs iterations" is mentioned) and a notes column. Import it into Google Sheets with File → Import → Upload.
- It did **not** live-update at first. The fix prompt:
  > "I want you to take the image feedback tracker and live update our Google Sheets document in here every time a new generation happens. You can use the Google CLI to connect this together, but make sure that we automatically update whenever we do an image or video generation."

### Generation runs (batch prompts read out)
**Video batch (Seedance 2.0):**
> "I would like you to create 10 videos with [Seedance] 2.0 of model one and model 2 all inside of environment 16. And I would like it to be dynamic camera motions and controls where we have unique camera angles. I would like you to come up with your own ideas for this. The video should be 15 seconds long and the aspect ratio should be 16 by 9. … let's make sure that we also use the … product of the perfume bottle product sheet reference as well. I would like them to … be running together and then they … find the perfume bottle in different places inside of this … environment. And then there is an end screen at the end of the video which has the branding of the perfume bottle seamlessly transitioned at the end of the video. Let's have no music and just raw sound effects."
- Rourke's breakdown of the brief: **count + output type**, **model** (Seedance 2.0), **environment by file name** (environment 16), **creative direction** (dynamic camera, own ideas), **duration** (15 s), **aspect ratio** (16:9), **product reference**, **action/story beat**, **end screen**, **audio** (no music, raw SFX).
- What Claude did, in order: read the environment descriptor → inspected the product's reference UUIDs → loaded the Seedance prompt framework → confirmed Seedance 2.0 → **checked the Seedance cost** → submitted jobs → downloaded finished videos (1, 2, 4, 5 while 6–10 rendered).
- **Failure handling seen live:** "job three failed once with no reason given [Seedance] backend. So it has resubmitted it with a new ID and it has logged the friction." Claude's plan "**caps concurrent [Seedance] jobs at 8**", and it added a failure-log entry recommending "**chunk batches as six generations at a time**".
- **Tracker row fields** written for all 10: full prompt, reference UUIDs, reference file names, URL, **exact local download path**, duration, aspect ratio, status = pending, and notes with the shot concept. Concepts Claude came up with: "crane sweep", "pedestal reveal", "low tracking dolly", "shaft of light bottle", "drone spiral", "overhead [altar] reveal", "POV", "handheld", "leap of [faith] (inference)", "[pumice] hollow", "Dutch tilt push-in halo reveal", "extreme low angle sneakers over lens spire reveal".

**Review of the batch:**
- Good: correct environment, bottle and characters. Praised: camera sweep product reveal, handheld, rack focus.
- Bad: **end screens hallucinate** ("pretty crappy end screen … could be edited"). Bottle oversized. A new, unrequested character "comes out of nowhere".
- Feedback written into the sheet: approved for #9 and #10 (rack focus, "sick shot"). **Rejected** with the note "the proportions of the product is too large in comparison to the models".
- Rourke's claim: approved concepts (e.g. Dutch-tilt halo reveal, low-angle sneaker shot) will be produced more in future runs because Claude "is then going to learn what we like over time" by reading the sheet on the next prompt.
- Fixes Rourke proposes for end screens: describe the end screen in more detail, or **upload your own transparent PNG logo** and say "have this as the end screen exactly like this". They also say voiceovers and music can be added, and that cut pacing can be directed ("no cuts" or "a cut every two seconds").

**Image batch (Nano Banana Pro):**
> "use environment 15 and I would like you to generate 30 images where 15 of them are noir and highly editorial and then I would like 15 motion blur artistic images. I would like them from unique camera angles where depth is really being displayed … So play a lot with blur on the images with things in the foreground and also in the background. And I would also like you to reference and create a couple of close-up product shots of the perfume bottle that is being held by model number two. All of these images should use model number two only. Let's create these images in 9x6 [likely 9:16 (inference)] aspect ratio so I can use them on my social media story."
- Claude pulled the correct reference UUIDs into the prompt bar ("All thanks to [UUIDs]"). All 30 were logged in the tracker with prompts, links and the image model used.
- **Accidental finding:** an earlier run with **no environment reference** made Claude invent its own environments, which Rourke liked. They suggest using that for concepting: "go and generate me like 30 different like editorial concepts or … cinematic concept styles", then use the results as visual inspiration to start a campaign.

### Automation summary
- **Scripted steps:** uploading references → getting UUIDs → writing descriptor .md files; prompt writing from the framework, descriptors and rules; cost check; job submission; concurrency (cap of 8, recommended chunks of 6); retry with a new ID on a backend failure; downloading to `outputs/` with file names; appending to the prompt log; writing tracker rows; logging failures with recommendations.
- **Human-in-the-loop:** status and notes in the Google Sheet. Claude reads it before the next generation, which is the "self-improving" loop.
- **Scheduling:** "routines … at 6:00 a.m. before I get to my desk, I want you to go and generate x number of videos, x number of images, and review them all and put them all into the spreadsheet for me so that when I sit down at my desk by 9:00 a.m., all of these images and videos are pre-prepared and ready for me to review." Overnight runs are also mentioned.
- **Downstream (client acquisition):** with the Google CLI connected, Claude can "do deep research on the type of clients who might like this content" and "write custom bespoke emails … with references of the approved content".

### Rules of thumb / cost and time
- Setup "takes like a day or two"; the Google CLI connection takes 30–40 min. "Once you're up and going … this compounds like having a pension."
- **Taste comes from your references:** "it's only subjective to you. So you're the one who has to provide good references."
- The CLI, not the MCP, is required for local reference uploads and output downloads.
- Keep editorial or detail images *out* of reference slots for Seedance because they get copied as literal frames. Use clean sheets: a character sheet plus a product sheet in a multi-angle grid.
- Add material and lighting descriptors to product sheets (e.g. obsidian, reflective).
- Log every prompt and every failure. Seedance backend failures can come with no reason, so retry and record them.
- End screens and branding are the weakest part of an automated video. Supply the exact asset.

---

## 4. How to Build Scalable Systems with Weavy AI (For Creatives)
URL: https://www.youtube.com/watch?v=c1W48MfoXok

**What it teaches:** A GenHQ interview with **Rory Flynn**, an AI consultant who builds Weavy marketing systems for brands. Rory explains why **node-based workflows** matter and shows two Weavy builds: a layered thumbnail composite (control over prompt-luck) and a **one-click mood board** system built on system prompts, batch prompt generation, an array split and several image models. Rourke claims systems like this sell to clients for "$5 to $70,000" each. The YouTube cut ends before the full walkthrough; the rest is on GenHQ.

### Tools / models
- **Weavy** (node-based canvas; the transcript says it was acquired by Figma for $200M). Nodes and features shown:
  - **LLM / "system prompt" node**: "basically bringing a custom GPT into the workflow". The system prompt is "custom instructions. Do this every time."
  - **Compositor** node: a layered canvas where you can move layers. It was "the differentiator" that hooked Rory early.
  - **Remove background** and **upscale** nodes.
  - **Array** (split) node: splits one LLM output into individual prompts.
  - **List selector**: pick item n.
  - **Image generator** nodes.
  - **App mode**: hides the graph and exposes input → run.
- **LLMs:** **Gemini Flash** runs a system-prompt node with the image attached. For system prompting, Rory prefers **"[ChatGPT] 5 because it just listens"**.
- **Image models** compared on the same 12 prompts: **Mystic**, **ChatGPT** (image), **Imagen**, **Flux 1.1 Ultra**. ("I did it with four. Just wanted to see which one did it better.")
- Context: Rory started with ChatGPT (Nov 2022), then Midjourney. Adobe "Project Graphs" was announced at Adobe MAX. Freepik predicts a new job title, "creative engineers".

### Workflow A: layered design instead of prompt-rerolling (YouTube thumbnail)
1. Start with the **characters**, branch variations (e.g. running), and **isolate each character** in its own branch "instead of trying to do both of them in one image". "This allows me to do things like character consistency between multiple characters."
2. Remove backgrounds. Use a reference image as **style reference**: take the Scream character, add boots, add a knife, remove the background.
3. **Composite** everything in the compositor node and place the characters in an environment.
4. Change the perspective, drop the character back into the frame, change the camera angle (lower), and change the colour scheme to the podcast aesthetic.
5. Upscale. Then change the text to be typography-based (remove background, add and format the text).
- Principle: "do everything in layers. Control this, move this, don't just regenerate regenerate regenerate." Also: "I don't want to get caught in this whole like, let me find the perfect prompt. I'd rather just design."

### Workflow B: one-click mood board (input image → 12-image mood board)
1. **Input:** one image, e.g. a product.
2. **LLM node 1, extraction system prompt.** "Extract all these different elements from this image": **visual shape, core functionality, purpose, design materials, hex color extraction, conditions and staging**. Output format: "a brief on … the style components that it extracted and the hex colors".
3. **LLM node 2, prompt-generation system prompt** (Gemini Flash shown with the image attached). Its parts as read out:
   - Task: "generate 12 distinct visual prompts aligned with the following mood board categories".
   - Guidance: "preserve the lighting and color palette, prioritize the color matching, focus on the fine details".
   - Rules: "each prompt should be between 200–300 tokens. **Separate each with a star**" (needed for the split later).
   - **Ordered categories** (editable): "color atmosphere, an anchor scene, product photography, surface and texture", plus examples like "emotional resonance", "setting/environment". Board tiles described: lifestyle photo, Pantone and swatch colours, macro texture, more cinematic, smoother macro texture, hands in motion using the product, apparel concept.
   - **Limitation line:** "**only provide the prompt, no additional context**". "If you don't, it'll do like that whole thing … 'Hey, I created 15 prompts for you. Do you have any other questions?' … if that's going to run directly into an image generator, that's going to screw it up."
   - "Design language" section: "this is saying how and what to prompt".
   - **Prompt formula** section, "how to structure the prompt": **subject, composition, cinematography, lens effects, visual details, style, text elements, camera settings**.
4. **Array node** splits on the star into individual prompts → **list selector** (Rory goes in order 1, 2, 3…) → each prompt goes to its own **image node**. The 12 long prompts all run in one go ("I don't want to sit here and run all those").
5. **Compositor** stacks all outputs into a 12-box mood board and flattens it.
6. **App mode:** "I would just input an image and then hit run" → "four outputted mood boards" (as stated). To change what the board contains, edit the system prompt: "If I wanted to change any one of these images and the outputs consistently, I would just have to change the system prompt."
- Build time: "I spent an hour concepting this and building it, and … now I can just run any image through it."
- Weavy was having issues during the recording (outputs not loading, "broken right now").

### How to design a system (Rory's method)
- "**You have to understand what good output looks like first** … then you have to work backwards." Once you can get the good output, ask "how do I get the output every time, how do I build … a system prompt that can take my thinking around that and always output a prompt that looks like that, and then what do I need to give it".
- Scale stepwise: "if I can create one good prompt that means I can create 10 good prompts … take one prompt and then turn it into 10 more prompts and then that goes into 10 images". The trend is "more batch creation than individualized creation".
- The hard part of a system prompt is "making them generic enough to work for a lot of different things, but also making them specific enough to do exactly what you want".
- Build by "downloading my brain of what my creative process would be and then turning it all into … a visual system laid out".
- Why nodes: they remove the tab and subscription churn (prompt in ChatGPT → copy → image tool → download → video tool → download → editor) and the lost-downloads problem. They also make you "tool agnostic: one space, multiple tools, use whatever tool is necessary for the job".

### Client-facing notes
- Rory's clients: Meta, BarkBox, SharkNinja, and global campaign agencies. Before AI Rory ran a performance-marketing agency with about 90 clients. Rory builds and "operationalizes" AI workflows to fix operational holes.
- Client pain points to design for: "who has say, what levels of approval are needed, what pieces need to be controlled and nitpicked".
- First problem Rory systemised: mood boards, where "you end up searching through for stuff more than you actually end up working".
- Getting clients: LinkedIn posts with **middle- and bottom-of-funnel content**: "here's this thing, how to do it. Here's my process … I post all the prompts and all the processes". Transparency: "if I can't do it, I'll be the first one to tell you."
- Downside noted by Rourke: you can become reliant on the tool ("if I am to not use it, I just feel slow").

---

## Cross-video patterns
1. **Reference first, LLM second, generator third.** Every workflow starts from a real reference (Pinterest/Cosmos images, Midjourney environment sets, a product photo, exported video frames). An LLM (ChatGPT, Claude, Gemini Flash, GPT-5) extracts a structured description and writes the prompt. Rourke's "extract the data from this image and write a prompt…" pattern appears in videos 2 and 3, and Rory's extraction system prompt in video 4.
2. **Consistency anchors as single images:** a collaged **character sheet** (all angles, eyes, hands, full body), a **product sheet** (six views in one image plus material descriptors), a **location hero shot** attached to every angle prompt, and a **master lighting prompt** reused verbatim across shots (videos 2 and 3). In video 3 the rule is explicit: references must be clean sheets, never styled editorial shots, which Seedance copies as literal frames.
3. **Isolate, then composite.** Generate each element (character, product, environment) separately and combine them: the Weavy compositor layers, Nano Banana "add this woman into the scene" with location plus sheet, and character sheet plus matching product sheet "only" (videos 2, 3, 4).
4. **Generate in batches, then select.** Each edit runs ×4–×6 (video 2). 12 prompts go to 4 models (video 4). 10 videos and 30 images per batch (video 3). Selection is visual and side by side, by columns or a sheet.
5. **Explicit approval state:** Milanote colour swatches (green = signed off, red = needs changing) plus comments (video 2); Google Sheet status approved / rejected / pending with notes that Claude reads (video 3). The same review loop serves client sign-off and self-improvement.
6. **Store the prompt next to the asset.** Milanote tables keep a "description = prompt" column and a lighting "prompt" column. Claude keeps a prompt log, UUID log, failure log and tracker rows with prompt, refs, path, duration and aspect ratio. Reproducibility is designed in.
7. **Machine-readable LLM output for pipelines:** "only provide the prompt, no additional context", fixed separators (`*`) for splitting, a fixed prompt formula (subject, composition, cinematography, lens, visual details, style, text, camera), and prompt prefixes ("the prompt should start with 'adjust the lighting in this image to'").
8. **Higgsfield as the hub:** an Adobe plug-in (Kling 3.0 first and last frame, edit video, reframe), a CLI and skills for Claude Code (Nano Banana Pro and Seedance 2.0), and unlimited Nano Banana Pro for exploration. Nano Banana Pro is the image workhorse in videos 2 and 3.
9. **Detail-level QC is where the craft is:** colour shift at AI/real cuts (video 1), missing light fixture, changed lighting, ring and skirt continuity, proportions (video 2), oversized product, hallucinated end screens, a surprise extra character (video 3). Fixes are targeted: Lumetri or a crossfade, a re-roll, a text note to the agent, or supplying the exact asset (a PNG end screen).
10. **Practical limits recur:** credits and cost (plug-in credits, Claude's Seedance cost check), 2K instead of 4K because of video-model upload limits, Seedance backend failures without a reason (retry with a new ID, cap of 8 concurrent jobs, chunks of 6), and guideline blocks (failure log with recommendations).
11. **Systems are sold to clients:** Rory sells Weavy systems ($5–70k claimed by Rourke). Rourke runs 160 Meta ads generated overnight and pitches automated outreach with approved content. Pre-production boards double as the client approval surface.
