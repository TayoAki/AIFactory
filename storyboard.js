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
  // the sequence's version of a subject wins (baby Bryson in the apartment, not Bryson at five)
  const seqRefs = q ? q.refs.filter((id) => subs[id]) : [];
  const ids = [...seqRefs.filter((id) => subs[id].kind === 'place'), ...named.filter((id) => subs[id] && subs[id].kind !== 'place')];
  const order = { place: 0, person: 1, prop: 2 }; const list = [...new Set(ids)].filter((id) => SH.subjectMedia(project, id).some((m) => project.media[m.id].kind === 'image')).sort((a, b) => (order[subs[a].kind] ?? 3) - (order[subs[b].kind] ?? 3)).slice(0, 6);
  // the frame before: earlier approved panel in this scene, else the last approved panel of the previous scene in the sequence
  let prev = null; const i = scene.panels.indexOf(panel);
  for (let k = i - 1; k >= 0 && !prev; k--) if (scene.panels[k].approved && scene.panels[k].still && project.media[scene.panels[k].still]) prev = scene.panels[k].still;
  if (!prev && scene.sequence) { const all = project.scenes, at = all.indexOf(scene); for (let k = at - 1; k >= 0 && !prev; k--) { if (all[k].sequence !== scene.sequence) break; const ps = (all[k].panels || []).filter((p) => p.approved && p.still && project.media[p.still]); if (ps.length) prev = ps[ps.length - 1].still; } }
  return { ids: list, prev };
}
function stillPrompt(scene, panel, project, refs) {
  const subs = project.subjects, q = SH.seqOf(scene, project), looks = (q && q.looks) || {}, lines = [];
  lines.push(`One photoreal film still for a vertical ${project.aspectRatio} TV drama storyboard. A single frame from a movie camera: no text, captions, labels, borders, collage or split panels${panel.onscreen ? `, except the on-screen text given below` : ''}.`);
  let n = 0; lines.push('', 'Reference images, in order:');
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
  for (const id of refs.ids) { const m = SH.subjectMedia(project, id).find((x) => project.media[x.id].kind === 'image'); const md = project.media[m.id]; content.push(await imagePart(path.join(files.UP, md.file), md.mime)); }
  if (refs.prev) { const md = project.media[refs.prev]; content.push(await imagePart(path.join(files.UP, md.file), md.mime)); }
  const { message, cost } = await router({ model: STILL_MODEL(), modalities: ['image', 'text'], image_config: { aspect_ratio: project.aspectRatio }, messages: [{ role: 'user', content }] }, 'still frame');
  return Object.assign(pictureFrom(message), { cost, refs: refs.ids.map((id) => project.subjects[id].name).concat(refs.prev ? ['previous frame'] : []) });
}
function pictureFrom(message) { // the image an OpenRouter image model sent back
  const url = message.images && message.images[0] && message.images[0].image_url && message.images[0].image_url.url;
  const m = url && /^data:(image\/[a-z+]+);base64,(.+)$/s.exec(url);
  if (!m) throw new Error('The image model sent no picture back.' + (message.content ? ' It said: ' + String(message.content).slice(0, 200) : ''));
  const ext = m[1] === 'image/png' ? '.png' : m[1] === 'image/webp' ? '.webp' : '.jpg';
  return { buf: Buffer.from(m[2], 'base64'), ext, mime: ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg' };
}

// ---------- reference sheets ----------
// The checklist's references, made in the app: a character sheet, an empty picture of a place, or a prop sheet. It is
// drawn from the subject's own photos when it has them (earlier sheets are left out, so a redo starts from the photos),
// and from its description otherwise. A place is a frame in the film's shape and look; sheets are 16:9 on white.
function sheetPrompt(u, project, refs) {
  const kind = u.kind || 'person', desc = String(u.desc || '').trim(), s = refs > 1 ? 's' : '';
  if (kind === 'place') return [
    `One photoreal frame of ${u.name}, completely empty: no people and no animals. A ${project.aspectRatio} still from a film, with no text, captions, labels or borders.`,
    desc ? 'The place: ' + desc : '',
    refs ? `Keep the layout, furniture, materials and colors of the place in the reference image${s}, and leave out any people in it.` : '',
    'Make it feel lived in: wear, small clutter and signs of everyday life, not a clean showroom.',
    ...SH.cameraLines(null, project),
  ].filter(Boolean).join('\n');
  if (kind === 'prop') return [
    `A prop sheet of ${u.name} on a plain white background: one image showing it from the front, the side, the back and the top, plus a close-up of any label, logo or detail. Photoreal, even studio light, no other objects.`,
    'Write no titles, view names, captions or labels on the sheet; only text that is really on the object.',
    desc ? 'The object: ' + desc : '',
    refs ? `Keep its exact shape, size, colors, materials, text and markings from the reference image${s}.` : '',
    'Any text on it is spelled exactly as given.',
  ].filter(Boolean).join('\n');
  return [
    `A character sheet of ${refs ? 'the person in the reference image' + s : u.name} on a plain white background: one image with a front full-body view, a side profile, a back view and a front close-up of the face, with a simple height marker beside the full-body view.`,
    refs ? 'Keep their face, hairstyle, skin and body proportions exactly as in the reference.' : '',
    desc ? 'Who they are and what they wear: ' + desc : refs ? 'Keep the clothes from the reference.' : '',
    'The same outfit, shoes and accessories in every view, head to toe. Photoreal, natural skin texture with visible pores, no beauty filter.',
    'Write no titles, view names, captions or labels anywhere: the only marks in the image are the numbers on the height ruler.',
  ].filter(Boolean).join('\n');
}
async function makeSheet(sid, project, files) {
  const u = project.subjects[sid]; if (!u) throw new Error('Not found.');
  const imgs = SH.subjectMedia(project, sid).filter((m) => project.media[m.id].kind === 'image' && !project.media[m.id].sheetOf).slice(0, 3);
  if (!imgs.length && !String(u.desc || '').trim()) throw new Error(`Describe ${u.name} first, or add a photo to draw it from.`);
  const content = [{ type: 'text', text: sheetPrompt(u, project, imgs.length) }];
  for (const m of imgs) { const md = project.media[m.id]; content.push(await imagePart(path.join(files.UP, md.file), md.mime)); }
  const { message, cost } = await router({ model: STILL_MODEL(), modalities: ['image', 'text'], image_config: { aspect_ratio: (u.kind || 'person') === 'place' ? project.aspectRatio : '16:9' }, messages: [{ role: 'user', content }] }, 'reference sheet');
  return Object.assign(pictureFrom(message), { cost, from: imgs.length });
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

module.exports = { makeSheet, sheetPrompt, draftPanels, cleanPanel, makeStill, reviewTake, hasRouter, STILL_MODEL, REVIEW_MODEL };
