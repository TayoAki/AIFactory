'use strict';
// "Refine" turns a rough description into a prompt shaped the way Sand.ai's MAGI-2 guide recommends.
// With ANTHROPIC_API_KEY set it asks an AI model to rewrite it. Without a key it uses built-in rules,
// which reorganize and time what you wrote but do not improve the wording.
const SH = require('./public/shared.js');
const fmt = (n) => (Math.round(n * 2) / 2).toFixed(1);

function retime(text, d) { // make existing timed ranges run from 0 to d with no gaps
  const re = /^([ \t]*(?:shot[ \t]*\d+[ \t]*\|[ \t]*)?)(\d+(?:\.\d+)?)([ \t]*(?:s|sec|seconds)?[ \t]*[–—-][ \t]*)(\d+(?:\.\d+)?)/gim;
  const segs = []; let m; while ((m = re.exec(text))) segs.push(Math.max(+m[4] - +m[2], 0.5));
  const total = segs.reduce((a, b) => a + b, 0); let i = 0, at = 0, acc = 0;
  return text.replace(re, (whole, lead, a, mid) => { acc += segs[i]; const end = i === segs.length - 1 ? d : Math.max(Math.round((acc / total) * d * 2) / 2, at + 0.5); const out = `${lead}${fmt(at)}${mid}${fmt(end)}`; at = end; i++; return out; });
}
function builtin(scene, project) {
  const text = String(scene.prompt || '').trim(), d = Number(scene.duration), tl = SH.timeline(text, d), notes = [];
  if (/^\[[^\]\n]+\][ \t]*$/m.test(text) || tl.segments.length) {
    if (tl.segments.length && tl.issues.length) { notes.push(`Timed segments were adjusted to run from 0 to ${d} seconds with no gaps.`, 'The wording is unchanged because the prompt already has a structure.'); return { prompt: retime(text, d), notes }; }
    return { prompt: text, notes: ['This prompt is already structured and its timing fits the clip, so nothing was changed.'] };
  }
  const sentences = (text.replace(/\s+/g, ' ').match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [text]).map((x) => x.trim()).filter(Boolean);
  const n = Math.max(1, Math.min(sentences.length, 6, Math.round(d / 4))), per = Math.ceil(sentences.length / n), shots = [];
  for (let i = 0; i < sentences.length; i += per) shots.push(sentences.slice(i, i + per).join(' '));
  let at = 0; const timeline = shots.map((x, i) => { const end = i === shots.length - 1 ? d : Math.round(((i + 1) / shots.length) * d * 2) / 2; const s = `${fmt(at)}–${fmt(end)} seconds\n${i ? 'Cut to the next moment. ' : ''}${x}`; at = end; return s; });
  const names = SH.attached(scene, project).map((id) => project.subjects[id].name), hasLine = /["“][^"”]{2,}["”]/.test(text);
  const prompt = `[Overview]\n${text.replace(/\s+/g, ' ')}\n\n[Timeline]\n${timeline.join('\n\n')}\n\n[Sound and text]\n${hasLine ? 'Dialogue is spoken exactly as quoted above. ' : ''}Natural sound that fits the setting. No music unless the scene calls for it. No subtitles or captions.\n\n[Visuals and continuity]\n${names.length ? `Keep ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]} looking the same from shot to shot: face, clothing and position. ` : ''}Consistent light and color throughout.`;
  notes.push(`Your ${sentences.length === 1 ? 'sentence was' : sentences.length + ' sentences were'} arranged into ${shots.length === 1 ? 'one timed shot' : shots.length + ' timed shots'} across ${d} seconds, with sound and continuity sections added.`,
    'This used the built-in rules, which reorganize but do not rewrite. For a fuller rewrite with camera and action detail, add ANTHROPIC_API_KEY to the .env file.');
  return { prompt, notes };
}

const SYSTEM = `You rewrite a rough scene description into a prompt for the MAGI-2 video model, following its prompt guide.

Output plain text with exactly these sections, each heading on its own line:
[Overview] One or two sentences: duration, aspect ratio, who does what, where, and how it ends.
[Timeline] Timed shots. Put each time range alone on its own line in the form "0.0–3.0 seconds", then the description on the following lines. Ranges must start at 0.0, follow one another with no gaps or overlaps, and end exactly at the clip duration. For each shot say the framing and camera, who acts, how others respond, and what changes. Say "Cut to" for a new shot or "The shot continues" when it does not cut. Give each shot one main action. Leave time for dialogue and reactions.
[Sound and text] Ambient sound once, timed sounds at their cues, any dialogue as SPEAKER (delivery): "line", any on-screen text in quotation marks. If there is no dialogue or text, say so.
[Visuals and continuity] Style, light and palette in a sentence, and what must stay the same from shot to shot.

Rules:
- Use only what the description gives you. Do not invent characters, plot events, dialogue, or on-screen text. You may add camera framing, pacing and sound that fit the described action.
- Keep every quoted line of dialogue and every quoted on-screen text word for word.
- Call each character by the exact name given in the cast list every time, so the app can attach their reference images. Do not write @labels or reference notes; the app adds those.
- Be concrete and filmable. Turn feelings into visible actions. No placeholders.
- Stay under 2,500 characters.
- If the description is already structured this way, make only the fixes it needs.
Return only the prompt, with no preamble and no code fences.`;

async function ai(scene, project, key) {
  const cast = Object.values(project.subjects).filter((u) => u.named).map((u) => `- ${u.name} (${(SH.KINDS[u.kind] || ['reference'])[0].toLowerCase()})`).join('\n') || '(none yet)';
  const user = `Clip duration: ${Number(scene.duration)} seconds\nAspect ratio: ${project.aspectRatio}\nCast and references available:\n${cast}\n\nRough description:\n${scene.prompt}`;
  const r = await fetch((process.env.ANTHROPIC_API_BASE || 'https://api.anthropic.com').replace(/\/$/, '') + '/v1/messages', {
    method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': process.env.ANTHROPIC_VERSION || '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.REFINE_MODEL || 'claude-sonnet-5-5', max_tokens: 2000, system: SYSTEM, messages: [{ role: 'user', content: user }] }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`The AI refine request failed (${r.status}). ${(data.error && data.error.message) || ''}`.trim());
  if (data.stop_reason === 'refusal') throw new Error('The AI model declined to rewrite this prompt. You can still use Tidy, or send your own wording.');
  const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim().replace(/^```\w*\n?|\n?```$/g, '');
  if (!text) throw new Error('The AI model returned nothing.');
  const d = Number(scene.duration), tl = SH.timeline(text, d), notes = ['Rewritten by an AI model into the guide’s structure. Read it before using it: check that nothing was added that you did not intend.'];
  let prompt = text; if (tl.segments.length && tl.issues.length) { prompt = retime(text, d); notes.push(`Its timing did not quite fit, so the segments were adjusted to run from 0 to ${d} seconds.`); }
  return { prompt, notes };
}
// Rewrites only the selected part of a prompt. Everything outside the selection is returned untouched.
async function aiPart(scene, project, key, sel) {
  const full = String(scene.prompt), part = full.slice(sel.start, sel.end);
  const cast = Object.values(project.subjects).filter((u) => u.named).map((u) => u.name).join(', ') || '(none)';
  const r = await fetch((process.env.ANTHROPIC_API_BASE || 'https://api.anthropic.com').replace(/\/$/, '') + '/v1/messages', {
    method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': process.env.ANTHROPIC_VERSION || '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.REFINE_MODEL || 'claude-sonnet-5-5', max_tokens: 1200,
      system: 'You improve one passage of a prompt for the MAGI-2 video model. Make it concrete and filmable: who acts, how others respond, what changes, framing and camera if it helps. Use only what the passage and its context give you; do not invent characters, events or dialogue, and keep quoted lines word for word. Keep any time range lines exactly as they are. Use the cast names exactly. Return only the rewritten passage, about the same length, with no preamble.',
      messages: [{ role: 'user', content: `Cast: ${cast}\n\nFull prompt, for context only:\n${full}\n\nRewrite only this passage:\n${part}` }] }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`The AI refine request failed (${r.status}). ${(data.error && data.error.message) || ''}`.trim());
  if (data.stop_reason === 'refusal') throw new Error('The AI model declined to rewrite this passage.');
  const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim().replace(/^```\w*\n?|\n?```$/g, '');
  if (!text) throw new Error('The AI model returned nothing.');
  return { prompt: full.slice(0, sel.start) + text + full.slice(sel.end), notes: ['Only the selected passage was rewritten. Everything else is unchanged.'], part: true };
}
async function refine(scene, project, sel) {
  if (!String(scene.prompt || '').trim()) throw new Error('Write a sentence or two about what happens first.');
  const key = process.env.ANTHROPIC_API_KEY;
  if (sel) { if (!key) throw new Error('Refining just a selected passage needs the AI model (ANTHROPIC_API_KEY). Without a selection, Refine arranges the whole prompt using built-in rules.'); return Object.assign({ engine: 'ai' }, await aiPart(scene, project, key, sel)); }
  if (key) return Object.assign({ engine: 'ai' }, await ai(scene, project, key));
  return Object.assign({ engine: 'builtin' }, builtin(scene, project));
}
module.exports = { refine, builtin, retime };
