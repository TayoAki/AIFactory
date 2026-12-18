# Scene Grid

Make consistent video scenes with Sand.ai's MAGI-2. Add your characters once, describe each scene in plain words, see the price, and generate.

## Shows, episodes and the studio

The app opens on **Home**: your shows as posters, with "Continue editing" on the last episode you worked on. The top bar shows what is left on your Sand.ai account (video) and your OpenRouter key (pictures, writing and reviews), each read at most once a minute. "Classic" (top right) keeps the older scene list, editor and storyboard.

- **Add a show** from a script, an idea or blank: a title, logline, format, episode length and the look lines added to every clip. A script is split into episodes at its "EPISODE 101" headings; nothing is generated. A poster can be made with Nano Banana (about $0.04).
- **The show page** has three tabs. **Episodes**: a card per episode with its status, storyboard and video progress, and its video cost (ready boards, or an estimate). **Cast**: characters belong to the show, and each can have several looks (for example "age 20" and "mid-20s"). "Add a character" and "+ Look" open one form: the character, the look's name, 1 to 3 photos, notes, and a four-view reference sheet made with Nano Banana (about $0.04). Natural, unretouched photos give the most natural faces. **Settings**: format, episode length, look lines, series notes and "video only from an approved storyboard".
- **Click an episode** to open its studio.

### The script editor

Each episode's **Script** (on its card on the show page, or the Script button in its studio) opens a screenplay editor.

- **Elements:** Scene heading, Action, Character, Parenthetical, Dialogue, Transition, Comment and Subtitle, laid out as on a screenplay page. **Tab** cycles the element (Shift+Tab goes back), **Enter** starts the next one (a character is followed by dialogue, a heading by action), and Enter on an empty element turns it back into action. Ctrl+1 to 8 pick an element directly; a line starting INT. or EXT. becomes a heading by itself.
- **@** lists the cast and places to tag; known names are marked on the page. Pasting a script splits it into elements.
- **Right panel:** the scene you are in, with its cast (and whether each has a voice), its set, its length, and the boards that came from it (also shown on the heading, e.g. "B3 B4 · 24s"); the episode's estimated runtime, pages and how many scenes have boards. People who speak but are not in the cast, and a heading's place, can be added from there.
- **Page, Cards and Cover:** Cards shows one card per scene; drag a card to move the scene. Cover holds the episode title, who wrote it and the draft.
- **Left:** the episodes and an idea box of notes for the episode.
- **Send to storyboard** drafts boards from the script (nothing is generated). When the episode already has boards, it sends only the scene you are in as new boards. **Print** gives the script with a title page, to print or save as a PDF.
- Saved as you type, as plain text in the usual screenplay layout: comments are written as [[notes]] and are not drafted into boards.

### The episode studio

The show screens use their own look: a neutral dark slate that does not tint skin tones, cobalt and cyan accents, Crimson Pro titles, Commissioner for the interface and Spline Sans Mono for timecodes and costs. The fonts are served from the app itself (`public/vendor/fonts`).


- **Centre: the episode canvas.** Every board is a frame on one canvas, laid out top to bottom: its **references** (the set and up to 3 character looks, with the set, light and sound lines and any voice-over), wired into its **6 shots**, wired into a **MAGI-2 clip** card. Drag a frame by its header to move it; the board strip at the top and the player jump to a frame. The clip card shows whether the storyboard is approved, what it sends, the cost and its takes; **Generate** works only once every shot has an approved still and the checklist's needed items are done; the clip card lists what is missing, with **Set the camera** and **Add voices** buttons where those are the reason (the camera is also in the studio's top bar and the show's Settings, with the switch for the checklist). Free steps from the canvas tools (prompts, references, Nano Banana, templates and the rest, see Canvas below) sit beside the frames: wire a picture step's output into a shot to make it that shot's still, or drag out of a shot's right-hand dot to use its still in a step. Each episode has its own canvas; the older shared canvas stays under Classic. The ‹ and › handles hide the library and the cast for more room. Each board becomes one clip of up to 30 seconds: **6 shot slots**, then **3 character slots** (a cast look and what they wear here), a **set slot**, and the set, light and sound lines. "Draft boards from script" fills them from the episode's script (with an AI key, one call per episode, nothing generated). Older scenes can be turned into boards in one click, filled from their sequences.
- **Left: the library.** Make a picture from a description (optionally from the board you are on), upload pictures, and drag them onto a shot or the set. The **Script** tab lists the episode's lines; drag one onto a shot and dialogue goes into its lines, anything else into what the camera sees. **Voice-over** lists V.O. lines and recordings; a recording dropped on a board plays over it in the player and the export, and is not sent to the video model.
- **Right: the cast.** Drag a look onto a character slot, a place onto the set slot.
- **Each shot:** type what's happening, its dialogue and any voice-over straight into the shot's card. Draw (from the board's set and characters and the shot before it, about $0.04), Approve, or click its picture to edit seconds, shot size, angle, movement, sound and on-screen text.
- **Generate** a board once every shot is approved. By default a board sends all its pictures with the clip, at most 10 in this order: the set, the characters, then each approved shot, which is exactly MAGI-2's limit for one clip. "Start on shot 1's still" sends that one picture as the first frame instead. "Generate ready boards" does every ready board in the episode.
- **Bottom: the player.** Plays the whole episode in order: the chosen take where there is video, and the storyboard stills with their dialogue where there is not, with any voice-over recording. Click the bar to jump; the board opens in the centre. "Animatic" plays only the storyboard stills, and "VO track" turns the voice-over recordings on or off. **Export** gives the clips as a ZIP, one joined video, or the storyboard as a PDF.

## Start it

You need Node.js 18 or newer (https://nodejs.org). There is nothing to install.

1. Copy `.env.example` to `.env` and paste your Sand.ai key after `SAND_API_KEY=`.
2. In this folder, run `node server.js`.
3. Open http://localhost:4173.

To try it without spending anything, set `SAND_MOCK=1` in `.env`.

## How it works

**1. Add your characters.** Drop photos onto the panel on the right and type a name for each. That is all a character needs. Places, props, a look, a camera move (video) or a sound (audio) work the same way; pick which it is under the name. Drop another photo on a card to add a second angle.

**Adding many at once.** Drop or choose several files together and a "Name your uploads" screen opens with every photo in a grid. Type a name under each and press Tab for the next. Names are filled in for you when a filename says who it is (`nene_front.png` becomes NeNe, front view); camera names like `IMG_4032` are left blank. Give several photos the same name and they become views of one character; use a name you already have and the photo is added to that character. Anything left blank stays as an unnamed card, and a "Name uploads" button brings the screen back.

**2. Describe a scene.** Type what happens in the middle box, using the names you gave. Names are recognized as you type: they are tinted in the text and appear under the box as "In this scene". You do not need any special symbols. Click × on someone to leave them out of a scene.

**3. Refine (optional).** "Refine prompt" reshapes your description into timed shots that fit the clip, with sound and continuity sections, and shows it next to your version. Nothing changes unless you choose it.

**4. Generate.** The button shows the price. A confirmation shows the cost and anything worth knowing before you pay. Results appear as a sheet of takes: click "Use this one" on the take you like, or "Change and retry" to go back to what made a take and adjust it.

"Watch episode" plays your chosen takes in order.

## Storyboard first

"Storyboard" at the top is where a show is planned before any video is made. Each sequence is a row of panels, one per shot, showing its picture, shot size, line of dialogue and seconds.

1. **Draft panels.** A row's "Draft panels" turns each scene's description into shots (with an AI key, using the short-drama rules; otherwise from its "Shot 1 (3s)" or timed lines). Dialogue is kept word for word; any line that did not make it into the panels is listed above them. Click a panel to change its seconds, shot size, angle, movement, action, dialogue, sound or on-screen text, to move it, add one after it or delete it.
2. **Make stills.** "Make still" on a panel, or "Make missing stills" on a row, draws the shot from the same references the video will use: the sequence's place, everyone the panel names (with their wardrobe for the sequence) and the approved frame just before it, so neighbouring frames match. Each still costs about $0.07 through OpenRouter (`STILL_MODEL` changes the model). "Try again" keeps earlier versions to go back to.
3. **Approve.** When the faces, clothes and set are right, approve the still (keyboard: A to approve, R to redraw, arrow keys to move between panels).
4. **The animatic.** "▶ Animatic", "▶ Play" on a row, or "Play this scene" plays the panels in order at their timings, with the dialogue as captions and, if you like, read aloud by the browser. Click the bar to jump.
5. **Generate.** A scene with panels is sent from them: each panel becomes a timed shot in the guide's layout, and the clip is as long as its panels. With "Video only from an approved storyboard" on (the default), a scene can only be generated once every panel has an approved still. By default the clip starts on panel 1's approved still, which fixes the opening faces, clothes and set; reference photos are then not sent with that clip (Sand.ai does not take both). Untick it per scene in the panel drawer.

**Rows, Grid and Canvas.** The switch at the top of the Storyboard changes the view:

- **Rows**: one row per sequence, for working through panels quickly.
- **Grid**: a storyboard sheet. Every panel with "Shot n · seconds · shot size" and its full caption (action and dialogue). It prints cleanly from the browser.
- **Canvas**: a free-form workspace of steps wired together, like a node editor. Steps: **Prompt** (text), **Prompt list** (one prompt per line; a picture step makes one picture for each line), **Reference** (a cast member, place or prop, or an uploaded picture, with what to use from it), **Nano Banana** (makes 1 to 4 pictures from the prompts and references wired into it, about $0.04 each, and keeps the last 12 to pick from), **Describe image** (turns a picture back into words), **Compare** (two pictures on top of each other with a slider), **Storyboard shot** and **Note**.
  - The **dock** on the left adds steps, inserts a **template** (Shot still, Character sheet, Prompt variations, Edit a still, Describe and redraw), finds a step by name or text, and lists the **cast and pictures** to drag onto the canvas (or onto a step to wire them in). Pictures dragged in from your computer become references.
  - **Run all** (top right) runs every picture and describe step in wiring order, after showing what it will cost. **Tasks** lists what ran in this session and what it cost.
  - The **bottom bar**: select (V) or pan (H), add a note, undo and redo, zoom, fit (F), **tidy** (T: lines each wired group up in columns) and a minimap.
  - Wire by dragging from a right-hand dot to a left-hand dot; drop a wire on empty space for the steps that take it. Tab (or a double-click on the background) adds a step where the pointer is. Shift-click or Shift-drag selects several; Ctrl+C, X, V and D copy, cut, paste and duplicate; Ctrl+Z and Ctrl+Shift+Z undo and redo; Delete removes; a double-click on a wire removes it, and on a step's name renames it. Hover over a picture to open it full size or download it. A picture step runs any step it depends on first.

The canvas and the grid are the same storyboard. A **Storyboard shot** step takes a wired picture as that shot's still ("Use wired picture") and gives its still back out as a reference for the next shot. On any panel, **Open on canvas** lays out exactly how its still is made (its references, with the previous approved frame, the prompt and the Nano Banana step) so you can change one part and run it again. The canvas is saved with the project.

**Reviews.** Every finished take is checked automatically: one frame per second and the audio go to a review model (`REVIEW_MODEL`, default google/gemini-4-neon) with the prompt the take was made from. It scores the take out of 10, checks every line of dialogue, and lists problems with the second they happen (clothes that change, a room that changes, faces that look off, objects from the wrong era, music where there should be none). The score shows under the take; click it for the details. A review costs about $0.04 and needs an OpenRouter key and ffmpeg on the server. It can miss lip-sync and fast motion, so watch the take too.

## Before you generate: the checklist

Every scene has a "Before you generate" panel above its text. It checks the scene against what a clip needs to come out consistent (the method in `research/rourke-heath/BEFORE_YOU_GENERATE.md`), ticks off what is already there, and gives a button that fixes each thing that is not:

- **Look.** One camera for the whole film: "Camera" at the top sets the camera, lens, focal length, depth of field, texture and color grade once (or start from a cinema, 1990s film or phone look). It is written into every clip and every storyboard still, so the shots look like one camera filmed them. A scene's own Lens, Style or Color choice replaces the matching line for that scene.
- **Story.** The scene is written as timed shots, and its dialogue fits: about 2 spoken words a second. More and the voices speed up, so the panel offers to lengthen the clip.
- **Characters.** A picture or sheet of everyone in the scene, and what each one wears, written for the sequence or in the scene's note for them.
- **Voices.** Everyone who speaks has a voice: the "Voice" box on their card (accent, where they are from, age). It goes into every clip they speak in.
- **Location.** An empty picture of the place, plus the sequence's time and light and its background life (who moves behind the action).
- **Props.** A picture or sheet of every prop the scene names.
- **Generation.** References in the order place, people, props; a warning when a clip that starts on panel 1's still will not send the reference pictures; and the storyboard approvals.

**Making the pictures in the app.** A missing picture of a person, place or prop can be made right there: "Make one" in the checklist, "Make it here" on the setup cards, or "Make a character sheet" (empty picture of the place, prop sheet) on the card under "Edit details". It uses the image model that draws the storyboard stills (about $0.07 each, through OpenRouter):

- **A person:** a character sheet on white, with front, side and back views, a face close-up and a height ruler, in the same clothes throughout.
- **A place:** one empty frame of the location in the film's shape and in the series camera look: no people, lived in.
- **A prop:** a sheet with front, side, back and top views, plus a close-up of any label.

It draws from the card's photos when it has them (keeping the face, layout or design) and otherwise from its "Describe it" box: who they are and what they wear, the place and its light, or what the object is and any text on it. The new picture goes first on the card, so it is the one sent first; earlier pictures stay until you remove them, and "Make another" starts again from the photos.

Items marked NEEDED stop the Generate button until they are done; the rest are advice. To generate anyway, untick "Only generate when everything needed is done" at the bottom of the panel.

## Sequences: keeping clips consistent

Each clip is generated on its own, so anything it is not told gets reinvented: clothes, the room, the light, the music. A sequence is a run of scenes in one place and time, and it gives every clip in it the same things. "Sequences" above the scene list opens them.

- **References in a fixed order.** The place first, then the people, then the props, sent with every clip in the sequence whether or not that scene's text names them.
- **What each one is here.** A line beside each reference: what a person wears in this sequence, which landmarks of a place to keep. It is written into that reference's note in the same words every time.
- **The set, the background life, the time and light, the sound.** One line each, added to every clip under the guide's "Visual and sound continuity" heading.
- **In every scene of the series.** Lines that go on every prompt, such as natural skin texture and no background music.

"Group scenes for me" starts a sequence at each episode, scene heading and newly named place; check what it makes. Two more tools sit on a sequence:

- **Merge into longer clips.** Neighbouring scenes are joined into clips of up to 30 seconds. Inside one clip the set, light and clothes hold together, so fewer, longer clips means fewer seams. Takes already made are kept on the merged scene.
- **Rewrite scenes in the guide's structure** (needs an AI key). Each scene becomes an overview, timed shots, sound and continuity, the layout Sand.ai's MAGI-2 prompt guide uses. "Undo last change" on a scene puts its old text back.

"See exactly what is sent" on any scene shows the result. A scene that continues from the previous one's last frame still cannot send reference pictures, but its sequence's lines are still written in.

## Projects: starting one and going back to another

"Projects" at the top is where you start something new and where earlier projects live.

- **From a script.** Upload a .docx, .txt or .md file. With an AI key it is read and organized into episodes, scenes and a cast, with a title and a short series summary; without one it is split by its scene headings and "Episode" lines. You see the plan, untick anything you do not want, and press "Create project". Nothing is generated or charged. PDF files cannot be read; paste the text instead.
- **Answer a few questions.** Starts a new project and opens the series setup below.
- **Empty project.** One blank scene and no cast.

One project is open at a time. Starting or opening another puts the current one away as a file in the data folder; it stays in the list under "Your projects" with an Open button. Nothing is deleted.

## Setting up a series, step by step

"Series setup" at the top walks through the same things in five steps, and opens by itself on a new, empty project. Along the way it covers the series-wide part of the "Before you generate" checklist, so a new series starts ready:

1. **Your series.** With an AI key set, this is a short interview: it asks one question at a time (what it is about, the lead, the others, the places, the format, the style, how episode 1 opens) and a summary fills in beside it. Say "you decide" to let it choose, and press "Use this and continue" when it looks right; nothing is saved before that. Without a key, or if you prefer, it is a short form: the name, the shape of the video, and a few sentences about the story.
2. **The look.** One camera for the whole series: camera, lens, focal length, depth of field, texture and color grade, or start from a cinema, 1990s film or phone look. A preview shows the lines every clip and still will get. "Camera" at the top changes it later.
3. **Your cast.** People, places and props by name. Names that recur in your story are offered as suggestions. Each person has a Voice box (accent, where they are from, age), which goes into every clip they speak in.
4. **Reference sheets.** Drop all your files at once: a file named after a character (`maya_front.png`) goes to that character, and the rest ask for a name. Say which view each picture shows, or that it is a sheet with several views, and tick what to keep and leave out. Each card says what makes a good reference: a character sheet (front, side, back, a face close-up and height), an empty picture of a place (no people), a prop sheet from several angles. It shows a tick once it has one. "Make it here" draws it with the image model from the card's photos or from what you type in its box, and "or copy a prompt for another tool" copies a prompt with the series look written in.
5. **First episode.** A ready check first: the look, a picture of everyone and everything, and a voice for everyone who speaks, each with a button back to the step that fixes it. Then plan scenes from your story or a script, or go straight to writing scene 1.

Everything is saved as you go, so you can stop at any step. Nothing is generated or charged.

## Short-drama rules behind the AI writing

With an AI key set, the setup questions, scene planning and Refine follow a set of short-drama rules: no cut without new information, nothing static for more than 6 seconds, every line of dialogue kept word for word and split across shots when it is long, reactions shown as something physical, closer framing as a conflict rises, and key actions in three beats (wind-up, action, result). Each shot names its subject, action, camera, light and sound, in one of three treatments: general, high impact, or slow and cinematic. The treatment you choose in setup is saved in the series story and followed from then on.

The rules are in `drama.js`, adapted from LuxReal's open-source short-drama-skills (see `THIRD_PARTY.md`). They are applied inside this app's own prompt layout, so timed shots still set the clip length and can still be edited.

## The writing boxes

The scene prompt, the series story, the script box and the voice-over notes use the TipTap editor in plain-text mode. What you type is exactly what is saved and sent, with no formatting to strip. Recognized names are tinted inside the text (grey when someone is left out of the scene), pasted text keeps its blank lines, and undo covers your typing.

The editor is one bundled file, `public/vendor/richtext.js`, so there is still nothing to install to run the app. To rebuild it after changing `tools/editor/src.js`: run `npm install` and `npm run build` in `tools/editor`. If the file fails to load, the boxes fall back to ordinary text areas.

## Showing only who is in the scene

Above the cast on the right, "This scene" narrows the list to the characters in the scene you have open, and "Everyone" shows the whole cast. Uploads that still need a name always show.

Under it, a line shows what the open scene sends against what MAGI-2 accepts in one clip: 10 photos, 5 videos and 5 audio clips. When a scene goes over, the extra files are left out, the line turns amber, and the characters affected are outlined.

## Starting from a script or an idea

"Start from a script or idea" at the top takes a pasted script, or a .txt, .md or .docx file, and proposes the scenes and the cast. You tick what you want and add it; nothing is generated or charged by importing.

- **A script** is split by its scene headings (INT./EXT., "Scene 3", lines starting with `*`), or by paragraph if it has none. Names are guessed from speaker lines and repeated capitalized words. This works with no extra setup.
- **A one-line idea** is planned into a short film of scenes and a cast. This needs the AI key (see Refine below).
- PDF files cannot be read; copy the text out and paste it.

## Joining scenes together

- **Start where the previous scene ended.** Tick this under a scene's prompt and it opens on the last frame of the take you chose in the scene before, so the two clips join without a jump. The frame is captured automatically when you choose a take. If the earlier scene has no chosen take, generation is blocked before anything is spent. Character photos are not sent with a continuing scene, because Sand.ai does not allow a start frame and reference photos together.
- **The timeline along the bottom** shows the current episode's scenes sized by length, each with its video once generated. "Play all" plays them in order in a small preview, with a playhead moving across the timeline; it starts from the scene you have selected. The preview sits inside the timeline bar, so it never covers the scene or the characters. It uses the take you chose for each scene, or the newest finished take if you have not chosen yet. A scene with no video shows a brief card so you can see the gap. Click any scene on the timeline to jump to it. A tick marks a chosen take, and a bar on the left edge marks a scene that continues from the one before.
- **Watch & download** plays the chosen takes in order and downloads them: a ZIP of the clips numbered in order with your voice-over notes, or one joined video when ffmpeg is available on the server.

## Editing shots

When a prompt has timed shots, "Edit shots" lists them as rows you can reorder, retime, add or remove. Times are recalculated so they follow one another, and the clip length follows the total. Any change the app makes to a prompt (Refine, outlines, shots, going back to a take) can be undone with "Undo last change".

## Setting up references the way the guide asks

Sand.ai's prompt guide asks for three things for each reference, and the app is built around them:

1. **Name the subject, and use the same name every time.** That is the name on each card.
2. **Say what to keep.** Face, hairstyle, clothing, shoes, accessories and body proportions for a person; layout and furniture for a place; shape, color and markings for a prop.
3. **Say what to leave out**, such as the pose, background and layout of the reference picture, so the scene is free to stage its own.

Open "details" on a character to tick these. Ticking rewrites the note in the guide's wording ("Keep the face and clothing. Leave out the pose and background."), and a line under each card shows what is still missing: a file, what to keep, what to leave out, and a label for each view. You can also type the note yourself.

The guide says to tell people apart by position when they share a picture ("on the left", "on the right"), which is what the view label is for. It does not mention character sheets or how many angles to use. As a convenience, a file's view label can be set to "a sheet showing several views; use the design only, not the layout", which follows the guide's advice to leave out a reference's layout.

## What the app does for you

- **Writes the reference notes.** When a scene is sent, each photo is numbered in the order its character first appears and gets a line like `@Image1: NeNe. Keep the face, hair and build.`, the form Sand.ai's prompt guide recommends. "See exactly what is sent" shows the final text and files.
- **Keeps the length and the prompt in step.** If the prompt has timed shots, the clip length follows them as you type.
- **Asks when something is unclear.** If you write a short name that could mean two characters, or a name it does not know, it asks once.
- **Reminds without nagging.** A character with no photo is described in words only; the scene shows an "Add a photo" button rather than a warning.
- **Never spends without a yes.** Every generation goes through the confirmation, and a request is sent once and never retried automatically.

## Refine: two engines

- **Built-in (no setup).** Arranges your sentences into timed shots and adds the standard sections. It reorganizes; it does not rewrite.
- **AI rewrite (optional).** Put an OpenRouter key after `OPENROUTER_API_KEY=` in `.env` and restart (an Anthropic key after `ANTHROPIC_API_KEY=` works too; `AI_MODEL` changes the model). Refine then asks an AI model to write a full prompt in the guide's structure, using only what you described and your characters' exact names. Select part of a prompt first to refine only that part. The same key powers the series setup questions and lets "Start from a script or idea" plan a film from one sentence. Each use costs a small amount on that account. Read the result before accepting it.

## Advanced

The "Advanced" button reveals the rest:

- Per scene, under "More for this scene": episode, input type, sound, Sand.ai's own prompt rewriting (turn it off to send a timed prompt exactly as written), seed, outlines, camera and look choices (shot size, angle, movement, lens, style, color; only what you pick is added to the prompt), a note per character for this scene only (such as an outfit), start and end pictures, and voice-over notes for your edit.
- In the scene list: tick several scenes to change or generate them together; duplicate and reorder.
- At the top: clip shape, batch pricing ($0.05 per second, slower, no guaranteed finish time) and editable prices.
- On takes: what was sent, compared line by line with the take before; download; remove; seed.
- "Edit details" on the right: other names a character goes by, what to keep, a label for each view (front, side, back), and sharing one picture between two people ("on the left", "on the right").

Limits, from Sand.ai's guide: clips are 4 to 30 seconds; a prompt can be 20,000 characters; photos are PNG, JPEG or WebP under 30 MB and 16 megapixels; video references are MP4 or MOV, audio WAV or MP3, each 2 to 30 seconds; a scene can carry 10 photos, 5 videos and 5 audio clips. A scene with a start picture cannot also send character photos.

## Costs

Prices default to Sand.ai's published $0.08 per second. The top bar shows the total length, the cost to generate everything once, and what finished takes have cost. These are estimates; your Sand.ai console is the record of charges.

## Putting it online (Railway or similar)

The app can run on a host so you can use it from anywhere. Online, it always requires a password:

- Set `APP_PASSWORD` (8 characters or more). The server refuses to start online without it, because anyone who reaches the app can spend money with your Sand.ai key.
- Set `SAND_API_KEY`, and `OPENROUTER_API_KEY` if you use the AI writing, in the host's Variables. Never put keys in the code or the repository.
- Set `DATA_DIR` to a persistent volume (for example `/data`), or your project, uploads and videos are lost on every redeploy.
- On Railway the public address is allowed automatically. On other hosts set `ALLOWED_HOSTS` to your domain.

Sign-in lasts 14 days, the cookie is HTTP-only, and repeated wrong passwords are slowed down. There is one shared password, not separate accounts. "Sign out" is at the top of the page.

## Where things are kept

- `data/project.json`: the project that is open. Projects you have put away are dated files beside it (`project-archived-….json`), listed under "Projects".
- `data/uploads/`: your photos and clips. Each is uploaded to Sand.ai once, the first time a scene uses it.
- `data/videos/`: finished takes, saved as soon as they are ready.

Your keys stay in `.env` (or the host's Variables) and are never sent to the browser. On your own computer the server only listens locally and needs no password. A project from an earlier version is converted automatically.

## Not yet tested against the live services

The Sand.ai requests follow its documentation as of December 2026 and were tested against a stand-in server. Generate one short scene first. The least certain parts are uploading video and audio references and the seed reported on a finished take. The AI writing (setup questions, planning, Refine) was run for real through OpenRouter.
