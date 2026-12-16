'use strict';
// Short-drama craft rules for the app's AI writing: how a script becomes shots, how dialogue and action
// scenes are cut, and how a shot is described for a video model.
//
// Adapted and condensed into English from "short-drama-skills" by LuxReal (MIT licensed; see THIRD_PARTY.md):
// 01 general narrative breakdown, 02 emotional scenes, 03 action scenes, and the three prompt-polishing
// styles (05 general, 06 high impact, 07 slow and cinematic). The rules are applied inside this app's own
// prompt layout (timed shots under [Timeline]) rather than the source's per-shot field layout, because the
// app reads the timed shots to set clip length and to let you edit them.

// 01: turning story into shots.
const SHOTS = `Shot rules (vertical short drama, fast narrative pacing):
- Do not cut unless the new shot adds new information: plot progress, a new detail of the place, or stronger emotion. Otherwise let the shot continue.
- Empty, transition and establishing shots take at most 20% of the time. Cut those first when short of time.
- A change of place or a jump in time always starts a new shot. So does a change in who holds the upper hand.
- An important action is three beats: the motive or wind-up, the action, the result or reaction. Cut on the movement, not after it.
- No more than two people in a frame; split bigger groups into single close-ups or two-person medium shots.
- A sudden change of feeling cuts to a close-up. A gradual one moves closer step by step instead of cutting abruptly.
- In dialogue, go speaker, listener, speaker. The listener's reaction often matters more than the speaker.
- Nothing static stays on screen longer than 6 seconds, and no shot runs longer than 12 seconds (15 for action). A line longer than about 8 seconds is split across several shots, each with its own picture: the speaker, the listener's reaction, a close-up of an object the line mentions, the speaker doing something while talking.
- Keep every line of dialogue word for word, in order. Never shorten, merge, reword, reorder or translate it; split it across shots instead.
- Turn feelings into something a camera can see ("anxious" becomes fingers picking at a coat hem until the nails pale). No abstract analysis words.
- Do not skip steps in a physical action: if someone goes from one state to another, show how. Do not change location on your own.
- Any object that drives the plot gets its own close-up.
- Time a shot by what is in it: a spoken line takes its natural speaking time plus a second (faster in an argument, slower for an intimate or final line); a small or routine action about 2 seconds; a complex continuous action about 4; a strong emotional reaction about 3; an empty or still shot about 2; slow motion 3 to 4. When a shot has both a line and an action, use the longer.`;

// 02: confession, argument, interrogation, negotiation.
const DIALOGUE = `For a dialogue-driven confrontation (argument, confession, interrogation, negotiation):
- Dialogue is a contest over who has power, who knows what, and who controls the feeling in the room. Cut when that shifts: someone gains the advantage, a hidden fact comes out, a relationship is redefined.
- One shot carries one point: one fact, one attitude, one accusation, one question, or one decision. A line with several points is split.
- Whoever is gaining power is shot from slightly below in close-up; whoever is losing it from slightly above, on their reaction.
- Always show the reaction to a blow (being exposed, humiliated, betrayed, hit with news), as something physical: knuckles whitening, breath held, eyes flicking away. Never "looks at them blankly".
- Use a physical break as a cut point: pouring water, standing, turning away, stepping back, producing an object.
- As the conflict rises, move closer: medium shot, over the shoulder, close, close-up, extreme close-up at the peak. Never stay in a medium shot at the climax.
- Do not repeat the same size, height and angle twice in a row, do not let three lines pass without a cut, and do not use an empty shot in place of a reaction.
- Keep to who the characters are: someone ill, injured or weak moves and breathes like it.
- Pace: ordinary exchange 3 to 5 seconds a shot; a fast argument 2 to 4; an emotional peak about 3; a slow change of feeling 6 to 8.`;

// 03: fights, chases, bursts of action.
const ACTION = `For an action passage (fight, chase, a sudden burst):
- Ordinary moves can share one shot with continuous movement. A key move (the first strike, a reversal, the finishing blow, a weapon or trump card revealed) gets its own shot in three beats: wind-up, strike, result.
- Cut while the movement is still travelling (the blade half raised, then half way down), never after it lands.
- Every hit has a physical result on screen: a body thrown back, something breaking. A heavy hit gets a close-up of whoever took it. An injury in the script is shown (blood through fingers, a stain spreading), not implied by a face.
- A run, jump or roll is one moving, tracking shot from start to arrival, unless the distance is huge or the landing matters.
- Layer the rhythm: slow, fast, faster, a sudden stop, then another burst. Put a two-second standoff between exchanges.
- Nobody stands still trading lines for more than 5 seconds in a fight: they talk while moving, blocking or throwing.
- With three or more fighters, follow one line of action at a time.
- When one side is being overpowered, the camera drops below the aggressor or rises above the victim; never level.
- The final blow may be slow motion (3 to 4 seconds) and is longer than an ordinary move. Give a reaction shot to the person hit or to someone watching.`;

// 05, 06, 07: how each shot is written.
const POLISH = `How to write each shot. Give, in plain sentences in this order:
- Subject: the character's name, then their action, expression and what they do with any object, as one flowing sentence joined by commas. Never a pronoun or "same as above". A second person follows in the same form.
- Place and time, only in the first shot or when it changes, in a few words.
- The core action, in vivid, visual verbs that show the tension of the moment.
- Any dialogue exactly as written, as SPEAKER (delivery): "line".
- Camera: shot size, a specific angle (eye level, low, high, over a named character's shoulder, point of view) and movement or pace (slow push, quick cut, tracking, handheld, locked off).
- Light and colour, only when it carries the mood.
- Moving details and sound: rain, dust, a curtain, breaking glass, and whether the sound of the next shot starts early or this one's carries over.
Choose the treatment that fits the scene, or the one the series notes ask for:
- General: clear and neutral, filmable, not literary.
- High impact (action peaks, and the first three seconds of an episode): the most forceful moment in strong verbs ("kicks the door in, splinters flying", not "opens the door"), low and high angles, tilted frames, whip pans, snap zooms, hard contrast with backlight or sidelight, and physical detail that adds force (a coat snapping, glass shattering, dust rising).
- Slow and cinematic (inner monologue, quiet emotional beats): restraint and small reactions (a breath, a jaw tightening, fingertips closing), slow pushes, long still shots, long lenses, soft backlight, haze or film grain, gentle ambient sound. Shots of 2 to 8 seconds. An empty shot is allowed only when it does a job: showing how closed-in or cold a place is, an object that carries the unspoken, or a pause for the feeling to land. No violence on screen; show its emotional cost instead.`;

module.exports = { SHOTS, DIALOGUE, ACTION, POLISH };
