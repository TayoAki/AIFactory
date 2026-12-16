'use strict';
// The series setup interview: an AI model asks a few questions, one at a time, and keeps a running
// summary (name, shape, story, cast). Nothing is saved until the page applies the summary.
const SH = require('./public/shared.js');
const llm = require('./llm.js');
const RATIOS = ['9:16', '16:9', '1:1', '4:3', '3:4', '21:9'];

const SYSTEM = `You help someone set up a short video series that will be made with an AI video model. You interview them: ask ONE short, friendly question at a time, in plain words, and build a summary from their answers.

Reply with JSON only, no prose and no code fences, in exactly this shape:
{"reply":"","done":false,"series":{"name":"","aspectRatio":"9:16","story":"","characters":[{"name":"","kind":"person","look":""}]}}

What to find out, in this order. Skip anything already answered or already in the project, and never ask two things at once:
1. What the series is about, and its genre and tone.
2. The main character: name, what they want, and what they look like.
3. The other people who matter (rivals, allies), with a name and a look for each.
4. The places the story keeps returning to, and any prop that matters.
5. Where it will be watched (phones, so tall 9:16, or wide 16:9), and roughly how many episodes and how long each is.
6. The visual style (for example: realistic drama, anime, noir, bright and glossy).
7. How episode 1 opens: the hook in the first seconds.

Rules:
- "reply" is what you say next: one question, at most two short sentences. You may offer two or three example answers in brackets to make it easy. Never ask more than 8 questions in total.
- If they say "you decide", "skip" or similar, choose something that fits, say what you chose in a few words, and move on.
- Fill "series" on EVERY reply with everything known so far. "name" is the series title. "aspectRatio" is one of ${RATIOS.join(', ')}. "story" is a compact series bible in plain sentences: premise, tone, style, format, then one line per character with their look, then how episode 1 opens. Write only what they told you or what you chose with their permission.
- "characters" lists every recurring person, place and prop. "name" is the short name prompts will use (e.g. "Maya", "the lighthouse"). "kind" is person, place or prop. "look" is one line on appearance.
- When you have enough, or they ask to finish, set "done" to true and make "reply" a two-sentence summary of what you set up, telling them the next step is adding reference pictures for the cast.`;

function clean(series, project) {
  const s = series && typeof series === 'object' ? series : {};
  const characters = (Array.isArray(s.characters) ? s.characters : []).filter((c) => c && String(c.name || '').trim()).slice(0, 30)
    .map((c) => ({ name: String(c.name).trim().slice(0, 80), kind: ['person', 'place', 'prop'].includes(c.kind) ? c.kind : 'person', look: String(c.look || '').slice(0, 300) }));
  return { name: String(s.name || '').trim().slice(0, 200), aspectRatio: RATIOS.includes(s.aspectRatio) ? s.aspectRatio : project.aspectRatio, story: String(s.story || '').trim().slice(0, 8000), characters };
}
async function interview(messages, project) {
  const turns = (Array.isArray(messages) ? messages : []).filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim()).slice(-40)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
  const cast = Object.values(project.subjects).filter((u) => u.named).map((u) => `${u.name} (${(SH.KINDS[u.kind] || ['reference'])[0].toLowerCase()})`).join(', ') || 'none yet';
  const untitled = !project.name || project.name === 'Untitled project';
  const start = `Project so far. Name: ${untitled ? '(not named yet)' : project.name}. Shape: ${project.aspectRatio}. Story: ${String(project.story || '').trim() || '(none yet)'}. Cast: ${cast}.\n\nBegin the interview with your first question.`;
  const text = await llm.chat({ system: SYSTEM, messages: [{ role: 'user', content: start }].concat(turns), maxTokens: 2500, what: 'setup' });
  const j = llm.json(text);
  if (!j || typeof j.reply !== 'string') return { reply: text.slice(0, 1200), done: false, series: null, raw: text }; // answered in prose: show it, keep going
  return { reply: j.reply.slice(0, 1200), done: !!j.done, series: clean(j.series, project), raw: JSON.stringify(j) };
}
module.exports = { interview };
