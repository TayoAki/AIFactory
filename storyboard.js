'use strict';
// The storyboard: panels (one per shot), still frames made from the same references the video will use, and an
// automatic review of every finished take. Stills and reviews go through OpenRouter (OPENROUTER_API_KEY);
// drafting panels uses whichever AI key is set, or built-in rules.
const fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto'), { execFile } = require('child_process');
const SH = require('./public/shared.js');
const llm = require('./llm.js');
const DRAMA = require('./drama.js');

const STILL_MODEL = () => process.env.STILL_MODEL || 'google/gemini-3.1-flash-image';
const REVIEW_MODEL = () => process.env.REVIEW_MODEL || 'google/gemini-4-neon';
const hasRouter = () => !!process.env.OPENROUTER_API_KEY;
const run = (cmd, args, opts) => new Promise((ok, bad) => execFile(cmd, args, Object.assign({ maxBuffer: 64 * 1024 * 1024 }, opts || {}), (e, out, err) => (e ? bad(new Error(String(err || e.message).slice(-300))) : ok(out))));
const norm = (x) => String(x || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();

async function router(body, what) {
  if (!hasRouter()) throw new Error(`${what} needs an OpenRouter key. Add OPENROUTER_API_KEY to your settings.`);
  const r = await fetch((process.env.OPENROUTER_API_BASE || 'https://openrouter.ai/api/v1').replace(/\/$/, '') + '/chat/completions', {
    method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENROUTER_API_KEY, 'content-type': 'application/json', 'X-Title': 'Scene Grid' }, body: JSON.stringify(Object.assign({ usage: { include: true } }, body)) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`The ${what} request failed (${r.status}). ${(j.error && (j.error.message || j.error.code)) || ''}`.trim());
  const m = ((j.choices || [])[0] || {}).message || {};
  if (m.refusal) throw new Error(`The model declined this ${what} request.`);
  return { message: m, cost: Number(j.usage && j.usage.cost) || 0 };
}

async function routerBalance() { // what is left: the account's credits, or the key's own limit if that is lower
  const base = (process.env.OPENROUTER_API_BASE || 'https://openrouter.ai/api/v1').replace(/\/$/, ''), h = { Authorization: 'Bearer ' + process.env.OPENROUTER_API_KEY };
  const get = async (u) => { const r = await fetch(base + u, { headers: h, signal: AbortSignal.timeout(8000) }); return r.ok ? (await r.json()).data || {} : null; };
  const [c, k] = await Promise.all([get('/credits').catch(() => null), get('/key').catch(() => null)]);
  const vals = [];
  if (c && c.total_credits != null) vals.push(Number(c.total_credits) - Number(c.total_usage || 0));
  if (k && k.limit_remaining != null) vals.push(Number(k.limit_remaining));
  return vals.length ? +Math.min(...vals).toFixed(2) : null;
}

// ---------- panels ----------
const SIZES = SH.LOOK.size[1], ANGLES = SH.LOOK.angle[1], MOVES = SH.LOOK.move[1];
function sizeFrom(text) {
  const t = String(text || '').toLowerCase();
  if (/extreme close/.test(t)) return 'Extreme close-up'; if (/medium close/.test(t)) return 'Medium close-up'; if (/close-?up|insert/.test(t)) return 'Close-up';
  if (/extreme wide|establishing/.test(t)) return 'Extreme wide shot'; if (/wide/.test(t)) return 'Wide shot'; if (/medium|two-shot/.test(t)) return 'Medium shot'; return '';
}
const angleFrom = (t) => { t = String(t || '').toLowerCase(); return /over[- ]the[- ]shoulder|over .{1,20} shoulder/.test(t) ? 'Over the shoulder' : /low angle|from (slightly )?below/.test(t) ? 'Low angle' : /high angle|from (slightly )?above/.test(t) ? 'High angle' : /\bpov\b|point of view/.test(t) ? 'Point of view' : ''; };
const moveFrom = (t) => { t = String(t || '').toLowerCase(); return /push(es)? in|push-in/.test(t) ? 'Slow push in' : /handheld/.test(t) ? 'Handheld' : /track/.test(t) ? 'Tracking' : /pull(s)? back/.test(t) ? 'Pull back' : /\bpan/.test(t) ? 'Pan' : /locked|static/.test(t) ? 'Locked off' : ''; };
const LINE_RE = /\b([A-Z][A-Z0-9 .'’-]{1,30}?)(?:\s*\(([^)]{0,80})\))?:\s*["“]([^"”]+)["”]/g;
function splitLines(text) {
  const dialogue = []; let m; LINE_RE.lastIndex = 0;
  while ((m = LINE_RE.exec(text))) dialogue.push({ who: m[1].trim(), how: (m[2] || '').trim(), line: m[3].trim() });
  return { dialogue, action: text.replace(LINE_RE, ' ').replace(/\s+([.,;])/g, '$1').replace(/\s{2,}/g, ' ').trim() };
}
// Built-in rules: timed segments, "Shot 1 (3s):" markers, or "(2 seconds)" after each beat; else the whole scene is one panel.
function builtinPanels(scene) {
  const text = String(scene.prompt || '').trim(), d = Number(scene.duration) || 5; let parts = [];
  const timed = SH.splitShots(text);
  if (timed) parts = timed.shots.map((s) => ({ seconds: s.seconds, text: s.text }));
  else if (/Shot\s*\d+\s*(\([^)]*\))?\s*:/i.test(text)) {
    const re = /Shot\s*\d+\s*(?:\((\d+(?:\.\d+)?)\s*s(?:ec(?:onds?)?)?\))?\s*:/gi, marks = []; let m;
    while ((m = re.exec(text))) marks.push({ at: m.index, end: m.index + m[0].length, secs: m[1] ? +m[1] : null });
    parts = marks.map((k, i) => ({ seconds: k.secs, text: text.slice(k.end, i + 1 < marks.length ? marks[i + 1].at : text.length).trim() }));
    const head = text.slice(0, marks[0].at).trim(); if (head && parts[0]) parts[0].text = head + ' ' + parts[0].text;
  } else if (/\(\d+(?:\.\d+)? seconds?\)/i.test(text)) {
    const re = /\((\d+(?:\.\d+)?) seconds?\)\.?/gi; let last = 0, m;
    while ((m = re.exec(text))) { parts.push({ seconds: +m[1], text: text.slice(last, m.index).trim() }); last = m.index + m[0].length; }
    const tail = text.slice(last).trim(); if (tail && parts.length) parts[parts.length - 1].text += ' ' + tail;
  } else parts = [{ seconds: d, text }];
  const known = parts.filter((p) => p.seconds).reduce((n, p) => n + p.seconds, 0), unknown = parts.filter((p) => !p.seconds).length;
  parts.forEach((p) => { if (!p.seconds) p.seconds = Math.max(1, (d - known) / Math.max(1, unknown)); });
  return parts.filter((p) => p.text).map((p) => { const { dialogue, action } = splitLines(p.text); return { seconds: Math.round(p.seconds * 2) / 2, size: sizeFrom(p.text), angle: angleFrom(p.text), move: moveFrom(p.text), action, dialogue, sound: '', onscreen: '' }; });
}
const PANEL_SYSTEM = `You storyboard one scene of a vertical short drama for the MAGI-2 video model. Reply with JSON only, no prose and no code fences:
{"overview":"","panels":[{"seconds":3,"size":"","angle":"","move":"","action":"","dialogue":[{"who":"","how":"","line":""}],"sound":"","onscreen":""}]}

- One panel per shot, in order. "seconds" is a multiple of 0.5. The panels must add up to exactly the clip length given.
- "size" is one of: ${SIZES.join(', ')}. "angle" is one of: ${ANGLES.join(', ')}, or "". "move" is one of: ${MOVES.join(', ')}, or "".
- "action" is what the camera sees in this shot, in one or two plain sentences: the subject's name, then their action, expression and what they do with any object. No dialogue in "action".
- "dialogue" holds every line spoken in this shot. "who" is the speaker in capitals as the script writes it (NENE, MARCUS, NENE (V.O.) becomes who "NENE", how "V.O."). "how" is the delivery, a few words. "line" is word for word from the scene, never shortened, merged or reworded. A long line may be split across two panels at a sentence break.
- "sound" is a sound effect at this shot, or "". "onscreen" is exact text visible in the frame (a note, a title card), or "".
- "overview" is one or two sentences: who does what, where, and how it ends.
- Use the cast names exactly as given. Keep every event of the scene; do not add events, characters or lines.

Decide the shots with these short-drama rules:
${DRAMA.SHOTS}

${DRAMA.DIALOGUE}

${DRAMA.ACTION}`;
function cleanPanel(p, uid) {
  const text = (x, n) => (typeof x === 'string' ? x : '').replace(/\s+/g, ' ').trim().slice(0, n);
  const pickFrom = (x, list) => (list.includes(x) ? x : '');
  return { id: typeof p.id === 'string' && /^p_\w+$/.test(p.id) ? p.id : uid('p_'), seconds: Math.max(0.5, Math.min(15, Math.round((Number(p.seconds) || 2) * 2) / 2)),
    size: pickFrom(p.size, SIZES), angle: pickFrom(p.angle, ANGLES), move: pickFrom(p.move, MOVES), action: text(p.action, 1500),
    dialogue: (Array.isArray(p.dialogue) ? p.dialogue : []).filter((x) => x && text(x.line, 600)).slice(0, 8).map((x) => ({ who: text(x.who, 40).toUpperCase(), how: text(x.how, 60), line: text(x.line, 600) })),
    sound: text(p.sound, 300), onscreen: text(p.onscreen, 200), still: typeof p.still === 'string' ? p.still : null, approved: !!p.approved, stills: Array.isArray(p.stills) ? p.stills.filter((x) => typeof x === 'string').slice(-8) : [] };
}
// Lines quoted in the scene that the panels lost (compared loosely, so punctuation and dashes do not count).
function lostLines(scene, panels) {
  const have = norm(panels.map((p) => p.dialogue.map((x) => x.line).join(' ') + ' ' + p.onscreen).join(' ')).replace(/[^a-z0-9' ]/g, '');
  return (String(scene.prompt || '').match(/["“][^"”]{6,}["”]/g) || []).map((q) => q.slice(1, -1)).filter((q) => !have.includes(norm(q).replace(/[^a-z0-9' ]/g, '')));
}
async function draftPanels(scene, project, uid) {
  if (!String(scene.prompt || '').trim()) throw new Error('This scene has no description to storyboard yet.');
  let out = null, engine = 'builtin';
  if (llm.available()) {
    const cast = Object.values(project.subjects).filter((u) => u.named).map((u) => `- ${u.name} (${(SH.KINDS[u.kind] || ['reference'])[0].toLowerCase()})`).join('\n') || '(none)';
    const same = SH.cameraLines(scene, project).concat(SH.continuityLines(scene, project));
    const ask = `Clip length: ${Number(scene.duration)} seconds\nAspect ratio: ${project.aspectRatio}\nCast:\n${cast}${same.length ? '\n\nWhat stays the same in this sequence (shots must agree with it):\n' + same.join('\n') : ''}${String(project.story || '').trim() ? '\n\nSeries notes (tone and treatment):\n' + String(project.story).trim().slice(0, 2500) : ''}\n\nScene:\n${scene.prompt}`;
    try {
      const j = llm.json(await llm.chat({ system: PANEL_SYSTEM, messages: [{ role: 'user', content: ask }], maxTokens: 6000, what: 'storyboard' }));
      if (j && Array.isArray(j.panels) && j.panels.length) { out = { overview: String(j.overview || '').trim().slice(0, 600), panels: j.panels }; engine = 'ai'; }
    } catch (e) { if (!/declined/.test(e.message)) throw e; }
  }
  if (!out) out = { overview: '', panels: builtinPanels(scene) };
  const panels = out.panels.slice(0, 20).map((p) => cleanPanel(p, uid));
  return { engine, overview: out.overview, panels, lost: lostLines(scene, panels) };
}

// ---------- stills ----------
async function imagePart(file, mime) {
  let buf, type = mime || 'image/jpeg';
  try { buf = await run('ffmpeg', ['-v', 'error', '-i', file, '-vf', "scale='if(gt(iw,ih),min(1024,iw),-2)':'if(gt(iw,ih),-2,min(1024,ih))'", '-frames:v', '1', '-q:v', '4', '-f', 'image2', '-c:v', 'mjpeg', 'pipe:1'], { encoding: 'buffer' }); type = 'image/jpeg'; }
  catch (e) { buf = await fsp.readFile(file); }
  return { type: 'image_url', image_url: { url: `data:${type};base64,${Buffer.from(buf).toString('base64')}` } };
}
// The references a still is drawn from: the sequence's place, then everyone and everything the panel names, then the
// approved frame just before it in the same scene or sequence, so neighbouring frames match.
function stillRefs(scene, panel, project) {
  const subs = project.subjects, q = SH.seqOf(scene, project), text = [panel.action, panel.dialogue.map((d) => d.who + ' ' + d.line).join(' '), panel.onscreen].join(' ');
  const named = []; SH.spans(text, project).forEach((sp) => { if (!named.includes(sp.sid)) named.push(sp.sid); });
  panel.dialogue.forEach((d) => { const sid = Object.keys(subs).find((id) => subs[id].named && SH.forms(subs[id]).includes(d.who.toLowerCase())); if (sid && !named.includes(sid)) named.push(sid); });
  // the sequence's version of a subject wins (baby Bryson in the apartment, not Bryson at five); on a board, its own slots do
  const seqRefs = scene.board ? [scene.setSid, ...(scene.chars || []).map((c) => c && c.sid)].filter((id) => id && subs[id]) : q ? q.refs.filter((id) => subs[id]) : [];
  const group = (id) => subs[id].group || subs[id].name;
  const fromNamed = named.filter((id) => subs[id] && subs[id].kind !== 'place' && !seqRefs.some((r) => r !== id && subs[r].kind === subs[id].kind && group(r) === group(id))); // a look in a slot stands in for the same character
  const ids = scene.board ? [...seqRefs, ...fromNamed] : [...seqRefs.filter((id) => subs[id].kind === 'place'), ...fromNamed];
  const order = { place: 0, person: 1, prop: 2 }; const list = [...new Set(ids)].filter((id) => SH.subjectMedia(project, id).some((m) => project.media[m.id].kind === 'image')).sort((a, b) => (order[subs[a].kind] ?? 3) - (order[subs[b].kind] ?? 3)).slice(0, 6);
  // the frame before: earlier approved panel in this scene, else the last approved panel of the previous scene in the sequence
  let prev = null; const i = scene.panels.indexOf(panel);
  for (let k = i - 1; k >= 0 && !prev; k--) if (scene.panels[k].approved && scene.panels[k].still && project.media[scene.panels[k].still]) prev = scene.panels[k].still;
  if (!prev && scene.sequence) { const all = project.scenes, at = all.indexOf(scene); for (let k = at - 1; k >= 0 && !prev; k--) { if (all[k].sequence !== scene.sequence) break; const ps = (all[k].panels || []).filter((p) => p.approved && p.still && project.media[p.still]); if (ps.length) prev = ps[ps.length - 1].still; } }
  const extra = scene.board && scene.setMedia && project.media[scene.setMedia] && !(scene.setSid && subs[scene.setSid]) ? [scene.setMedia] : []; // a set picture dropped in from the library
  return { ids: list, prev, extra };
}
function stillPrompt(scene, panel, project, refs) {
  const subs = project.subjects, looks = SH.looksOf(scene, project), lines = [];
  lines.push(`One photoreal film still for a vertical ${project.aspectRatio} TV drama storyboard. A single frame from a movie camera: no text, captions, labels, borders, collage or split panels${panel.onscreen ? `, except the on-screen text given below` : ''}.`);
  let n = 0; if (refs.ids.length || refs.prev || (refs.extra || []).length) lines.push('', 'Reference images, in order:');
  (refs.extra || []).forEach(() => { n++; lines.push(`Image ${n}: the set. Keep the layout, furniture, props and look of this place.`); });
  refs.ids.forEach((id) => { const u = subs[id], kind = u.kind || 'person'; n++;
    const use = kind === 'person' ? 'Keep the face, hairstyle and body proportions only. Ignore the clothes, pose and background in the reference; the clothes are given below.' : kind === 'place' ? 'Keep the layout, furniture and look of this place.' : 'Keep its shape, color and markings.';
    lines.push(`Image ${n}: ${u.name}. ${use}${looks[id] ? ' Here: ' + looks[id].replace(/\.?$/, '.') : ''}`); });
  if (refs.prev) lines.push(`Image ${++n}: the approved frame just before this one. Match its set, light, wardrobe and faces exactly; only the camera and the action change.`);
  const shot = [panel.size, panel.angle].filter(Boolean).join(', ');
  lines.push('', `This frame: ${shot ? shot + '. ' : ''}${panel.action}`);
  if (panel.dialogue.length) lines.push('Speaking in this frame: ' + panel.dialogue.map((d) => `${SH.cap(d.who.toLowerCase())}${d.how ? ' (' + d.how + ')' : ''}, mid-line: "${d.line}"`).join('; ') + '. Show the expression, not the words.');
  if (panel.onscreen) lines.push(`The only text visible in the frame, exactly: "${panel.onscreen}"`);
  const same = SH.continuityLines(scene, project).filter((x) => !/^Sound:|musical score|subtitles|captions/i.test(x));
  if (same.length) lines.push('', ...same);
  const cam = SH.cameraLines(scene, project); // the film's one camera, so stills match the clips and each other
  if (cam.length) lines.push('', ...cam);
  return lines.join('\n');
}
async function makeStill(scene, panel, project, files) {
  const refs = stillRefs(scene, panel, project), content = [{ type: 'text', text: stillPrompt(scene, panel, project, refs) }];
  for (const id of refs.extra || []) { const md = project.media[id]; content.push(await imagePart(path.join(files.UP, md.file), md.mime)); }
  for (const id of refs.ids) { const m = SH.subjectMedia(project, id).find((x) => project.media[x.id].kind === 'image'); const md = project.media[m.id]; content.push(await imagePart(path.join(files.UP, md.file), md.mime)); }
  if (refs.prev) { const md = project.media[refs.prev]; content.push(await imagePart(path.join(files.UP, md.file), md.mime)); }
  const { message, cost } = await router({ model: STILL_MODEL(), modalities: ['image', 'text'], image_config: { aspect_ratio: project.aspectRatio }, messages: [{ role: 'user', content }] }, 'still frame');
  const url = message.images && message.images[0] && message.images[0].image_url && message.images[0].image_url.url;
  const m = url && /^data:(image\/[a-z+]+);base64,(.+)$/s.exec(url);
  if (!m) throw new Error('The image model sent no picture back.' + (message.content ? ' It said: ' + String(message.content).slice(0, 200) : ''));
  const ext = m[1] === 'image/png' ? '.png' : m[1] === 'image/webp' ? '.webp' : '.jpg', buf = Buffer.from(m[2], 'base64');
  return { buf, ext, mime: ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg', cost, refs: (refs.extra || []).map(() => 'the set').concat(refs.ids.map((id) => project.subjects[id].name), refs.prev ? ['previous frame'] : []) };
}

// ---------- review ----------
const REVIEW_SYSTEM = `You are a strict script supervisor reviewing one generated clip of a vertical TV drama against the prompt it was made from. You get: the prompt, a contact sheet of frames (one per second, left to right, top to bottom, starting at 0.5 s), the reference images, and the audio. Reply with JSON only, no prose and no code fences:
{"score":7,"summary":"","dialogue":[{"line":"","heard":"yes|partly|no","note":""}],"issues":[{"at":3,"type":"wardrobe|set|face|period|text|sound|framing|motion|other","severity":"high|medium|low","note":""}],"keep":[""]}

- "score" 1 to 10: would this clip go into the episode as it is? 8+ means yes; 5 to 7 usable with flaws; below 5 redo.
- "dialogue": every quoted spoken line in the prompt, in order, and whether you hear it word for word.
- "issues": anything that breaks the prompt or continuity: clothes that differ from the wardrobe line or change between frames, a room or furniture that changes, faces that do not match the references or look airbrushed, objects from the wrong era, wrong or garbled on-screen text, background music when the prompt says none, a framing mistake, a missing or extra event. "at" is the second it happens, or null. Only report what you can see or hear.
- "keep": up to three things that work well.`;
async function reviewTake(t, project, files) {
  const file = path.join(files.VID, path.basename(t.video || '')); if (!t.video || !fs.existsSync(file)) throw new Error('This take has no video file to review.');
  const tmp = path.join(files.DATA, `.review-${crypto.randomBytes(4).toString('hex')}`), sheet = tmp + '.jpg', audio = tmp + '.mp3';
  try {
    const secs = Math.max(1, Math.round(Number(t.duration) || 5)), cols = 6, rows = Math.ceil(secs / cols);
    await run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `fps=1:start_time=0.5,scale=216:-2,tile=${cols}x${rows}`, '-frames:v', '1', '-q:v', '5', sheet]);
    let haveAudio = true; try { await run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', audio]); } catch (e) { haveAudio = false; }
    const content = [{ type: 'text', text: `Clip length: ${t.duration} seconds.\n\nThe prompt it was made from:\n${t.sentPrompt || '(not recorded)'}\n\nNext: the contact sheet, then the reference images in the order the prompt labels them${haveAudio ? ', then the audio' : ' (the clip has no audio track)'}.` }];
    content.push({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + (await fsp.readFile(sheet)).toString('base64') } });
    for (const m of (t.sentMedia || []).filter((x) => x.kind === 'image' && x.file).slice(0, 6)) { const f = path.join(files.UP, path.basename(m.file)); if (fs.existsSync(f)) content.push(await imagePart(f)); }
    if (haveAudio) content.push({ type: 'input_audio', input_audio: { data: (await fsp.readFile(audio)).toString('base64'), format: 'mp3' } });
    const { message, cost } = await router({ model: REVIEW_MODEL(), max_tokens: 4000, messages: [{ role: 'system', content: REVIEW_SYSTEM }, { role: 'user', content }] }, 'review');
    const j = llm.json(String(message.content || '')); if (!j) throw new Error('The review came back in a form this app could not read.');
    const text = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
    return { score: Math.max(1, Math.min(10, Math.round(Number(j.score) || 0))) || null, summary: text(j.summary, 600), cost,
      dialogue: (Array.isArray(j.dialogue) ? j.dialogue : []).slice(0, 20).map((d) => ({ line: text(d.line, 400), heard: ['yes', 'partly', 'no'].includes(d.heard) ? d.heard : 'partly', note: text(d.note, 200) })),
      issues: (Array.isArray(j.issues) ? j.issues : []).slice(0, 20).map((x) => ({ at: Number.isFinite(Number(x.at)) && x.at !== null ? Math.round(Number(x.at) * 10) / 10 : null, type: text(x.type, 20) || 'other', severity: ['high', 'medium', 'low'].includes(x.severity) ? x.severity : 'medium', note: text(x.note, 300) })),
      keep: (Array.isArray(j.keep) ? j.keep : []).slice(0, 3).map((x) => text(x, 200)).filter(Boolean) };
  } finally { fs.unlink(sheet, () => {}); fs.unlink(audio, () => {}); }
}

// ---------- the canvas ----------
// How a panel's still is made, as parts the canvas can lay out as nodes: each reference with what to use from it,
// the frame before it, and the prompt text without the reference list (the canvas writes that from its wires).
const USE = { person: 'Keep the face, hairstyle and body proportions only. Ignore the clothes, pose and background in the reference.', place: 'Keep the layout, furniture and look of this place.', prop: 'Keep its shape, color and markings.' };
function recipe(scene, panel, project) {
  const refs = stillRefs(scene, panel, project), q = SH.seqOf(scene, project), looks = (q && q.looks) || {};
  const full = stillPrompt(scene, panel, project, { ids: [], prev: null }).split('\n').filter((l) => !/^Reference images, in order:$/.test(l)).join('\n').replace(/\n{3,}/g, '\n\n');
  return { prompt: full, prev: refs.prev, refs: refs.ids.map((id) => { const u = project.subjects[id]; return { sid: id, name: u.name, use: (USE[u.kind] || USE.prop) + (looks[id] ? ' Here: ' + looks[id].replace(/\.?$/, '.') : '') }; }) };
}
// One picture from a prompt and reference images, each with a label saying who or what it is and what to use from it.
async function generateImage({ prompt, images, aspect }, files) {
  const lines = [String(prompt || '').trim()];
  if (images.length) lines.push('', 'Reference images, in order:', ...images.map((im, i) => `Image ${i + 1}: ${im.label || 'reference'}`));
  const content = [{ type: 'text', text: lines.join('\n') }];
  for (const im of images) content.push(await imagePart(path.join(files.UP, im.file), im.mime));
  const { message, cost } = await router({ model: STILL_MODEL(), modalities: ['image', 'text'], image_config: { aspect_ratio: aspect }, messages: [{ role: 'user', content }] }, 'image');
  const url = message.images && message.images[0] && message.images[0].image_url && message.images[0].image_url.url;
  const m = url && /^data:(image\/[a-z+]+);base64,(.+)$/s.exec(url);
  if (!m) throw new Error('The image model sent no picture back.' + (message.content ? ' It said: ' + String(message.content).slice(0, 200) : ''));
  const ext = m[1] === 'image/png' ? '.png' : m[1] === 'image/webp' ? '.webp' : '.jpg';
  return { buf: Buffer.from(m[2], 'base64'), ext, mime: ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg', cost };
}
async function describeImage(file, mime) {
  const { message, cost } = await router({ model: REVIEW_MODEL(), max_tokens: 3000, messages: [{ role: 'user', content: [{ type: 'text', text: 'Describe this image as a prompt an image model could use to recreate it: the subjects and what they wear and do, the setting, the time and light, the camera framing and angle, and the style. One paragraph, plain sentences, no preamble.' }, await imagePart(file, mime)] }] }, 'describe');
  const text = String(message.content || '').trim(); if (!text) throw new Error('The model returned no description.');
  return { text: text.slice(0, 3000), cost };
}

// ---------- boards from a script, character sheets, posters ----------
const BOARD_SYSTEM = `You turn one episode of a vertical short drama into storyboard boards for the MAGI-2 video model. Each board becomes ONE generated clip. Reply with JSON only, no prose and no code fences:
{"boards":[{"name":"","place":"","characters":[""],"outfits":{"Name":""},"set":"","light":"","sound":"","overview":"","panels":[{"seconds":5,"size":"","angle":"","move":"","action":"","dialogue":[{"who":"","how":"","line":""}],"sound":"","onscreen":""}]}]}

- A board is one continuous stretch in one place and time, at most 30 seconds and at most 6 panels (one panel per shot). Its panels' seconds (multiples of 0.5) add up to a whole number from 4 to 30. Join short neighbouring beats in the same place into one board; split a long scene into several boards.
- "place" is the location's short name (e.g. "Marcus's bedroom"). "characters" are the people who matter most in this board, at most 3, using the cast names exactly when they exist. "outfits" says what each of those characters wears in this board, in a few words, the same for every shot.
- "set" is one or two sentences: the room or place, its fixed furniture and props, and where the camera stays. "light" is the time and light. "sound" is the ambient sound (no music unless the script asks for it).
- "size" is one of: ${SIZES.join(', ')}. "angle" is one of: ${ANGLES.join(', ')}, or "". "move" is one of: ${MOVES.join(', ')}, or "".
- "action" is what the camera sees in the shot, in one or two plain sentences. "dialogue" holds every line spoken in the shot, word for word, never shortened or reworded; "who" is the speaker in capitals (NENE (V.O.) becomes who "NENE", how "V.O."). A long line may be split across two panels at a sentence break.
- "onscreen" is exact visible text (a note, a title card), or "". Keep every event and every line of the episode; do not invent events, characters or lines.

Decide the shots with these short-drama rules:
${DRAMA.SHOTS}

${DRAMA.DIALOGUE}

${DRAMA.ACTION}`;
function fitSeconds(panels) { // whole seconds from 4 to 30: lengthen or shorten shots from the last one back
  const sum = panels.reduce((n, p) => n + p.seconds, 0); let diff = Math.max(4, Math.min(30, Math.round(sum))) - sum;
  for (let i = panels.length - 1; i >= 0 && Math.abs(diff) > 0.001; i--) { const p = panels[i], ns = Math.max(0.5, Math.min(15, p.seconds + diff)); diff -= ns - p.seconds; p.seconds = ns; }
  return panels;
}
async function draftBoards(script, project, uid) {
  script = String(script || '').trim(); if (script.length < 20) throw new Error('This episode has no script to storyboard yet. Paste or upload one first.');
  let boards = null, engine = 'builtin';
  if (llm.available()) {
    const cast = Object.values(project.subjects).filter((u) => u.named).map((u) => `- ${u.name} (${(SH.KINDS[u.kind] || ['reference'])[0].toLowerCase()})`).join('\n') || '(none yet)';
    const ask = `Aspect ratio: ${project.aspectRatio}\nCast and places already in the show:\n${cast}${String(project.story || '').trim() ? '\n\nSeries notes (tone and treatment):\n' + String(project.story).trim().slice(0, 2500) : ''}${String(project.always || '').trim() ? '\n\nStyle lines for every clip:\n' + project.always : ''}\n\nEpisode script:\n${script.slice(0, 60000)}`;
    const j = llm.json(await llm.chat({ system: BOARD_SYSTEM, messages: [{ role: 'user', content: ask }], maxTokens: 16000, what: 'board drafting' }));
    if (j && Array.isArray(j.boards) && j.boards.length) { boards = j.boards; engine = 'ai'; }
  }
  if (!boards) { const { splitScript } = require('./plan.js'); boards = splitScript(script).map((s) => ({ name: s.name, panels: builtinPanels({ prompt: s.prompt, duration: Math.min(30, s.seconds) }) })); }
  const text = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const out = boards.slice(0, 40).map((b) => {
    let ps = (Array.isArray(b.panels) ? b.panels : []).map((p) => cleanPanel(p, uid)); if (ps.length > 6) { const keep = ps.slice(0, 5), rest = ps.slice(5); keep.push(Object.assign(rest[0], { seconds: rest.reduce((n, p) => n + p.seconds, 0), action: rest.map((p) => p.action).join(' '), dialogue: rest.flatMap((p) => p.dialogue) })); ps = keep; }
    return { name: text(b.name, 80), place: text(b.place, 80), characters: (Array.isArray(b.characters) ? b.characters : []).map((x) => text(x, 80)).filter(Boolean).slice(0, 3), outfits: b.outfits && typeof b.outfits === 'object' ? b.outfits : {}, set: text(b.set, 500), light: text(b.light, 300), sound: text(b.sound, 300), overview: text(b.overview, 600), panels: fitSeconds(ps) };
  }).filter((b) => b.panels.length);
  return { engine, boards: out, lost: lostLines({ prompt: script }, out.flatMap((b) => b.panels)) };
}
// ---------- reference sheets ----------
// The checklist's references, made in the app with the still model: a character sheet, an empty picture of a place, or
// a prop sheet. Drawn from the subject's own photos (earlier sheets are left out, so a redo starts from the photos) and
// from a description: the one sent with the request, the card's "Describe it" box, or its notes.
const SHEET_PROMPT = (u, dressed) => `A character reference sheet for a TV production, photoreal. One image showing the same person four times side by side on a plain light-gray studio background: front view, three-quarter view, side profile, and a full-body standing pose. Neutral expression, even soft studio light, natural skin texture with visible pores, no retouching or beauty filter. ${dressed ? 'Dress them as described below, in exactly the same clothes, shoes and accessories in every view.' : 'Plain, simple clothes (a fitted plain T-shirt and dark jeans) so the clothes do not get in the way.'} Small plain labels under each view are allowed; no other text.
The person: ${u.name}.`;
function placePrompt(u, project, desc, refs) {
  return [`One photoreal frame of ${u.name}, completely empty: no people and no animals. A ${project.aspectRatio} still from a film, with no text, captions, labels or borders.`,
    desc ? 'The place: ' + desc : '',
    refs ? 'Keep the layout, furniture, materials and colors of the place in the reference photos, and leave out any people in them.' : '',
    'Make it feel lived in: wear, small clutter and signs of everyday life, not a clean showroom.',
    ...SH.cameraLines(null, project)].filter(Boolean).join('\n');
}
function propPrompt(u, desc, refs) {
  return [`A prop sheet of ${u.name} on a plain white background: one image showing it from the front, the side, the back and the top, plus a close-up of any label, logo or detail. Photoreal, even studio light, no other objects.`,
    'Write no titles, view names, captions or labels on the sheet; only text that is really on the object.',
    desc ? 'The object: ' + desc : '',
    refs ? 'Keep its exact shape, size, colors, materials, text and markings from the reference photos.' : '',
    'Any text on it is spelled exactly as given.'].filter(Boolean).join('\n');
}
async function makeSheet(u, project, files, description) {
  const sid = Object.keys(project.subjects).find((id) => project.subjects[id] === u), kind = u.kind || 'person';
  const note = /^\s*(keep|leave out)\b/i.test(u.note || '') ? '' : String(u.note || '').trim(); // the guide's keep/leave wording is not a description
  const desc = String(description || '').trim() || String(u.desc || '').trim() || note;
  const imgs = SH.subjectMedia(project, sid).map((m) => project.media[m.id]).filter((m) => m.kind === 'image' && !m.sheetOf).slice(0, 3);
  if (!imgs.length && !desc) throw new Error(`Describe ${u.name} first, or add a photo to draw it from.`);
  if (kind === 'place') return generateImage({ prompt: placePrompt(u, project, desc, imgs.length), images: imgs.map((m) => ({ file: m.file, mime: m.mime, label: u.name + '. Keep the layout, furniture and look of this place.' })), aspect: project.aspectRatio }, files);
  if (kind === 'prop') return generateImage({ prompt: propPrompt(u, desc, imgs.length), images: imgs.map((m) => ({ file: m.file, mime: m.mime, label: u.name + '. Keep its shape, colors and markings.' })), aspect: '16:9' }, files);
  return generateImage({ prompt: SHEET_PROMPT(u, !!desc) + (desc ? '\nWhat they look like: ' + desc : '') + (imgs.length ? '\nKeep exactly the face, hairstyle and build of the person in the reference photos.' : ''), images: imgs.map((m) => ({ file: m.file, mime: m.mime, label: u.name + '. Keep the face, hairstyle and body proportions.' })), aspect: '16:9' }, files);
}
async function makePoster(project, files) {
  const people = Object.values(project.subjects).filter((u) => u.named && (u.kind || 'person') === 'person').slice(0, 2);
  const images = []; for (const u of people) { const id = Object.keys(project.subjects).find((k) => project.subjects[k] === u), m = SH.firstImage(project, id); if (m) images.push({ file: project.media[m].file, mime: project.media[m].mime, label: u.name + '. Keep the face and hairstyle.' }); }
  const prompt = `A streaming-service key art poster for a vertical TV drama, portrait 2:3, cinematic and photoreal, dramatic light, room at the top for a title. Show the title "${project.name}" in bold, clean lettering, and no other text.${project.logline ? '\nThe story: ' + project.logline : ''}${String(project.always || '').trim() ? '\nLook: ' + project.always.replace(/\n/g, ' ') : ''}${people.length ? '\nFeature ' + people.map((u) => u.name).join(' and ') + '.' : ''}`;
  return generateImage({ prompt, images, aspect: '2:3' }, files);
}

module.exports = { routerBalance, draftBoards, makeSheet, makePoster, draftPanels, cleanPanel, makeStill, reviewTake, hasRouter, STILL_MODEL, REVIEW_MODEL, recipe, generateImage, describeImage };
