'use strict';
// Turns a script, or a one-line idea, into a proposed cast and list of scenes. Nothing is added to the
// project until the page shows the proposal and the user accepts it.
// A script can be split by built-in rules. An idea needs the AI model (OPENROUTER_API_KEY or ANTHROPIC_API_KEY).
const zlib = require('zlib');
const SH = require('./public/shared.js');
const llm = require('./llm.js');
const DRAMA = require('./drama.js');

// ----- reading a .docx (a zip of XML) without any dependencies -----
function docxText(buf) {
  let eocd = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('That file is not a Word document this app can read. Save it as .docx or paste the text.');
  let p = buf.readUInt32LE(eocd + 16); const n = buf.readUInt16LE(eocd + 10);
  for (let i = 0; i < n && buf.readUInt32LE(p) === 0x02014b50; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString('utf8');
    if (name === 'word/document.xml') {
      const ds = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), raw = buf.slice(ds, ds + csize);
      const xml = (method === 0 ? raw : zlib.inflateRawSync(raw, { maxOutputLength: 40 * 1024 * 1024 })).toString('utf8');
      return xml.replace(/<w:tab\b[^>]*\/>/g, '\t').replace(/<w:br\b[^>]*\/>/g, '\n').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/\n{3,}/g, '\n\n').trim();
    }
    p += 46 + nlen + elen + clen;
  }
  throw new Error('No text was found in that Word document.');
}

// ----- built-in rules: split a script into scenes and find who is in it -----
const HEADING = /^\s*(?:#{1,3}\s+.+|\*+\s*\S.*|(?:INT\.?|EXT\.?|INT\.?\/EXT\.?|EST\.?)[\s.].*|(?:scene|sc\.?)\s*\d+\b.*|\d+\.\s+[A-Z].{0,60})\s*$/i;
const EPISODE = /^\s*(?:#{1,3}\s*)?(?:episode|ep\.?|part)\s*(\d+)\b/i;
const NOT_NAME = /^(INT|EXT|EST|CUT|FADE|DISSOLVE|SMASH|MATCH|VO|V\.O|O\.S|OS|SFX|CONT|CONTINUED|THE|END|TITLE|SUPER|MONTAGE|LATER|DAY|NIGHT|SCENE|EPISODE|NARRATOR|ALL|TRANSITION|PAUSE|SOUND|HOLD|BEAT|ANGLE|CLOSE|WIDE|POV|INSERT|BACK|OFFICER)$/i;
const title = (x) => x.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
function splitScript(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n'), scenes = []; let ep = 1, cur = null, sawHeading = false;
  const push = () => { if (cur && cur.body.join('\n').trim()) scenes.push(cur); cur = null; };
  for (const line of lines) {
    const e = EPISODE.exec(line); if (e) { push(); ep = Number(e[1]) || ep; continue; }
    if (HEADING.test(line) && line.trim().length <= 90) { push(); sawHeading = true; const txt = line.replace(/^[\s#*]+|[\s*]+$/g, '').replace(/^scene\s*[:\-]?\s*/i, '');
      // A starred line such as "*scene walking on the red carpet" is both the heading and the description.
      cur = { name: txt.slice(0, 60) || null, episode: ep, body: /^\s*\*/.test(line) && txt ? [txt.charAt(0).toUpperCase() + txt.slice(1) + (/[.!?]$/.test(txt) ? '' : '.')] : [] }; continue; }
    if (!cur) cur = { name: null, episode: ep, body: [] };
    cur.body.push(line);
  }
  push();
  let out = scenes;
  if (!sawHeading) { // no headings: treat each paragraph as a scene
    out = []; for (const sc of scenes) for (const para of sc.body.join('\n').split(/\n\s*\n/)) if (para.trim()) out.push({ name: null, episode: sc.episode, body: [para.trim()] });
  }
  return out.slice(0, 80).map((sc, i) => {
    const prompt = sc.body.join('\n').replace(/\n{3,}/g, '\n\n').trim(), words = prompt.split(/\s+/).filter(Boolean).length;
    return { name: sc.name || prompt.split(/\s+/).slice(0, 6).join(' ').replace(/[.,;:]+$/, '') || `Scene ${i + 1}`, episode: sc.episode, seconds: Math.max(5, Math.min(15, Math.round(words / 2.5))), prompt };
  });
}
function findCast(text) {
  const t = String(text), count = {}, add = (raw, w) => { const k = raw.trim().replace(/\s+/g, ' '); if (k.length < 2 || k.length > 30 || k.split(' ').some((w) => NOT_NAME.test(w.replace(/[^A-Za-z]/g, '')))) return; count[k.toLowerCase()] = count[k.toLowerCase()] || { name: k, n: 0 }; count[k.toLowerCase()].n += w; };
  let m; const cue = /^[ \t]*([A-Z][A-Za-z.' -]{1,28}?)[ \t]*(?:\([^)\n]*\))?[ \t]*(?:[:—-]|\n[ \t]*[^\n])/gm; // "NAME:" , "Name — note", or a cue line above dialogue
  while ((m = cue.exec(t))) { const k = m[1].trim(); if (/^[A-Z][A-Z .'-]+$/.test(k) || /[:—]/.test(m[0].slice(m[1].length, m[1].length + 3))) add(k, 2); }
  const mid = /(?<=[a-z,;:] )([A-Z][a-z]+(?:[A-Z][a-z]+)?)(?![A-Za-z])/g; while ((m = mid.exec(t))) add(m[1], 1);
  // Names that mostly start sentences ("NeNe laughs.") count too, unless they are ordinary sentence openers.
  const COMMON = /^(The|A|An|He|She|They|It|We|You|I|His|Her|Their|Then|Later|Now|When|While|After|Before|As|At|In|On|No|Yes|And|But|So|If|This|That|These|Those|There|Here|One|Two|Three|Loud|Close|Cut|Hold|Sound|Pause|Still|Turns|Everybody|Nobody|Well|What|Who|Why|How|With|From|For|Not|Just|Only|Open|Use|Bring|Transition|Camera|Medium|Wide)$/;
  const startRe = /(?:^|[.!?]["')\]]?\s+|\n\s*)([A-Z][a-z]+(?:[A-Z][a-z]+)?)(?![A-Za-z])/g; while ((m = startRe.exec(t))) if (!COMMON.test(m[1])) add(m[1], 1);
  const seen = (k) => { const m2 = new RegExp('(?<![A-Za-z])(' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])', 'gi'); let x, best = null; while ((x = m2.exec(t))) if (x[1] !== x[1].toUpperCase()) { best = x[1]; break; } return best; };
  return Object.values(count).filter((c) => c.n >= 2 && c.name.split(' ').length <= 3).sort((a, b) => b.n - a.n).slice(0, 12)
    .map((c) => ({ name: /^[A-Z .'-]+$/.test(c.name) ? (seen(c.name) || title(c.name)) : c.name, kind: 'person', note: SH.KINDS.person[1] }));
}

// ----- AI planning -----
const SYSTEM = `You plan short video scenes for the MAGI-2 video model. Reply with JSON only, no prose and no code fences, in exactly this shape:
{"title":"","summary":"","characters":[{"name":"","kind":"person|place|prop","note":""}],"scenes":[{"name":"","episode":1,"seconds":8,"prompt":""}]}

Rules:
- "characters" lists every recurring person, place and prop that should look the same across scenes. "name" is how prompts call it (short, e.g. "NeNe", "the condo"). "note" says what to keep, e.g. "Keep the face, hair and build."
- Each scene is one clip of 4 to 15 whole seconds. "name" is a short title. "prompt" describes what happens in plain, filmable sentences using the characters' exact names, with any dialogue as SPEAKER (delivery): "line".
- Use at most 40 scenes.
- "title" is the title of the series or film, taken from the text if it has one. "summary" is a short series bible in plain sentences: the premise and genre, a line starting "Treatment:" with the pace and visual style the writing suggests, and one line per main character with what they want.
- A scene is one continuous stretch in one place and time, made of a few shots. Write its "prompt" as those shots in order, a sentence or two each, and set "seconds" to the total of their times.

Decide the shots with these short-drama rules:

${DRAMA.SHOTS}

${DRAMA.DIALOGUE}

${DRAMA.ACTION}`;
async function aiPlan(text, mode, ratio, story) {
  const notes = String(story || '').trim() && String(story).trim() !== String(text).trim() ? `\n\nSeries notes (tone, style and treatment to follow):\n${String(story).trim().slice(0, 3000)}` : '';
  const ask = mode === 'idea'
    ? `Turn this idea into a short film of 6 to 12 scenes with a clear beginning, turn and ending. Open on a hook in the first three seconds, and end on a turn that makes people want the next episode. Invent only what the idea needs.\n\nAspect ratio: ${ratio}${notes}\n\nIdea:\n${text}`
    : `Split this script into scenes faithfully. Do not invent events, characters or dialogue, and keep every quoted line word for word. Keep its episode numbers if it has them.\n\nAspect ratio: ${ratio}${notes}\nScript:\n${text}`;
  let raw; try { raw = await llm.chat({ system: SYSTEM, messages: [{ role: 'user', content: ask }], maxTokens: 8000, what: 'AI planning' }); }
  catch (e) { if (e.refused) throw new Error('The AI model declined to plan this. You can still paste a script and split it with the built-in rules.'); throw e; }
  const j = llm.json(raw); if (!j) throw new Error('The AI model replied in a form this app could not read. Try again.');
  return clean(j);
}
function clean(j) {
  const characters = (Array.isArray(j.characters) ? j.characters : []).filter((c) => c && String(c.name || '').trim()).slice(0, 30)
    .map((c) => { const kind = SH.KINDS[c.kind] ? c.kind : 'person'; return { name: String(c.name).trim().slice(0, 80), kind, note: String(c.note || SH.KINDS[kind][1]).slice(0, 400) }; });
  const scenes = (Array.isArray(j.scenes) ? j.scenes : []).filter((s) => s && String(s.prompt || '').trim()).slice(0, 80)
    .map((s, i) => ({ name: String(s.name || `Scene ${i + 1}`).slice(0, 80), episode: Math.max(1, Math.floor(Number(s.episode)) || 1), seconds: Math.max(4, Math.min(30, Math.round(Number(s.seconds)) || 8)), prompt: String(s.prompt).trim() }));
  return { characters, scenes, title: String(j.title || '').trim().slice(0, 200), summary: String(j.summary || '').trim().slice(0, 8000) };
}
async function plan(text, mode, project) {
  text = String(text || '').trim(); if (text.length < 8) throw new Error('Paste a script, or type a sentence about the film you want.');
  if (text.length > 120000) throw new Error('That is too long to plan in one go. Paste one episode at a time.');
  if (llm.available()) return Object.assign({ engine: 'ai' }, await aiPlan(text, mode, project.aspectRatio, project.story));
  if (mode === 'idea') throw new Error('Planning a film from an idea needs the AI model. Add OPENROUTER_API_KEY to your settings, or paste a full script and it will be split into scenes without it.');
  return Object.assign({ engine: 'builtin' }, clean({ characters: findCast(text), scenes: splitScript(text) }));
}
module.exports = { plan, splitScript, findCast, docxText };
