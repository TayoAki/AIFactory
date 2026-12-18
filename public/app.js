'use strict';
/* Scene Grid page. Scenes on the left, one scene in the middle, characters and references on the right.
   The default screen shows only what most scenes need. "Advanced" reveals the rest. */
let S = null, sel = null;
const checked = new Set();
const $ = (q, el) => (el || document).querySelector(q), $$ = (q, el) => [...(el || document).querySelectorAll(q)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2);
const ACTIVE = ['submitting', 'queued', 'processing', 'running'];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

async function api(method, url, body) {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { location.href = '/login'; throw new Error('Signed out.'); }
  if (!r.ok) throw new Error(d.error || ('Request failed: ' + r.status));
  return d;
}
const scene = (id) => S.project.scenes.find((s) => s.id === id);
const cur = () => scene(sel);
const subj = (id) => S.project.subjects[id];
const med = (id) => S.project.media[id];
const R = (s) => SH.resolve(s, S.project);
const adv = () => document.body.classList.contains('adv');
function plan(s) { // which API and price this scene will use
  const p = S.project, m = SH.modeOf(s, p);
  if (p.pricingMode === 'batch' && m !== 'frames') return { api: 'batch', rate: p.rates.batch, mode: m };
  return { api: 'real-time', rate: p.rates.realtime, mode: m };
}
const costOf = (s) => (Number(s.duration) || 0) * plan(s).rate;
function issuesOf(s) {
  const r = R(s), w = r.warnings.slice();
  if (S.project.pricingMode === 'batch' && r.mode === 'frames') w.push('A scene with a first frame cannot use the batch price, so this one uses the real-time price.');
  return { r, errors: r.errors, warnings: w, tips: r.tips };
}
function mthumb(m) {
  if (!m || !m.file) return '<span class="mthumb">+</span>';
  if (m.kind === 'image') return `<span class="mthumb"><img src="/files/uploads/${esc(m.file)}" alt=""></span>`;
  return `<span class="mthumb" title="${esc(m.name)}">${m.kind === 'video' ? '▶' : '♪'}</span>`;
}
const subjMedia = (sid) => SH.subjectMedia(S.project, sid);
const firstMedia = (sid) => { const m = subjMedia(sid)[0]; return m && med(m.id); };

// ---------- messages ----------
function showError(e) { const n = $('#notice'); n.textContent = e.message || String(e); n.hidden = false; clearTimeout(showError.t); showError.t = setTimeout(setNotice, 9000); }
function setNotice() {
  const n = $('#notice'), c = S.config;
  $('#logout').hidden = !c.login;
  if (c.mock) { n.textContent = 'Test mode is on. Nothing is sent to Sand.ai and no video is produced.'; n.hidden = false; }
  else if (!c.hasKey) { n.textContent = c.hosted ? 'No Sand.ai key found yet. Add SAND_API_KEY in your host\'s Variables and redeploy. You can set everything up in the meantime.' : 'No Sand.ai key found yet. Put SAND_API_KEY in the .env file next to server.js and restart. You can set everything up in the meantime.'; n.hidden = false; }
  else n.hidden = true;
}
function toast(text, actionLabel, action, ms) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(text)}</span>${actionLabel ? `<button>${esc(actionLabel)}</button>` : ''}`; t.hidden = false;
  if (actionLabel) $('button', t).onclick = () => { t.hidden = true; action(); };
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms || 6000);
}
function ask(html, okLabel, wide, cancelLabel) {
  return new Promise((resolve) => {
    const d = $('#dlg'); d.className = wide ? 'wide' : '';
    $('#dlg-in').innerHTML = html + `<div class="acts"><button class="btn" data-x="0">${esc(cancelLabel || (okLabel ? 'Cancel' : 'Close'))}</button>${okLabel ? `<button class="btn primary" data-x="1">${esc(okLabel)}</button>` : ''}</div>`;
    d.onclick = (e) => { const x = e.target.dataset && e.target.dataset.x; if (x !== undefined) { d.close(); resolve(x === '1'); } };
    d.oncancel = () => resolve(false); d.onchange = null; d.oninput = null;
    d.showModal();
  });
}

// ---------- undo for changes the app makes to a prompt (refine, outlines, shots, restore) ----------
const undo = {};
function replacePrompt(s, text, what) {
  (undo[s.id] = undo[s.id] || []).push({ prompt: s.prompt, duration: s.duration }); if (undo[s.id].length > 20) undo[s.id].shift();
  if (s.id === sel && $('#prompt')) $('#prompt').value = text;
  patchScene(s, { prompt: text });
  toast(what, 'Undo', () => undoPrompt(s), 10000);
}
function undoPrompt(s) {
  const u = (undo[s.id] || []).pop(); if (!u) return;
  if (s.id === sel && $('#prompt')) { $('#prompt').value = u.prompt; const d = $('#editor [data-f=duration]'); if (d) d.value = u.duration; }
  Object.assign(s, { duration: u.duration }); patchScene(s, { prompt: u.prompt, duration: u.duration }); if (s.id === sel) { $('#editor')._sigs.chips = null; edDerived(); }
}

// ---------- saving ----------
const timers = {};
// Panel text and order are saved with the scene; which still a panel shows and its approval have their own requests.
const panelOut = (p) => ({ id: p.id, seconds: p.seconds, size: p.size, angle: p.angle, move: p.move, action: p.action, dialogue: p.dialogue, sound: p.sound, onscreen: p.onscreen });
const pick = (s) => ({ board: !!s.board, chars: s.chars || [], setSid: s.setSid || null, setMedia: s.setMedia || null, bset: s.bset || '', blight: s.blight || '', bsound: s.bsound || '', sendMode: s.sendMode || 'refs', vo: s.vo || null, panels: (s.panels || []).map(panelOut), overview: s.overview || '', startOnStill: s.startOnStill !== false, name: s.name, episode: s.episode, duration: s.duration, mode: s.mode, prompt: s.prompt, voiceover: s.voiceover, firstFrame: s.firstFrame, lastFrame: s.lastFrame, refs: s.refs, notes: s.notes, exclude: s.exclude, asked: s.asked, continueFrom: s.continueFrom, look: s.look, audio: s.audio, enhance: s.enhance, seed: s.seed, chosen: s.chosen });
function patchScene(s, fields) {
  // The clip length follows the prompt's timeline, so the two cannot drift apart while you write.
  if (fields && 'prompt' in fields) {
    const before = SH.timeline(s.prompt, s.duration).end, after = SH.timeline(fields.prompt, s.duration).end;
    if (!('duration' in fields) && after != null && after !== before && Number.isInteger(after) && after >= 4 && after <= 30 && after !== Number(s.duration)) {
      fields.duration = after; toast(`Length set to ${after} s to match the timed shots in the prompt.`);
      const a = $('#editor [data-f=duration]'); if (a && s.id === sel) a.value = after;
    }
  }
  Object.assign(s, fields);
  clearTimeout(timers[s.id]);
  timers[s.id] = setTimeout(() => { delete timers[s.id]; api('PATCH', '/api/scenes/' + s.id, pick(s)).catch(showError); }, 350);
  updateRow(s); if (s.id === sel) edDerived(); totals();
}
async function flush() {
  const ids = Object.keys(timers);
  await Promise.all(ids.map((id) => { clearTimeout(timers[id]); delete timers[id]; const s = scene(id); return s ? api('PATCH', '/api/scenes/' + id, pick(s)) : null; }));
}

// ---------- totals and the getting-started strip ----------
function totals() {
  const p = S.project; let secs = 0, est = 0, spent = 0, ready = 0; const eps = {};
  for (const s of p.scenes) {
    const d = Number(s.duration) || 0, c = costOf(s); secs += d; est += c;
    eps[s.episode] = eps[s.episode] || { secs: 0, cost: 0 }; eps[s.episode].secs += d; eps[s.episode].cost += c;
    if (s.chosen) ready++;
    for (const t of s.takes) if (t.status === 'succeeded' && !t.mock) spent += t.cost;
  }
  $('#st-secs').textContent = secs >= 60 ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : `${secs} s`;
  $('#st-est').textContent = money(est); $('#st-spent').textContent = money(spent); $('#st-ready').textContent = `${ready} / ${p.scenes.length}`;
  const keys = Object.keys(eps).sort((a, b) => a - b);
  $('#st-eps').textContent = keys.length > 1 || adv() ? keys.map((e) => `Episode ${e}: ${eps[e].secs} s, ${money(eps[e].cost)}`).join(' · ') : '';
  $$('#pmode button').forEach((b) => b.classList.toggle('on', b.dataset.m === p.pricingMode));
  renderGuide(); renderStrip();
}
function renderGuide() {
  const g = $('#guide'), p = S.project; if (store.get('guideDone') === '1') { g.hidden = true; return; }
  const all = Object.values(p.subjects), subs = all.filter((u) => u.named), waiting = all.length - subs.length, withFile = subs.filter((u) => u.media.length).length;
  const s1 = subs.length > 0 && withFile === subs.length && !waiting, s2 = p.scenes.some((s) => String(s.prompt || '').trim()), s3 = p.scenes.some((s) => s.takes.length);
  if (s1 && s2 && s3) { store.set('guideDone', '1'); g.hidden = true; return; }
  const now = !s1 ? 1 : !s2 ? 2 : 3;
  const step = (n, done, title, sub) => `<div class="step ${done ? 'done' : n === now ? 'now' : ''}"><span class="num">${done ? '✓' : n}</span><span><b>${title}</b><small>${sub}</small></span></div>`;
  g.hidden = false;
  g.innerHTML = step(1, s1, 'Add your characters', subs.length ? `${withFile} of ${subs.length} have a photo.${waiting ? ' ' + plural(waiting, 'upload') + (waiting === 1 ? ' needs' : ' need') + ' a name.' : ' Drop photos on the right.'}` : waiting ? `${plural(waiting, 'upload')} ${waiting === 1 ? 'needs' : 'need'} a name.` : 'Drop a photo on the right and type a name.')
    + step(2, s2, 'Describe a scene', 'Type what happens. Names you added are recognized as you type.')
    + step(3, s3, 'Check the cost and generate', 'The price is on the button. Nothing is sent until you confirm.')
    + '<button class="btn small" id="guide-x" title="Hide these steps">Hide</button>';
  $('#guide-x').onclick = () => { store.set('guideDone', '1'); g.hidden = true; };
}

// ---------- scene list ----------
function statusHtml(s) {
  const { errors, warnings } = issuesOf(s);
  const running = s.takes.some((t) => ACTIVE.includes(t.status)), done = s.takes.filter((t) => t.status === 'succeeded').length;
  if (running) return '<span class="dot run" title="Generating"></span>';
  if (errors.length) return `<span class="dot bad" title="${esc(errors.join('\n'))}"></span>`;
  if (s.chosen) return '<span class="dot ok" title="Done: a take is chosen"></span>';
  if (done) return `<span class="dot pick" title="${plural(done, 'take')} ready. Pick the one to use."></span>`;
  if (s.takes.some((t) => t.status === 'failed')) return '<span class="dot bad" title="The last take failed"></span>';
  if (warnings.length) return `<span class="dot warn" title="${esc(warnings.join('\n'))}"></span>`;
  return '<span class="dot" title="Not generated yet"></span>';
}
function renderList() {
  let html = '', ep = null; const many = new Set(S.project.scenes.map((s) => s.episode)).size > 1;
  S.project.scenes.forEach((s, i) => {
    if (many && s.episode !== ep) { ep = s.episode; html += `<tr class="ep"><td colspan="6">Episode ${esc(ep)}</td></tr>`; }
    html += `<tr class="row ${s.id === sel ? 'sel' : ''}" data-id="${s.id}"><td class="advonly"><input type="checkbox" class="ck" ${checked.has(s.id) ? 'checked' : ''}></td><td class="n">${i + 1}</td>
      <td><input class="nm" data-f="name" value="${esc(s.name)}" placeholder="Untitled scene"></td>
      <td class="advonly"><input class="sec" type="number" min="4" max="30" step="1" data-f="duration" value="${esc(s.duration)}"></td>
      <td class="c-cost"></td><td class="c-st"></td></tr>`;
  });
  $('#rows').innerHTML = html || '<tr><td class="ed-empty">No scenes yet.</td></tr>';
  S.project.scenes.forEach(updateRow); renderBulk();
}
function updateRow(s) {
  const tr = $(`#rows tr[data-id="${s.id}"]`); if (!tr) return;
  $('.c-cost', tr).textContent = `${Number(s.duration) || 0} s · ${money(costOf(s))}`; $('.c-st', tr).innerHTML = statusHtml(s);
  const nm = $('.nm', tr), sec = $('.sec', tr);
  if (document.activeElement !== nm) nm.value = s.name; if (document.activeElement !== sec) sec.value = s.duration;
}
function select(id, focusPrompt) {
  if (sel !== id) { sel = id; $$('#rows tr.row').forEach((tr) => tr.classList.toggle('sel', tr.dataset.id === id)); renderEditor(); const tr = $(`#rows tr[data-id="${id}"]`); if (tr) tr.scrollIntoView({ block: 'nearest' }); }
  renderStrip();
  if (focusPrompt && $('#prompt')) $('#prompt').focus();
}
function renderBulk() {
  const b = $('#bulk'); if (!checked.size || !adv()) { b.hidden = true; return; }
  b.hidden = false;
  b.innerHTML = `<b>${plural(checked.size, 'scene')}:</b> seconds <input type="number" min="4" max="30" id="bk-sec"> episode <input type="number" min="1" id="bk-ep">
    rewrite <select id="bk-enh"><option value="">–</option><option value="default">default</option><option value="on">on</option><option value="off">off</option></select>
    audio <select id="bk-aud"><option value="">–</option><option value="1">on</option><option value="0">off</option></select>
    <button class="btn small" id="bk-apply">Apply</button><button class="btn small primary" id="bk-gen">Generate these…</button><button class="btn small" id="bk-clear">Clear</button>`;
}
$('#bulk').addEventListener('click', async (e) => {
  try {
    if (e.target.id === 'bk-clear') { checked.clear(); renderList(); }
    else if (e.target.id === 'bk-gen') preflight([...checked], true);
    else if (e.target.id === 'bk-apply') {
      const set = {}, sec = $('#bk-sec').value, ep = $('#bk-ep').value, enh = $('#bk-enh').value, aud = $('#bk-aud').value;
      if (sec !== '') set.duration = Number(sec); if (ep !== '') set.episode = Number(ep); if (enh) set.enhance = enh; if (aud) set.audio = aud === '1';
      if (!Object.keys(set).length) return;
      await flush(); await api('POST', '/api/scenes/bulk', { ids: [...checked], set }); await sync(); toast(`Changed ${plural(checked.size, 'scene')}.`);
    }
  } catch (err) { showError(err); }
});
$('#rows').addEventListener('click', (e) => {
  const tr = e.target.closest('tr.row'); if (!tr) return;
  if (e.target.classList.contains('ck')) { e.target.checked ? checked.add(tr.dataset.id) : checked.delete(tr.dataset.id); renderBulk(); return; }
  select(tr.dataset.id);
});
$('#rows').addEventListener('focusin', (e) => { const tr = e.target.closest('tr.row'); if (tr && !e.target.classList.contains('ck')) select(tr.dataset.id); });
$('#rows').addEventListener('input', (e) => {
  const f = e.target.dataset.f, tr = e.target.closest('tr.row'); if (!f || !tr) return; const s = scene(tr.dataset.id);
  patchScene(s, { [f]: f === 'duration' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value });
  if (s.id === sel) { const h = f === 'name' ? $('#editor input.title') : $('#editor [data-f=duration]'); if (h) h.value = e.target.value; }
});
$('#listwrap').addEventListener('keydown', (e) => {
  if (e.target.matches('input[type=number]')) return;
  if (e.target.matches('input.nm') && !['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) return;
  const i = S.project.scenes.findIndex((s) => s.id === sel);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); const n = S.project.scenes[i + (e.key === 'ArrowDown' ? 1 : -1)]; if (!n) return;
    const wasName = e.target.matches('input.nm'); select(n.id); if (wasName) $(`#rows tr[data-id="${n.id}"] .nm`).focus();
  } else if (e.key === 'Enter') { e.preventDefault(); if ($('#prompt')) $('#prompt').focus(); }
});
$('#add').onclick = async () => { try { await flush(); const r = await api('POST', '/api/scenes', { after: sel }); await sync(); select(r.scene.id, true); } catch (e) { showError(e); } };
$('#dup').onclick = async () => { if (!sel) return; try { await flush(); const r = await api('POST', '/api/scenes', { copyOf: sel }); await sync(); select(r.scene.id); } catch (e) { showError(e); } };
for (const [id, dir] of [['up', -1], ['down', 1]]) $('#' + id).onclick = async () => { if (!sel) return; try { await flush(); await api('POST', `/api/scenes/${sel}/move`, { dir }); await sync(); } catch (e) { showError(e); } };
$('#del').onclick = async () => {
  const s = cur(); if (!s) return;
  try {
    await flush(); const i = S.project.scenes.indexOf(s); await api('DELETE', '/api/scenes/' + s.id); checked.delete(s.id);
    sel = (S.project.scenes[i + 1] || S.project.scenes[i - 1] || {}).id || null; await sync();
    toast(`Deleted "${s.name || 'Untitled scene'}".`, 'Undo', async () => { try { const r = await api('POST', '/api/undo-delete'); await sync(); select(r.scene.id); } catch (e) { showError(e); } }, 12000);
  } catch (e) { showError(e); }
};

// ---------- scene editor ----------
const TEMPLATES = {
  basic: () => `[Subject]\n‹Who or what is on screen, and the features that matter.›\n\n[Setting]\n‹Location, time, weather and layout.›\n\n[Action and change]\n‹The starting situation, the action, and its outcome.›\n\n[Visual direction]\n‹Style, light, color and mood.›\n\n[Camera and pace]\n‹How it is filmed: one sentence, or leave it to the model.›\n\n[Sound and text]\n‹Ambient sound. Dialogue as SPEAKER (delivery): "line". Exact on-screen text in "quotes".›\n`,
  timeline: (d) => {
    d = Number.isInteger(d) && d >= 4 ? d : 10; const a = Math.round(d / 3), b = Math.round(2 * d / 3), f = (n) => n.toFixed(1);
    return `[Overview]\n‹Who does what, where, and how it ends.›\n\n[Timeline]\n${f(0)}–${f(a)} seconds\n‹Opening state. Camera. Who acts, how the other responds, what changes.›\n\n${f(a)}–${f(b)} seconds\n‹Cut to a new framing, or say the shot continues. Action and result.›\n\n${f(b)}–${f(d)} seconds\n‹Final action and the end state.›\n\n[Sound and text]\n‹Ambient sound once. Timed sounds at their cues. Dialogue as SPEAKER (delivery): "line". Exact on-screen text in "quotes".›\n\n[Visuals and continuity]\n‹Style, light, palette. What must stay the same from shot to shot.›\n`;
  },
};
function renderEditor() {
  const s = cur(), ed = $('#editor');
  if (!s) { ed.innerHTML = '<div class="ed-empty">Add a scene to begin.</div>'; return; }
  ed._sigs = {};
  ed.innerHTML = `<div class="ed-head">
      <input class="title" data-f="name" value="${esc(s.name)}" placeholder="Untitled scene">
      <label class="len">Length <input type="number" min="4" max="30" step="1" data-f="duration" value="${esc(s.duration)}"> s</label>
      <button class="btn primary" data-act="gen" id="ed-gen"></button>
    </div>
    <div class="ed-body one">
      <div id="ed-check"></div>
      <div id="ed-issues"></div>
      <div class="pwrap"><textarea id="prompt" data-rich="prompt" data-f="prompt" spellcheck="true" placeholder="Describe what happens in this scene. Use your characters' names and they are recognized automatically.">${esc(s.prompt)}</textarea></div>
      <div class="chips" id="chips"></div>
      <div class="opt" id="opts"></div>
      <div class="tl" id="tl" hidden></div><div class="under"><span id="tl-text"></span><span class="count advonly" id="count"></span></div>
      <div class="sect" style="margin-top:16px"><h3>Results</h3><div class="sheet" id="ed-takes"></div></div>
      <details class="more advonly" id="more" ${store.get('moreOpen') === '1' ? 'open' : ''}><summary>More for this scene</summary>
        <div class="sect"><h3>Settings</h3><div class="settings">
          <label>Episode <input type="number" min="1" data-f="episode" value="${esc(s.episode)}"></label>
          <label>Input <select data-f="mode">${[['auto', 'Automatic'], ['text', 'Text only'], ['references', 'References'], ['frames', 'First frame']].map(([v, l]) => `<option value="${v}" ${s.mode === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label><input type="checkbox" data-f="audio" ${s.audio !== false ? 'checked' : ''}> Sound</label>
          <label title="Sand.ai can rewrite your prompt before generating. Turn it off to send a carefully timed prompt exactly as written.">Sand.ai rewrite <select data-f="enhance">${[['default', 'Default (on)'], ['on', 'On'], ['off', 'Off: send as written']].map(([v, l]) => `<option value="${v}" ${s.enhance === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Seed <input type="text" data-f="seed" value="${esc(s.seed)}" placeholder="random"></label>
          <span>Outline: <button class="btn small" data-act="tpl" data-t="basic">Basic</button> <button class="btn small" data-act="tpl" data-t="timeline">Timed shots</button></span>
        </div></div>
        <div class="sect"><h3>Camera and look <span class="mini" style="text-transform:none;letter-spacing:0">only what you pick is added; Lens, Style and Color replace the film camera's for this scene</span></h3><div class="looks">${Object.keys(SH.LOOK).map((k) => `<label>${SH.LOOK[k][0]}<select data-look="${k}"><option value="">Not set</option>${SH.LOOK[k][1].map((v) => `<option ${(s.look || {})[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}</div></div>
        <div class="sect"><h3>Notes per character, for this scene only</h3><div id="ed-refs"></div></div>
        <div class="sect"><h3>Start and end pictures <span class="mini" style="text-transform:none;letter-spacing:0">optional; replaces reference photos</span></h3><div class="frames" id="ed-frames"></div></div>
        <div class="sect"><h3>Voice-over notes <span class="mini" style="text-transform:none;letter-spacing:0">for your edit; never sent</span></h3><textarea rows="4" data-rich="small" data-f="voiceover" style="height:auto">${esc(s.voiceover)}</textarea></div>
      </details>
    </div>`;
  $('#more').addEventListener('toggle', (e) => store.set('moreOpen', e.target.open ? '1' : '0'));
  edDerived(true);
}
function sig(key, value) { const ed = $('#editor'), v = JSON.stringify(value); if (ed._sigs[key] === v) return false; ed._sigs[key] = v; return true; }
function paintHighlight() { // tints recognized names in the text; grey for someone left out of this scene
  const ta = $('#prompt'); if (!ta || !window.RichText) return;
  RichText.mount(ta, { spans: (text) => { const c = cur(); if (!c) return []; const skip = c.exclude || []; return SH.spans(text, S.project).map((sp) => ({ start: sp.start, end: sp.end, cls: skip.includes(sp.sid) && !c.refs.includes(sp.sid) ? 'off' : '' })); } }).refresh();
}
function edDerived(force) {
  const s = cur(); if (!s || !$('#ed-gen')) return;
  const { r, errors, warnings, tips } = issuesOf(s), pl = plan(s), c = costOf(s), p = S.project;
  $('#ed-gen').textContent = `${s.takes.length ? 'Try again' : 'Generate'} · ${money(c)}`; $('#ed-gen').disabled = !!errors.length;
  $('#ed-gen').title = errors.length ? (errors.some((x) => x.startsWith('Checklist: ')) ? 'Finish the items marked NEEDED in "Before you generate" first.' : errors[0]) : `${Number(s.duration) || 0} s × ${money(pl.rate)} per second, ${pl.api}`;
  paintHighlight(s);
  // one box per thing that needs you, each with a button that deals with it
  const qs = SH.questions(s, p), unk = SH.unknownNames(s, p);
  edCheck(s, r, force);
  if (sig('issues', [errors, warnings, tips, r.fixes, qs, unk]) || force) {
    let h = ''; const own = new Set(r.checklist.items.map((it) => it.detail)), errs = errors.filter((x) => !x.startsWith('Checklist: ')), warns = warnings.filter((x) => !own.has(x));
    if (errs.length) h += `<div class="issues bad">${errs.map((x) => `<p>${esc(x)}</p>`).join('')}</div>`;
    for (const q of qs) h += `<div class="issues ask"><p>You wrote "${esc(subj(q.a).name)}" and "${esc(subj(q.b).name)}". Are both in this scene?</p><button class="btn small" data-act="q-both" data-a="${q.a}">Yes, both appear</button><button class="btn small" data-act="q-one" data-a="${q.a}">No, only ${esc(subj(q.b).name)}</button></div>`;
    for (const n of unk) h += `<div class="issues ask"><p>"${esc(n)}" looks like a name. Is it a character?</p><button class="btn small" data-act="addname" data-n="${esc(n)}">Add ${esc(n)}</button><button class="btn small" data-act="ignorename" data-n="${esc(n)}">Not a character</button></div>`;
    if (warns.length || r.fixes.length) h += `<div class="issues warn">${warns.map((x) => `<p>${esc(x)}</p>`).join('')}${r.fixes.map((f, i) => `<button class="btn small" data-act="fix" data-i="${i}">${esc(f.label)}</button>`).join('')}</div>`;
    for (const t of tips) if (t.type === 'addFile') h += `<div class="issues tip"><p>${esc(t.text)}</p>${t.sids.map((sid) => `<button class="btn small" data-act="addphoto" data-sid="${sid}">Add a photo of ${esc(subj(sid).name)}</button>`).join('')}</div>`;
      else if (adv()) h += `<div class="issues tip"><p>${esc(t.text)}</p></div>`;
    $('#ed-issues').innerHTML = h;
  }
  // who is in the scene
  const att = r.attached, labels = {}; r.media.forEach((it) => it.owners.forEach((o) => { (labels[o.sid] = labels[o.sid] || []).push(it.label); }));
  const inText = new Set(SH.spans(s.prompt, p).map((x) => x.sid)), left = (s.exclude || []).filter((id) => subj(id) && inText.has(id) && !s.refs.includes(id));
  if (sig('castatt', [att, r.mode, r.media.map((it) => it.id)])) { if (castAll()) castMeter(); else renderCast(); }
  if (sig('chips', [att, labels, att.map((id) => [subj(id).name, subjMedia(id).length]), left, adv(), p.config]) || force) {
    const rest = Object.keys(p.subjects).filter((id) => subj(id).named && !att.includes(id)).sort((a, b) => subj(a).name.localeCompare(subj(b).name));
    $('#chips').innerHTML = `<span class="mini">${att.length ? 'In this scene:' : 'No characters recognized yet.'}</span>`
      + att.map((sid) => { const u = subj(sid), m = firstMedia(sid); return `<span class="chipp ${m ? '' : 'nofile'}" data-sid="${sid}" title="${esc(u.note || '')}">${mthumb(m)}${esc(u.name || 'Unnamed')}${adv() && labels[sid] ? ` <span class="lab">${esc(labels[sid].join(' '))}</span>` : ''}<button class="x" data-act="leaveout" title="Not in this scene">×</button></span>`; }).join('')
      + left.map((sid) => `<span class="mini">${esc(subj(sid).name)} left out <button class="linkbtn" data-act="bringback" data-sid="${sid}">undo</button></span>`).join('')
      + (rest.length ? `<select id="attach" title="Add someone who is in the scene but not named in the text"><option value="">+ Add</option>${rest.map((id) => `<option value="${id}">${esc(subj(id).name)}</option>`).join('')}</select>` : '')
      + `<span class="grow"></span><button class="linkbtn" data-act="preview">See exactly what is sent</button><button class="btn" data-act="refine" title="${S.config.refineEngine === 'ai' ? 'An AI model rewrites your description into a full prompt. You approve it first.' : 'Arranges your description into timed shots that fit the length. You approve it first.'}">✨ Refine prompt</button>`;
  }
  // options under the prompt
  const idx = p.scenes.indexOf(s), prev = idx > 0 ? p.scenes[idx - 1] : null, hasShots = !!SH.splitShots(s.prompt), canUndo = (undo[s.id] || []).length;
  const sq = SH.seqOf(s, p);
  const bs = SH.boardState(s);
  if (sig('opts', [idx, prev && prev.name, s.continueFrom, hasShots, canUndo, s.sequence, sq && sq.name, bs, s.startOnStill]) || force) {
    $('#opts').innerHTML = (prev ? `<label title="Uses the last frame of the take you chose in the scene before, so the two clips join without a jump. Character photos are not sent with a scene that continues."><input type="checkbox" id="cont" ${s.continueFrom ? 'checked' : ''}> Start where "${esc(prev.name || 'the previous scene')}" ended</label>` : '')
      + (bs.panels ? `<button class="btn small" data-act="board" title="This scene is sent from its panels; the text above is the description they came from">Storyboard: ${bs.approved}/${bs.panels} approved</button>` : '<button class="btn small" data-act="board">Storyboard this scene</button>') + `<button class="linkbtn" data-act="seq" title="A sequence gives every clip in it the same references, wardrobe, set and sound">${sq ? 'Sequence: ' + esc(sq.name) : 'Not in a sequence'}</button>` + (hasShots ? '<button class="btn small" data-act="shots">Edit shots</button>' : '') + (canUndo ? '<button class="linkbtn" data-act="undo">Undo last change</button>' : '');
  }
  const n = r.prompt.length, cEl = $('#count'); cEl.textContent = `${n.toLocaleString()} / 20,000 characters sent`; cEl.classList.toggle('over', n > 20000);
  const tl = r.timeline, strip = $('#tl'), d = Number(s.duration) || 0;
  if (tl.segments.length) {
    const span = Math.max(d, tl.end, 0.1); strip.hidden = false;
    strip.innerHTML = tl.segments.map((g) => `<div class="${g.end > d + 0.001 ? 'over' : ''}" style="left:${(g.start / span) * 100}%;width:${(Math.max(g.end - g.start, 0) / span) * 100}%" title="${g.start}–${g.end} s">${g.start}–${g.end}</div>`).join('');
    $('#tl-text').textContent = tl.issues.length ? '' : `${plural(tl.segments.length, 'timed shot')} across ${tl.end} s`;
  } else { strip.hidden = true; $('#tl-text').textContent = ''; }
  edRefs(force); edFrames(force); edTakes(force);
}
// ---------- ready to generate: the checklist from the research, ticked from the project itself ----------
const CK_ICON = { ok: '✓', warn: '!', todo: '○' };
function ckFix(it) {
  const f = it.fix; if (!f) return '';
  const b = (act, label, extra = '') => `<button class="btn small" data-act="${act}" ${extra}>${esc(label)}</button>`;
  if (f.type === 'camera') return b('ck-camera', 'Set the camera');
  if (f.type === 'refine') return b('refine', '✨ Refine into timed shots') + b('board', 'Storyboard it');
  if (f.type === 'duration') return b('ck-dur', `Make the clip ${f.value} s`, `data-v="${f.value}"`);
  if (f.type === 'addphoto') return f.sids.map((id) => b('addphoto', `Add a picture of ${subj(id).name}`, `data-sid="${id}"`) + (S.config.stills && canSheet(id) ? b('ck-sheet', `Make one · about ${money(STILL_COST)}`, `data-sid="${id}" title="Makes a ${SHEET_KIND[subj(id).kind || 'person']} of ${esc(subj(id).name)} with the image model"`) : '')).join('');
  if (f.type === 'voice') return f.sids.map((id) => b('ck-voice', `Describe ${subj(id).name}'s voice`, `data-sid="${id}"`)).join('');
  if (f.type === 'seq') return b('seq', cur() && cur().sequence ? 'Open the sequence' : 'Put it in a sequence');
  if (f.type === 'sortrefs') return b('ck-sort', 'Put them in order');
  if (f.type === 'nostill') return b('ck-nostill', 'Send the pictures too');
  if (f.type === 'board') return b('board', 'Open the storyboard');
  return '';
}
function edCheck(s, r, force) {
  const cl = r.checklist, p = S.project;
  if (!sig('check', [cl.items.map((it) => [it.key, it.state, it.detail]), p.checklistFirst, s.sequence]) && !force) return;
  const groups = [...new Set(cl.items.map((it) => it.group))];
  const row = (it) => `<li class="cki ${it.state}"><span class="ic">${CK_ICON[it.state]}</span><span class="tx"><b>${esc(it.label)}</b>${it.required && it.state === 'todo' ? ' <span class="req">needed</span>' : ''}${it.detail ? `<small>${esc(it.detail)}</small>` : ''}</span><span class="fx">${ckFix(it)}</span></li>`;
  $('#ed-check').innerHTML = `<details class="checkp ${cl.ready ? 'ready' : ''}" ${cl.ready ? '' : 'open'}><summary><b>${cl.ready ? '✓ Ready to generate' : 'Before you generate'}</b> <span class="mini">${cl.done} of ${cl.items.length} done${cl.missing ? ` · ${plural(cl.missing, 'thing')} still needed` : ''}</span></summary>
    ${groups.map((g) => `<div class="ckg"><div class="h">${esc(g)}</div><ul>${cl.items.filter((it) => it.group === g).map(row).join('')}</ul></div>`).join('')}
    <label class="mini ckfirst" title="When on, a clip can only be generated once everything marked 'needed' is done"><input type="checkbox" id="ck-first" ${p.checklistFirst !== false ? 'checked' : ''}> Only generate when everything needed is done</label></details>`;
}

// ---------- the film's one camera ----------
const CAM_PRESETS = {
  film: ['Cinema film look', { body: 'ARRI Alexa 35', lens: 'ARRI Signature Prime lenses', focal: '35 mm', depth: 'Shallow depth of field, soft background', texture: 'Fine film grain, soft halation around lights', grade: 'Natural color, rich but not oversaturated' }],
  nineties: ['1990s 35 mm film', { body: 'Arriflex 535 on 35 mm film', lens: 'Zeiss Super Speed lenses', focal: '35 mm', depth: 'Shallow depth of field', texture: 'Fine film grain, soft halation around lights', grade: 'Muted color, warm practical light, cool blue-green shadows' }],
  phone: ['Phone (UGC) look', { body: 'Modern smartphone main camera', lens: 'Built-in wide lens', focal: '24 mm', depth: 'Deep focus, everything sharp', texture: 'Light phone sharpening, slight noise in the shadows', grade: 'Natural, slightly cool phone color' }],
};
// ---------- references made in the app, by the image model that draws the storyboard stills ----------
const SHEET_KIND = { person: 'character sheet', place: 'empty picture of the place', prop: 'prop sheet' };
const DESC_HINT = { person: 'Who they are and what they wear, e.g. early 20s, slim, long braids, fitted red top, jeans, gold hoop earrings', place: 'The place and its light, e.g. small 1990s condo living room at night, lamps on, couch in the middle, front door on the left', prop: 'What it is and is made of, and any text on it, e.g. dented steel thermos, faded red tartan, no logo' };
const canSheet = (id) => ['person', 'place', 'prop'].includes(subj(id).kind || 'person');
async function makeSheetFor(sid) {
  const u = subj(sid), kind = u.kind || 'person';
  if (!subjMedia(sid).some((m) => med(m.id).kind === 'image' && !med(m.id).sheetOf) && !String(u.desc || '').trim()) { const e = new Error(`Describe ${u.name} first, or add a photo to draw the ${SHEET_KIND[kind]} from.`); e.needsDesc = true; throw e; }
  await flush(); const r = await api('POST', `/api/subjects/${sid}/sheet`);
  toast(`Made a ${SHEET_KIND[kind]} for ${u.name}${r.cost ? ' (' + money(r.cost) + ')' : ''}. Check it, and make another if it is not right.`, null, null, 8000);
  return r;
}
function cameraBtn() { const on = SH.hasCamera(S.project); $('#camerabtn').classList.toggle('on', on); $('#camerabtn').textContent = on ? 'Camera ✓' : 'Camera'; }
async function openCamera() {
  const d = $('#dlg'); try { await flush(); } catch (e) { return showError(e); }
  let draft = Object.assign({}, S.project.camera || {});
  const prev = () => { const l = SH.cameraLines(null, { camera: draft }); return l.length ? l.join('\n') : 'Nothing yet. Fill in a box or start from one of the looks above.'; };
  const draw = () => { d.className = ''; $('#dlg-in').innerHTML = `<h2>Camera for the whole film</h2>
    <p class="hint">Every clip and every storyboard still gets this, so the shots look like they came from one camera. Fill in what you know; empty boxes are left out. A scene's own Lens, Style or Color choice replaces the matching line for that scene.</p>
    <div class="sqacts"><span class="mini">Start from:</span> ${Object.keys(CAM_PRESETS).map((k) => `<button class="btn small" data-cam-p="${k}">${esc(CAM_PRESETS[k][0])}</button>`).join(' ')}</div>
    <div class="camgrid">${SH.CAMERA.map(([k, label, eg]) => `<label>${esc(label)}<input type="text" data-cam="${k}" value="${esc(draft[k] || '')}" placeholder="e.g. ${esc(eg)}"></label>`).join('')}</div>
    <label class="wzl">Written into every prompt</label><pre class="campre" id="cam-prev">${esc(prev())}</pre>
    <div class="acts"><button class="btn" data-cam-x="clear">Clear</button><span class="grow"></span><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-cam-x="save">Save</button></div>`; };
  d.onchange = null; d.oncancel = null; d.onkeydown = null;
  d.oninput = (e) => { const k = e.target.dataset.cam; if (!k) return; draft[k] = e.target.value; $('#cam-prev').textContent = prev(); };
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.camP) { draft = Object.assign({}, CAM_PRESETS[b.dataset.camP][1]); return draw(); }
    if (b.dataset.camX === 'clear') { draft = {}; return draw(); }
    if (b.dataset.camX !== 'save') return;
    b.disabled = true;
    try {
      await api('PATCH', '/api/project', { camera: draft });
      const c = {}; for (const [k] of SH.CAMERA) { const v = String(draft[k] || '').replace(/\s+/g, ' ').trim(); if (v) c[k] = v; }
      S.project.camera = c; cameraBtn(); S.project.scenes.forEach(updateRow); const ed = $('#editor'); if (ed._sigs) { ed._sigs = {}; edDerived(true); } totals(); d.close();
      toast(SH.hasCamera(S.project) ? 'Camera saved. Every clip and still now uses it.' : 'Camera cleared.');
      if (typeof SX !== 'undefined' && SX.view === 'ep') renderStudio(); else if (typeof SX !== 'undefined' && SX.view === 'show') renderShow(); // the studio's gates and buttons follow it
    } catch (err) { b.disabled = false; showError(err); }
  };
  draw(); d.showModal();
}
$('#camerabtn').onclick = () => openCamera();

function edRefs(force) {
  const s = cur(), att = R(s).attached;
  if (!sig('refs', [att, att.map((id) => subj(id).name)]) && !force) return;
  $('#ed-refs').innerHTML = att.map((sid) => `<div class="refrow" data-sid="${sid}"><div class="top">${mthumb(firstMedia(sid))}<div class="who"><b>${esc(subj(sid).name)}</b></div></div><input type="text" data-note="${sid}" value="${esc((s.notes || {})[sid] || '')}" placeholder="e.g. Outfit: red top"></div>`).join('') || '<p class="hint">Nobody is in this scene yet.</p>';
}
function frameHtml(s, key, label) {
  const m = s[key] && med(s[key]);
  return m && m.file ? `<div class="frame" data-act="pickframe" data-key="${key}"><img src="/files/uploads/${esc(m.file)}" alt=""><span class="cap">${label}</span><button class="x" data-act="clearframe" data-key="${key}" title="Remove">×</button></div>`
    : `<div class="frame" data-act="pickframe" data-key="${key}">${label}<br>choose or upload</div>`;
}
function edFrames(force) { const s = cur(); if (!sig('frames', [s.firstFrame, s.lastFrame]) && !force) return; $('#ed-frames').innerHTML = frameHtml(s, 'firstFrame', 'Starts on') + frameHtml(s, 'lastFrame', 'Ends on'); }
function edTakes(force) { // a contact sheet: click the one you like
  const s = cur(), box = $('#ed-takes');
  if (!sig('takes', [s.takes, s.chosen, adv()]) && !force) return;
  if ($$('video', box).some((v) => !v.paused && !v.ended)) { $('#editor')._sigs.takes = null; return; }
  box.innerHTML = s.takes.slice().reverse().map((t) => {
    const n = s.takes.indexOf(t) + 1, done = t.status === 'succeeded', busy = ACTIVE.includes(t.status);
    const pic = t.video ? `<video controls preload="metadata" src="/files/videos/${esc(t.video)}"></video>` : `<div class="ph">${busy ? 'Generating…' : t.status === 'failed' ? 'Failed' : t.mock ? 'Test take<br>(no video)' : 'No video'}</div>`;
    return `<div class="shot ${s.chosen === t.id ? 'chosen' : ''}" data-take="${t.id}">${pic}
      <div class="cap"><span><b>Take ${n}</b>${s.chosen === t.id ? ' ✓' : ''}</span><span class="mini">${money(t.cost)}</span></div>
      ${t.error ? `<div class="err">${esc(t.error)}</div>` : ''}${typeof reviewBadge === 'function' ? reviewBadge(t) : ''}
      ${done ? `<button class="btn small ${s.chosen === t.id ? 'on' : ''}" data-act="choose">${s.chosen === t.id ? 'Using this one' : 'Use this one'}</button>` : ''}
      ${done && t.source ? '<button class="btn small" data-act="redo">Change and retry</button>' : ''}
      <div class="advonly"><button class="btn small" data-act="details">What was sent</button>${t.video ? `<a class="btn small" style="display:block;text-align:center;margin-top:3px" href="/files/videos/${esc(t.video)}" download="${esc((s.name || 'scene').replace(/[^\w.-]+/g, '_'))}_take${n}.mp4">Download</a>` : ''}${busy ? '' : '<button class="btn small" data-act="rmtake">Remove</button>'}${t.seedUsed ? `<div class="mini" style="margin-top:3px">seed ${esc(t.seedUsed)}</div>` : ''}</div></div>`;
  }).join('') || '<p class="hint" style="grid-column:1/-1">Nothing generated yet. The button at the top shows what this scene costs.</p>';
}
function takeDetails(s, t) {
  const n = s.takes.indexOf(t) + 1, prev = s.takes[n - 2];
  const mediaHtml = (x) => `<div class="sentmedia">${(x.sentMedia || []).map((m) => `<span class="it">${mthumb(m)}<span><b>${esc(m.label)}</b>${m.who ? '<br>' + esc(m.who) : ''}</span></span>`).join('') || '<span class="mini">No files were sent.</span>'}</div>`;
  const set = (x) => { const q = x.source || {}; return `${x.duration} s · ${esc(x.aspectRatio || '')} · sound ${q.audio === false ? 'off' : 'on'} · Sand.ai rewrite ${q.enhance === 'off' ? 'off' : q.enhance === 'on' ? 'on' : 'default'} · seed ${esc(x.seedUsed || q.seed || 'random')}`; };
  let body;
  if (prev && prev.sentPrompt != null) {
    const a = (prev.sentPrompt || '').split('\n'), b = (t.sentPrompt || '').split('\n'), inA = new Set(a), inB = new Set(b);
    body = `<p class="mini">${prev.sentPrompt === t.sentPrompt ? `The prompt is identical to take ${n - 1}.` : `Red lines were only in take ${n - 1}; green lines are new in take ${n}.`}</p><div class="cols">
      <div><b>Take ${n - 1}</b><div class="mini">${set(prev)}</div>${mediaHtml(prev)}<pre class="sent">${a.map((l) => inB.has(l) ? esc(l) + '\n' : `<span class="del">${esc(l) || ' '}</span>`).join('')}</pre></div>
      <div><b>Take ${n}</b><div class="mini">${set(t)}</div>${mediaHtml(t)}<pre class="sent">${b.map((l) => inA.has(l) ? esc(l) + '\n' : `<span class="ins">${esc(l) || ' '}</span>`).join('')}</pre></div></div>`;
  } else body = `<div class="mini">${set(t)}</div>${mediaHtml(t)}<pre class="sent">${esc(t.sentPrompt || '(not recorded)')}</pre>`;
  ask(`<h2>${esc(s.name || 'Scene')}: what take ${n} was sent</h2>${body}`, null, true);
}
async function redoFrom(s, t) { // go back to what made this take, keep its seed, and let the user change one thing
  try {
    await flush(); (undo[s.id] = undo[s.id] || []).push({ prompt: s.prompt, duration: s.duration }); await api('POST', `/api/takes/${t.id}/restore${t.seedUsed ? '?seed=1' : ''}`); await sync(); select(s.id, true);
    toast(`Back to take ${s.takes.indexOf(t) + 1}'s prompt${t.seedUsed ? ', with the same seed so the result stays close' : ''}. Change what you want, then press Try again.`, null, null, 9000);
  } catch (e) { showError(e); }
}
function previewScene(s) {
  const { r, errors, warnings } = issuesOf(s), pl = plan(s);
  const pics = r.mode === 'frames' ? [[r.continued ? 'Continues from the previous scene' : 'Starts on', r.firstFrame], ['Ends on', r.lastFrame]].filter((x) => x[1] && med(x[1])).map(([l, id]) => `<span class="it">${mthumb(med(id))}<b>${l}</b></span>`)
    : r.media.map((it) => `<span class="it">${mthumb(med(it.id))}<span><b>${esc(it.label)}</b><br>${esc(it.owners.map((o) => subj(o.sid).name).join(', '))}</span></span>`);
  ask(`<h2>Exactly what Sand.ai receives</h2>
    <p>${Number(s.duration)} s · ${esc(S.project.aspectRatio)} · ${money(costOf(s))} (${pl.api})</p>
    <div class="sentmedia">${pics.join('') || '<span class="mini">No files are sent with this scene.</span>'}</div>
    ${errors.map((x) => `<div class="err">${esc(x)}</div>`).join('')}${warnings.map((x) => `<div class="warnt">${esc(x)}</div>`).join('')}
    <pre class="sent">${esc(r.prompt) || '(no prompt)'}</pre>
    <p class="mini">The lines at the top were written for you from the names and photos on the right. ${r.prompt.length.toLocaleString()} of 20,000 characters.</p>`, null, true);
}
async function refineScene(s) {
  if (!String(s.prompt || '').trim()) return toast('Write a sentence or two about what happens first, then Refine can shape it.');
  const ta = $('#prompt'), a0 = ta.selectionStart, b0 = ta.selectionEnd, part = b0 - a0 >= 15 && b0 - a0 < s.prompt.length - 5 ? { start: a0, end: b0 } : null;
  const btn = $('[data-act=refine]'); if (btn) { btn.disabled = true; btn.textContent = 'Refining…'; }
  try {
    await flush(); const out = await api('POST', `/api/scenes/${s.id}/refine`, part || {});
    if (out.prompt.trim() === s.prompt.trim()) { toast(out.notes[0] || 'Nothing needed changing.'); return; }
    const use = await ask(`<h2>${part ? 'Refined passage' : 'Refined prompt'}</h2>${out.notes.map((x) => `<p class="hint" style="margin-bottom:4px">${esc(x)}</p>`).join('')}
      <div class="cols"><div><b>Yours</b><pre class="sent">${esc(s.prompt)}</pre></div><div><b>Refined</b><pre class="sent">${esc(out.prompt)}</pre></div></div>
      <p class="mini">Nothing changes unless you choose the refined version, and you can undo it afterwards. Tip: select part of the prompt first to refine only that part.</p>`, 'Use the refined version', true, 'Keep mine');
    if (use) replacePrompt(s, out.prompt, 'Refined version in use.');
  } catch (e) { showError(e); } finally { $('#editor')._sigs.chips = null; edDerived(); }
}
// Shots as rows: reorder, retime, add or remove, then write them back into the prompt.
function editShots(s) {
  const parts = SH.splitShots(s.prompt); if (!parts) return; const d = $('#dlg'); let shots = parts.shots.map((x) => ({ seconds: x.seconds, text: x.text }));
  const read = () => { $$('#dlg-in .shotrow').forEach((row, i) => { shots[i].seconds = Math.max(0.5, Number($('input', row).value) || 0.5); shots[i].text = $('textarea', row).value; }); };
  const draw = () => {
    let at = 0; const total = shots.reduce((n, x) => n + x.seconds, 0), ok = Number.isInteger(total) && total >= 4 && total <= 30;
    d.className = 'wide';
    $('#dlg-in').innerHTML = `<h2>Shots in "${esc(s.name || 'this scene')}"</h2><p class="hint">Reorder, retime, add or remove shots. Times are recalculated so the shots follow one another with no gaps, and the clip length follows the total.</p>
      <div style="max-height:56vh;overflow:auto">${shots.map((x, i) => { const a = at; at += x.seconds; return `<div class="shotrow" data-i="${i}"><div><input type="number" min="0.5" step="0.5" value="${x.seconds}"> s<div class="t">${a.toFixed(1)}–${at.toFixed(1)}</div></div><textarea>${esc(x.text)}</textarea><div class="mv"><button class="btn small" data-sh="up" ${i ? '' : 'disabled'}>↑</button><button class="btn small" data-sh="down" ${i < shots.length - 1 ? '' : 'disabled'}>↓</button><button class="btn small" data-sh="rm" ${shots.length > 1 ? '' : 'disabled'}>✕</button></div></div>`; }).join('')}</div>
      <p style="margin:8px 0 0">Total: <b>${total} s</b>${ok ? '' : ' <span class="warnt">A clip must be a whole number of seconds from 4 to 30.</span>'}</p>
      <div class="acts"><button class="btn" data-sh="add">+ Add a shot</button><span class="grow"></span><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-sh="save" ${ok ? '' : 'disabled'}>Save shots</button></div>`;
  };
  d.onchange = (e) => { read(); if (!e.target.matches('textarea')) draw(); }; // a change of seconds redraws the times; redrawing after editing text would swallow the click on Save
  d.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    const a = b.dataset.sh, row = b.closest('.shotrow'), i = row ? +row.dataset.i : -1; if (!a) return; read();
    if (a === 'up') shots.splice(i - 1, 0, shots.splice(i, 1)[0]); else if (a === 'down') shots.splice(i + 1, 0, shots.splice(i, 1)[0]); else if (a === 'rm') shots.splice(i, 1);
    else if (a === 'add') shots.push({ seconds: 3, text: 'Cut to ' });
    else if (a === 'save') { const text = SH.joinShots({ pre: parts.pre, shots, post: parts.post }), total = shots.reduce((n, x) => n + x.seconds, 0); d.close(); (undo[s.id] = undo[s.id] || []).push({ prompt: s.prompt, duration: s.duration }); $('#prompt').value = text; $('#editor [data-f=duration]').value = total; patchScene(s, { prompt: text, duration: total }); toast('Shots saved.', 'Undo', () => undoPrompt(s), 10000); return; }
    draw();
  };
  d.oncancel = null; draw(); d.showModal();
}
$('#editor').addEventListener('input', (e) => {
  const s = cur(); if (!s) return;
  if (e.target.dataset.note) { const notes = Object.assign({}, s.notes); notes[e.target.dataset.note] = e.target.value; patchScene(s, { notes }); return; }
  const f = e.target.dataset.f; if (!f) return;
  let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (f === 'duration' || f === 'episode') v = v === '' ? '' : Number(v);
  patchScene(s, { [f]: v });
  if (f === 'episode') { clearTimeout(renderEditor.t); renderEditor.t = setTimeout(renderList, 600); }
});
$('#editor').addEventListener('change', (e) => {
  const s = cur(); if (!s) return;
  if (e.target.id === 'cont') { patchScene(s, { continueFrom: e.target.checked }); if (e.target.checked) captureNeeded(); }
  else if (e.target.dataset.look) patchScene(s, { look: Object.assign({}, s.look, { [e.target.dataset.look]: e.target.value }) });
});
$('#editor').addEventListener('change', (e) => { if (e.target.id === 'ck-first') { S.project.checklistFirst = e.target.checked; api('PATCH', '/api/project', { checklistFirst: e.target.checked }).catch(showError); S.project.scenes.forEach(updateRow); edDerived(true); totals(); return; } const s = cur(); if (e.target.id === 'attach' && e.target.value && s) patchScene(s, { refs: s.refs.concat(e.target.value), exclude: s.exclude.filter((x) => x !== e.target.value) }); });
$('#editor').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'), s = cur(); if (!b || !s) return; const a = b.dataset.act;
  const tk = b.closest('[data-take]'), t = tk && s.takes.find((x) => x.id === tk.dataset.take);
  const sid = b.dataset.sid || (b.closest('[data-sid]') || { dataset: {} }).dataset.sid;
  try {
    if (a === 'gen') preflight([s.id], true);
    else if (a === 'preview') previewScene(s);
    else if (a === 'refine') refineScene(s);
    else if (a === 'shots') editShots(s);
    else if (a === 'seq') openSequences(s.sequence, s.id);
    else if (a === 'board') openBoard({ sid: s.id });
    else if (a === 'review' && t) { const r = await api('POST', `/api/takes/${t.id}/review`); t.review = r.review; $('#editor')._sigs.takes = null; edTakes(true); }
    else if (a === 'reviewshow' && t) showReview(s, t);
    else if (a === 'undo') undoPrompt(s);
    else if (a === 'fix') { const f = R(s).fixes[+b.dataset.i]; if (f && f.type === 'duration') { patchScene(s, { duration: f.value }); $('#editor [data-f=duration]').value = f.value; } }
    else if (a === 'q-both') patchScene(s, { asked: s.asked.concat(b.dataset.a) });
    else if (a === 'q-one') patchScene(s, { asked: s.asked.concat(b.dataset.a), exclude: s.exclude.concat(b.dataset.a) });
    else if (a === 'leaveout') patchScene(s, { refs: s.refs.filter((x) => x !== sid), exclude: s.exclude.includes(sid) ? s.exclude : s.exclude.concat(sid), asked: s.asked.includes(sid) ? s.asked : s.asked.concat(sid) });
    else if (a === 'bringback') patchScene(s, { exclude: s.exclude.filter((x) => x !== sid) });
    else if (a === 'addphoto') chooseFiles(ANY, true, (fs) => addFilesTo(sid, fs));
    else if (a === 'ck-camera') openCamera();
    else if (a === 'ck-sheet') { b.disabled = true; b.textContent = 'Making…'; try { await makeSheetFor(sid); await softSync(); } catch (err) { if (err.needsDesc) openLibrary(err.message, sid); else throw err; } finally { b.disabled = false; } }
    else if (a === 'ck-dur') { const v = Number(b.dataset.v); patchScene(s, { duration: v }); $('#editor [data-f=duration]').value = v; }
    else if (a === 'ck-voice') { openLibrary(`Describe how ${subj(sid).name} sounds in the Voice box: accent, where they are from, age.`, sid); setTimeout(() => { const f = $(`#lib .card[data-id="${sid}"] [data-lf=voice]`); if (f) f.focus(); }, 300); }
    else if (a === 'ck-sort') { const q = SH.seqOf(s, S.project), rank = (id) => ({ place: 0, person: 1, prop: 2 })[subj(id).kind] ?? 3; const r = await api('PATCH', '/api/sequences/' + s.sequence, { refs: q.refs.slice().sort((x, y) => rank(x) - rank(y)) }); S.project.sequences[s.sequence] = r.sequence; S.project.scenes.forEach(updateRow); edDerived(true); }
    else if (a === 'ck-nostill') patchScene(s, { startOnStill: false });
    else if (a === 'addname') { await flush(); const r = await api('POST', '/api/subjects', { name: b.dataset.n }); await sync(); toast(`${b.dataset.n} added. Drop a photo on the card to keep ${b.dataset.n} consistent.`); const c = $(`#cast .cc[data-id="${r.id}"]`); if (c) c.scrollIntoView({ block: 'nearest' }); }
    else if (a === 'ignorename') { S.project.ignoredNames = (S.project.ignoredNames || []).concat(b.dataset.n); await api('PATCH', '/api/project', { ignoredNames: S.project.ignoredNames }); edDerived(); }
    else if (a === 'tpl') {
      const text = TEMPLATES[b.dataset.t](Number(s.duration)), ta = $('#prompt');
      if (ta.value.trim() && !await ask('<h2>Replace the prompt?</h2><p>The outline replaces what is in the box now. Hints in ‹angle marks› are placeholders to write over.</p>', 'Replace')) return;
      replacePrompt(s, text, 'Outline inserted.'); ta.focus();
    }
    else if (a === 'clearframe') { e.stopPropagation(); patchScene(s, { [b.dataset.key]: null }); }
    else if (a === 'pickframe') pickFrame(s, b.dataset.key);
    else if (a === 'choose' && t) { patchScene(s, { chosen: s.chosen === t.id ? null : t.id }); renderStrip(); captureFrame(s, t).then(() => S.project.scenes.forEach(updateRow)); }
    else if (a === 'redo' && t) redoFrom(s, t);
    else if (a === 'details' && t) takeDetails(s, t);
    else if (a === 'rmtake' && t) { await flush(); await api('DELETE', '/api/takes/' + t.id); await sync(); }
  } catch (err) { showError(err); }
});
$('#editor').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && cur()) { e.preventDefault(); preflight([sel], true); } });

// ---------- uploads ----------
let onFiles = null;
function chooseFiles(accept, multiple, cb) { onFiles = cb; const f = $('#file'); f.accept = accept; f.multiple = multiple; f.click(); }
$('#file').addEventListener('change', (e) => { const cb = onFiles; onFiles = null; const fs = [...e.target.files]; e.target.value = ''; if (cb && fs.length) cb(fs); });
const ANY = 'image/png,image/jpeg,image/webp,video/mp4,video/quicktime,audio/mpeg,audio/wav,.mp3,.wav,.mov,.mp4', IMG = 'image/png,image/jpeg,image/webp';
function mediaLength(f, tag) { return new Promise((res) => { const el = document.createElement(tag), url = URL.createObjectURL(f); const done = (v) => { URL.revokeObjectURL(url); res(v); }; el.preload = 'metadata'; el.onloadedmetadata = () => done(isFinite(el.duration) ? el.duration : null); el.onerror = () => done(null); setTimeout(() => done(null), 8000); el.src = url; }); }
async function checkFile(f) { // limits from Sand.ai's prompt guide
  const kind = f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : f.type.startsWith('audio/') ? 'audio' : null, mb = f.size / 1048576;
  if (kind === 'image') {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error(`${f.name}: use a PNG, JPEG or WebP image.`);
    if (mb >= 30) throw new Error(`${f.name}: images must be under 30 MB.`);
    const bmp = await createImageBitmap(f).catch(() => null); if (!bmp) throw new Error(`${f.name}: this image could not be read.`);
    const w = bmp.width, h = bmp.height; bmp.close();
    if (w < 16 || h < 16 || w > 10000 || h > 10000) throw new Error(`${f.name}: each side must be 16 to 10,000 pixels (this one is ${w} × ${h}).`);
    if (w * h > 16e6) throw new Error(`${f.name}: this photo is too large (${(w * h / 1e6).toFixed(1)} million pixels; the limit is 16 million). Save a smaller copy and try again.`);
    return { kind };
  }
  if (kind === 'video' || kind === 'audio') {
    if (kind === 'video' && !/^video\/(mp4|quicktime)$/.test(f.type)) throw new Error(`${f.name}: use an MP4 or MOV video.`);
    if (kind === 'audio' && !/^audio\/(mpeg|mp3|wav|x-wav|wave)$/.test(f.type)) throw new Error(`${f.name}: use a WAV or MP3 file.`);
    if (mb > (kind === 'video' ? 200 : 15)) throw new Error(`${f.name}: ${kind === 'video' ? 'videos can be up to 200 MB' : 'audio clips can be up to 15 MB'}.`);
    const d = await mediaLength(f, kind);
    if (d != null && (d < 2 || d > 30.05)) throw new Error(`${f.name}: a reference ${kind} must be 2 to 30 seconds long (this one is ${d.toFixed(1)} s).`);
    return { kind, duration: d, unknownLength: d == null };
  }
  throw new Error(`${f.name}: use a photo (PNG, JPEG, WebP), a video (MP4, MOV) or audio (WAV, MP3).`);
}
async function uploadFile(f, params) {
  const info = await checkFile(f), q = new URLSearchParams(Object.assign({ name: f.name }, params || {}));
  if (info.duration) q.set('duration', info.duration.toFixed(1));
  const r = await fetch('/api/media?' + q, { method: 'POST', headers: { 'Content-Type': f.type }, body: f });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Upload failed.');
  if (info.unknownLength) toast(`${f.name} was added, but its length could not be read here. Reference clips must be 2 to 30 seconds.`, null, null, 9000);
  return d;
}
// A dropped file becomes a new card. All it needs is a name.
async function addNew(files) {
  let firstErr = null, firstId = null;
  await flush().catch(() => {});
  for (const f of files) { try { const r = await uploadFile(f, { newSubject: 1 }); firstId = firstId || r.subjectId; } catch (e) { firstErr = firstErr || e; } }
  await softSync(); if (firstErr) showError(firstErr);
  if (Object.values(S.project.subjects).filter((u) => !u.named).length > 1) return tagUploads(); // several at once: name them together
  const inp = firstId && $(`#cast .cc[data-id="${firstId}"] .cname`); if (inp) { inp.scrollIntoView({ block: 'nearest' }); inp.focus(); }
}
// ---------- name many uploads on one screen ----------
const VIEW_WORDS = { front: 'front view', side: 'side view', profile: 'side view', back: 'back view', left: 'on the left', right: 'on the right' };
function guessFromFile(file) { // "nene_front.png" -> NeNe, front view. Camera names like IMG_4032 give nothing.
  const words = String(file || '').replace(/\.[a-z0-9]+$/i, '').split(/[\s_\-.()]+/).filter(Boolean); let where = '';
  const rest = words.filter((w) => { const v = VIEW_WORDS[w.toLowerCase()]; if (v) { where = where || v; return false; } return !/^(img|dsc|dscn|pxl|photo|image|screenshot|screen|shot|untitled|copy|final|view|at|am|pm|v?\d+)$/i.test(w); });
  let name = rest.join(' ').trim(); if (name.length < 2) name = '';
  const known = Object.values(S.project.subjects).find((u) => u.named && SH.forms(u).includes(name.toLowerCase())); if (known) name = known.name;
  else if (name && name === name.toLowerCase()) name = name.replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  return { name, where };
}
function tagUploads() {
  const d = $('#dlg'), ids = Object.keys(S.project.subjects).filter((id) => !subj(id).named); if (!ids.length) return;
  const rows = ids.map((id) => { const m = firstMedia(id), g = guessFromFile(m && m.name); return { id, m, name: g.name, where: g.where, kind: subj(id).kind }; });
  const existing = () => Object.values(S.project.subjects).filter((u) => u.named);
  const hint = (r) => { const low = r.name.trim().toLowerCase(); if (!low) return ''; if (existing().some((u) => SH.forms(u).includes(low))) return 'Adds a photo to ' + existing().find((u) => SH.forms(u).includes(low)).name; const twin = rows.filter((x) => x.name.trim().toLowerCase() === low).length; return twin > 1 ? `${twin} photos of the same ${SH.KINDS[r.kind][0].toLowerCase()}` : ''; };
  d.className = 'wide';
  $('#dlg-in').innerHTML = `<h2>Name your uploads</h2><p class="hint">Type who or what each one is, then press Tab for the next. Give several photos the same name and they become views of one character. A name you already use adds the photo to that character. Anything left blank stays unnamed for later.</p>
    <datalist id="tagnames">${existing().map((u) => `<option value="${esc(u.name)}">`).join('')}</datalist>
    <div class="taggrid">${rows.map((r, i) => `<div class="tagcard ${r.name ? 'done' : ''}" data-i="${i}"><div class="big">${r.m && r.m.kind === 'image' ? `<img src="/files/uploads/${esc(r.m.file)}" alt="">` : r.m && r.m.kind === 'video' ? '▶' : '♪'}</div><div class="fn" title="${esc(r.m ? r.m.name : '')}">${esc(r.m ? r.m.name : '')}</div>
      <input type="text" data-t="name" list="tagnames" value="${esc(r.name)}" placeholder="Name" autocomplete="off">
      <div class="two"><select data-t="kind" title="What this is">${Object.keys(SH.KINDS).map((k) => `<option value="${k}" ${r.kind === k ? 'selected' : ''}>${SH.KINDS[k][0]}</option>`).join('')}</select><select data-t="where" title="Which view this photo shows"><option value="">Any view</option>${['front view', 'side view', 'back view', 'on the left', 'on the right'].map((v) => `<option ${r.where === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="same">${esc(hint(r))}</div></div>`).join('')}</div>
    <p style="margin:10px 0 0" id="tag-count"></p>
    <div class="acts"><button class="btn" data-x="0">Later</button><button class="btn primary" data-tag="save">Save names</button></div>`;
  const count = () => { const n = rows.filter((r) => r.name.trim()).length; $('#tag-count').textContent = `${n} of ${rows.length} named.`; };
  d.oninput = (e) => { const c = e.target.closest('.tagcard'); if (!c || !e.target.dataset.t) return; const r = rows[+c.dataset.i]; r[e.target.dataset.t] = e.target.value; c.classList.toggle('done', !!r.name.trim()); $$('#dlg-in .tagcard').forEach((el) => { $('.same', el).textContent = hint(rows[+el.dataset.i]); }); count(); };
  d.onchange = d.oninput; d.oncancel = () => { d.oninput = null; };
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x !== undefined) { d.oninput = null; return d.close(); }
    if (b.dataset.tag === 'save') { b.disabled = true; try { await flush(); const r = await api('POST', '/api/subjects/tag', { items: rows.filter((x) => x.name.trim()).map((x) => ({ subjectId: x.id, name: x.name, kind: x.kind, where: x.where })) }); d.oninput = null; d.close(); await softSync(); toast(`${plural(r.named, 'new name')} saved${r.merged ? ', and ' + plural(r.merged, 'photo') + ' added to existing ones' : ''}.`); if ($('#prompt')) $('#prompt').focus(); } catch (err) { b.disabled = false; showError(err); } }
  };
  count(); d.showModal(); const first = $('#dlg-in .tagcard:not(.done) input[data-t=name]') || $('#dlg-in input[data-t=name]'); if (first) first.focus();
}
async function addFilesTo(sid, files) { // another photo of someone who already has a card
  let firstErr = null; await flush().catch(() => {});
  for (const f of files) { try { await uploadFile(f, { subject: sid }); } catch (e) { firstErr = firstErr || e; } }
  await softSync(); if (firstErr) showError(firstErr); else if (subjMedia(sid).length > 1) toast(`${subj(sid).name} now has ${subjMedia(sid).length} files. All of them are sent as views of the same ${SH.KINDS[subj(sid).kind][0].toLowerCase()}.`);
}
function pickFrame(s, key) {
  const d = $('#dlg'), ids = Object.keys(S.project.media).filter((id) => med(id).kind === 'image' && med(id).file);
  const owner = (id) => Object.values(S.project.subjects).filter((u) => u.media.some((m) => m.id === id)).map((u) => u.name).join(', ');
  d.className = '';
  $('#dlg-in').innerHTML = `<h2>Choose the picture the clip ${key === 'firstFrame' ? 'starts' : 'ends'} on</h2><p class="hint">The clip ${key === 'firstFrame' ? 'opens' : 'finishes'} on this exact image. A scene with a start picture cannot also send character photos.</p>
    <div class="pick">${ids.map((id) => `<button data-id="${id}"><img src="/files/uploads/${esc(med(id).file)}" alt="">${esc(owner(id) || med(id).name)}</button>`).join('') || '<p class="hint">No photos yet.</p>'}</div>
    <div class="acts"><button class="btn" data-up="1">Upload a new image…</button><span class="grow"></span><button class="btn" data-x="0">Cancel</button></div>`;
  d.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) { patchScene(s, { [key]: b.dataset.id }); d.close(); }
    else if (b.dataset.up) { d.close(); chooseFiles(IMG, false, async (fs) => { try { await flush(); const r = await uploadFile(fs[0]); S.project.media[r.id] = r.media; patchScene(s, { [key]: r.id }); } catch (err) { showError(err); } }); }
    else if (b.dataset.x !== undefined) d.close();
  };
  d.oncancel = null; d.onchange = null; d.showModal();
}

// ---------- characters and references panel ----------
const castAll = () => store.get('castFilter') !== 'scene';
// What the open scene sends, against what MAGI-2 accepts in one clip: 10 photos, 5 videos, 5 audio clips.
function castMeter() {
  const s = cur(), el = $('#castmeter'), L = SH.LIMITS, n = { image: 0, video: 0, audio: 0 }, over = new Set(), inScene = s ? SH.attached(s, S.project) : [];
  const all = Object.keys(S.project.subjects).length;
  $$('#castfilter button').forEach((b) => { b.classList.toggle('on', (b.dataset.v === 'all') === castAll()); b.textContent = b.dataset.v === 'all' ? `Everyone (${all})` : `This scene (${inScene.length})`; });
  if (!s || !all) { el.hidden = true; return { inScene, over }; }
  el.hidden = false;
  if (SH.modeOf(s, S.project) === 'frames') { el.className = 'meter'; el.innerHTML = 'This scene starts on a picture, so no reference files are sent with it.'; return { inScene, over }; }
  const sl = SH.sendList(s, S.project); sl.items.forEach((it) => { n[it.kind]++; });
  for (const sid of inScene) if (subjMedia(sid).some((m) => sl.dropped.includes(m.id))) over.add(sid);
  const part = (k, word) => `<span class="${n[k] >= L[k] ? 'full' : ''}"><b>${n[k]}</b>/${L[k]} ${word}</span>`;
  el.className = 'meter' + (sl.dropped.length ? ' over' : '');
  el.innerHTML = `<span class="t" title="MAGI-2 accepts up to ${L.image} photos, ${L.video} videos and ${L.audio} audio clips in one clip">This scene sends</span>${part('image', 'photos')}${part('video', 'video')}${part('audio', 'audio')}`
    + (sl.dropped.length ? `<div class="warnt">${plural(sl.dropped.length, 'file')} over the limit will be left out. Leave someone out of the scene, or keep one sheet per character.</div>` : '');
  return { inScene, over };
}
$('#castfilter').onclick = (e) => { const v = e.target.dataset.v; if (!v) return; store.set('castFilter', v); renderCast(); };
function renderCast() {
  const p = S.project, every = Object.keys(p.subjects).sort((a, b) => (subj(a).named ? 1 : 0) - (subj(b).named ? 1 : 0) || (subj(a).name || '').localeCompare(subj(b).name || ''));
  const focusId = document.activeElement && document.activeElement.classList.contains('cname') ? document.activeElement.closest('.cc').dataset.id : null;
  const { inScene, over } = castMeter(), only = !castAll() && cur();
  // Uploads that still need a name always show, so nothing is lost from view while the list is narrowed.
  const ids = only ? every.filter((id) => !subj(id).named || inScene.includes(id) || id === focusId) : every;
  $('#cast').innerHTML = ids.map((id) => {
    const u = subj(id), ms = subjMedia(id), m = ms[0] && med(ms[0].id);
    const pic = m ? (m.kind === 'image' ? `<img src="/files/uploads/${esc(m.file)}" alt="">` : m.kind === 'video' ? '▶ video' : '♪ audio') : 'add<br>photo';
    return `<div class="cc ${u.named ? '' : 'unnamed'} ${over.has(id) ? 'overlimit' : ''}" data-id="${id}"${over.has(id) ? ' title="Some of these files are over what one clip can carry, so they are left out of this scene."' : ''}><div class="pic ${m ? '' : 'none'}" data-cact="pic" title="${m ? (u.named ? 'Click to put ' + esc(u.name) + ' in the prompt. Drop another photo here to add an angle.' : 'Type a name first') : 'Click to add a photo'}">${pic}${ms.length > 1 ? `<span class="cnt">${ms.length}</span>` : ''}</div>
      <div class="info"><input class="cname" value="${esc(u.name)}" placeholder="Type a name, then Enter" aria-label="Name">
      <div class="sub"><select class="ckind" title="What this is">${Object.keys(SH.KINDS).map((k) => `<option value="${k}" ${u.kind === k ? 'selected' : ''}>${SH.KINDS[k][0]}</option>`).join('')}</select><a data-cact="more">details</a></div></div></div>`;
  }).join('') || (only && every.length ? '<p class="hint" style="padding:8px">Nobody is in this scene yet. Use a name in the prompt and they appear here, or choose Everyone to see the whole cast.</p>' : '<p class="hint" style="padding:8px">No one here yet. Add the people, places and props that should look the same in every scene.</p>');
  if (focusId) { const i = $(`#cast .cc[data-id="${focusId}"] .cname`); if (i) i.focus(); }
  const un = every.filter((id) => !subj(id).named).length, tb = $('#tagbtn'); tb.hidden = un < 2; tb.textContent = `Name ${un} uploads`;
}
$('#tagbtn').onclick = () => tagUploads();
function insertName(text) {
  const ta = $('#prompt'); if (!ta) return;
  const pos = ta.selectionStart, before = ta.value.slice(0, pos), sp = before && !/\s$/.test(before) ? ' ' : '';
  ta.setRangeText(sp + text + ' ', pos, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus();
}
$('#cast').addEventListener('mousedown', (e) => { if (e.target.closest('[data-cact=pic]')) e.preventDefault(); }); // keep the cursor in the prompt
$('#cast').addEventListener('click', (e) => {
  const c = e.target.closest('.cc'), a = e.target.closest('[data-cact]'); if (!c || !a) return; const id = c.dataset.id, u = subj(id);
  if (a.dataset.cact === 'more') openLibrary(null, id);
  else if (!subjMedia(id).length) chooseFiles(ANY, true, (fs) => addFilesTo(id, fs));
  else if (!u.named) $('.cname', c).focus();
  else insertName(u.name);
});
async function saveCard(c, body, moveOn) {
  try {
    await flush(); await api('PATCH', '/api/subjects/' + c.dataset.id, body); await softSync();
    if (moveOn) { const n = $('#cast .cc.unnamed .cname'); if (n) n.focus(); else if ($('#prompt')) $('#prompt').focus(); } // next card to name, or on to the prompt
  } catch (err) { showError(err); renderCast(); }
}
$('#cast').addEventListener('change', (e) => {
  const c = e.target.closest('.cc'); if (!c) return;
  if (e.target.classList.contains('cname')) { const v = e.target.value.trim(), go = enterOn === e.target; enterOn = null; if (v && v !== subj(c.dataset.id).name) saveCard(c, { name: v }, go); else e.target.value = subj(c.dataset.id).name; }
  else if (e.target.classList.contains('ckind')) saveCard(c, { kind: e.target.value });
});
let enterOn = null;
$('#cast').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList.contains('cname')) { e.preventDefault(); enterOn = e.target; e.target.blur(); } });
$('#castdrop').onclick = () => chooseFiles(ANY, true, addNew);
['dragover', 'dragleave', 'drop'].forEach((ev) => $('#castpane').addEventListener(ev, (e) => {
  if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return; e.preventDefault();
  const card = e.target.closest('.cc'), zone = $('#castdrop');
  $$('#cast .cc.over').forEach((x) => x.classList.remove('over')); zone.classList.remove('over');
  if (ev === 'dragover') (card || zone).classList.add('over');
  if (ev === 'drop') { const fs = [...e.dataTransfer.files]; if (card) addFilesTo(card.dataset.id, fs); else addNew(fs); }
}));

// ---------- details dialog (kept out of the way) ----------
function usedIn(sid) { return S.project.scenes.filter((s) => SH.attached(s, S.project).includes(sid)).length; }
function renderLib(focus) {
  const p = S.project, ids = Object.keys(p.subjects).sort((a, b) => (a === focus ? -1 : b === focus ? 1 : 0) || (subj(a).named ? 1 : 0) - (subj(b).named ? 1 : 0) || (subj(a).name || '').localeCompare(subj(b).name || ''));
  $('#lib').innerHTML = ids.map((id) => {
    const u = subj(id), n = usedIn(id);
    const media = u.media.filter((m) => med(m.id)).map((m) => { const x = med(m.id); return `<div class="mrow" data-mid="${m.id}">${mthumb(x)}<input type="text" data-where="1" list="views" value="${esc(m.where)}" placeholder="${x.kind === 'image' ? 'optional: front view, or: on the left' : x.kind + (x.duration ? ', ' + x.duration + ' s' : '')}" title="${esc(x.name)}"><button class="x" data-lact="rmmedia" title="Remove this file">×</button></div>`; }).join('');
    return `<div class="card ${u.named ? '' : 'unnamed'}" data-id="${id}">
      <label style="margin-top:0">Name${u.named ? '' : ' <b class="warnt">(required)</b>'}</label><input type="text" data-lf="name" value="${esc(u.name)}" placeholder="How prompts should call it, e.g. Maggie">
      <label>Also called (separate with commas)</label><input type="text" data-lf="aliases" value="${esc(u.aliases || '')}" placeholder="e.g. her cousin, May">
      ${u.kind === 'person' ? `<label>Voice <span class="mini">(accent, where they're from, age; added to every clip they speak in)</span></label><input type="text" data-lf="voice" value="${esc(u.voice || '')}" placeholder="e.g. young woman from Atlanta, Georgia, Atlanta accent, quick and confident">` : ''}
      ${canSheet(id) ? `<label>Describe it <span class="mini">(used to make its ${SHEET_KIND[u.kind || 'person']})</span></label><textarea data-lf="desc" rows="2" placeholder="${esc(DESC_HINT[u.kind || 'person'])}">${esc(u.desc || '')}</textarea>` : ''}
      <label>What to keep, and what to leave out</label><input type="text" data-lf="note" value="${esc(u.note)}" placeholder="${esc(SH.KINDS[u.kind][1])}">
      <div class="picks"><span class="h">Keep</span>${SH.KEEP[u.kind].map((k) => `<button data-keep="${k}" class="${(u.keep || []).includes(k) || (!u.keep && new RegExp('\\b' + k + '\\b', 'i').test((u.note || '').split(/Leave out/i)[0])) ? 'on' : ''}">${k}</button>`).join('')}</div>
      <div class="picks"><span class="h">Leave out</span>${SH.LEAVE[u.kind].map((k) => `<button data-leave="${k}" class="${(u.leave || []).includes(k) || (!u.leave && new RegExp('\\b' + k + '\\b', 'i').test((u.note || '').split(/Leave out/i)[1] || '')) ? 'on' : ''}">${k}</button>`).join('')}</div>
      <label>Files${u.media.length > 1 ? ' (say which view each one is)' : ''}</label>${media || '<div class="mini">No file yet, so scenes describe this in words only.</div>'}
      <div class="ready"><span class="${u.media.length ? 'y' : ''}">${u.media.length ? '✓' : '○'} has a file</span><span class="${/keep/i.test(u.note || '') ? 'y' : ''}">${/keep/i.test(u.note || '') ? '✓' : '○'} says what to keep</span><span class="${/leave out|can change|not the/i.test(u.note || '') ? 'y' : ''}">${/leave out|can change|not the/i.test(u.note || '') ? '✓' : '○'} says what to leave out</span>${u.media.length > 1 ? `<span class="${u.media.every((m) => m.where) ? 'y' : ''}">${u.media.every((m) => m.where) ? '✓' : '○'} each view labeled</span>` : ''}</div>
      <div class="foot"><span><button class="btn small" data-lact="addfiles">+ Add files</button> <button class="btn small" data-lact="share" title="For one picture with two people in it">+ Shared picture</button>${canSheet(id) && S.config.stills ? ` <button class="btn small" data-lact="makesheet" title="Draws it from its photos, or from the description above">Make a ${SHEET_KIND[u.kind || 'person']} · about ${money(STILL_COST)}</button>` : ''}</span><span>${n ? 'In ' + plural(n, 'scene') : 'Not used yet'} <button class="btn small" data-lact="del">Delete</button></span></div></div>`;
  }).join('') || '<p class="hint">Nothing here yet.</p>';
}
let libFocus = null;
function openLibrary(msg, focus) { libFocus = focus || null; flush().then(() => { $('#lib-msg').innerHTML = msg ? `<div class="issues warn">${esc(msg)}</div>` : ''; renderLib(libFocus); if (!$('#libdlg').open) $('#libdlg').showModal(); $('#lib').scrollTop = 0; }).catch(showError); }
function libError(e) { $('#lib-msg').innerHTML = `<div class="issues bad">${esc(e.message || e)}</div>`; }
$('#openlib').onclick = () => openLibrary();
$('#lib-done').onclick = () => $('#libdlg').close();
$('#libdlg').addEventListener('close', () => { sync().catch(showError); });
$('#lib-add').onclick = () => chooseFiles(ANY, true, async (fs) => { for (const f of fs) { try { await uploadFile(f, { newSubject: 1 }); } catch (e) { libError(e); } } await sync(true); renderLib(libFocus); });
$('#lib-new').onclick = async () => { try { await api('POST', '/api/subjects', {}); await sync(true); renderLib(libFocus); const f = $('#lib .card.unnamed input[data-lf=name]'); if (f) f.focus(); } catch (e) { libError(e); } };
$('#lib').addEventListener('change', async (e) => {
  const c = e.target.closest('.card'); if (!c) return; const id = c.dataset.id, u = subj(id);
  try {
    if (e.target.dataset.lf) await api('PATCH', '/api/subjects/' + id, { [e.target.dataset.lf]: e.target.value });
    else if (e.target.dataset.where) { const mid = e.target.closest('.mrow').dataset.mid; await api('PATCH', '/api/subjects/' + id, { media: u.media.map((m) => m.id === mid ? { id: m.id, where: e.target.value } : m) }); }
    else return;
    $('#lib-msg').innerHTML = ''; await sync(true); renderLib(libFocus);
  } catch (err) { libError(err); renderLib(libFocus); }
});
$('#lib').addEventListener('click', async (e) => { // ticking a choice rewrites the note
  const k = e.target.closest('[data-keep],[data-leave]'), c = e.target.closest('.card'); if (!k || !c) return;
  k.classList.toggle('on'); const on = (attr) => $$(`[data-${attr}].on`, c).map((x) => x.dataset[attr]);
  try { await api('PATCH', '/api/subjects/' + c.dataset.id, { keep: on('keep'), leave: on('leave') }); await sync(true); renderLib(libFocus); } catch (err) { libError(err); }
});
$('#lib').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-lact]'), c = e.target.closest('.card'); if (!b || !c) return; const id = c.dataset.id, u = subj(id), a = b.dataset.lact;
  try {
    if (a === 'addfiles') chooseFiles(ANY, true, async (fs) => { try { for (const f of fs) await uploadFile(f, { subject: id }); } catch (err) { libError(err); } await sync(true); renderLib(libFocus); });
    else if (a === 'makesheet') { const ta = c.querySelector('[data-lf=desc]'); if (ta && ta.value.trim() !== String(u.desc || '').trim()) { await api('PATCH', '/api/subjects/' + id, { desc: ta.value }); u.desc = ta.value.trim(); } b.disabled = true; b.textContent = 'Making…'; try { await makeSheetFor(id); } finally { await sync(true); renderLib(libFocus); } }
    else if (a === 'rmmedia') { const mid = b.closest('.mrow').dataset.mid; await api('PATCH', '/api/subjects/' + id, { media: u.media.filter((m) => m.id !== mid) }); await sync(true); renderLib(libFocus); }
    else if (a === 'del') { const n = usedIn(id); if (n && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = `In ${plural(n, 'scene')}. Delete?`; return; } await api('DELETE', '/api/subjects/' + id); await sync(true); renderLib(libFocus); }
    else if (a === 'share') {
      const others = Object.keys(S.project.media).filter((mid) => med(mid).kind === 'image' && !u.media.some((m) => m.id === mid));
      if (!others.length) return libError(new Error('There are no other photos to share yet.'));
      const box = document.createElement('div'); box.className = 'pick'; box.style.marginTop = '8px';
      box.innerHTML = others.map((mid) => `<button data-share="${mid}"><img src="/files/uploads/${esc(med(mid).file)}" alt="">${esc(med(mid).name)}</button>`).join('');
      box.onclick = async (ev) => { const sb = ev.target.closest('[data-share]'); if (!sb) return; try { await api('PATCH', '/api/subjects/' + id, { media: u.media.concat({ id: sb.dataset.share, where: '' }) }); await sync(true); renderLib(libFocus); $('#lib-msg').innerHTML = '<div class="issues warn">Shared. Now say where each person is in that picture, for example "on the left" and "on the right".</div>'; } catch (err) { libError(err); } };
      const old = $('.pick', c); if (old) old.remove(); else c.appendChild(box);
    }
  } catch (err) { libError(err); }
});

// ---------- the check before every spend ----------
async function preflight(ids, allChecked) {
  try { await flush(); } catch (e) { return showError(e); }
  const scenes = ids.map(scene).filter(Boolean), d = $('#dlg'); if (!scenes.length) return;
  const rows = scenes.map((s) => { const i = issuesOf(s), pl = plan(s); return { s, pl, errors: i.errors, warnings: i.warnings, tips: i.tips, cost: costOf(s), on: !i.errors.length && (allChecked || !s.takes.some((t) => t.status === 'succeeded' || ACTIVE.includes(t.status))) }; });
  const single = rows.length === 1;
  const draw = () => {
    const on = rows.filter((r) => r.on), sum = (a) => a.reduce((n, r) => n + r.cost, 0), secs = (a) => a.reduce((n, r) => n + Number(r.s.duration), 0);
    const bt = on.filter((r) => r.pl.api === 'batch'), warned = on.filter((r) => r.warnings.length).length, blocked = rows.filter((r) => r.errors.length).length, noPhoto = on.filter((r) => r.tips.some((t) => t.type === 'addFile')).length;
    d.className = single ? '' : 'wide';
    const note = (r) => r.errors.map((x) => `<div class="err" style="margin:0">${esc(x)}</div>`).join('') + r.warnings.map((x) => `<div class="warnt">${esc(x)}</div>`).join('') + r.tips.filter((t) => t.type === 'addFile').map((t) => `<div class="mini">${esc(t.text)}</div>`).join('');
    const top = (blocked ? `<div class="issues bad">${plural(blocked, 'scene')} cannot be generated until ${blocked === 1 ? 'it is' : 'they are'} fixed.</div>` : '')
      + (warned ? `<div class="issues warn">${single ? 'This scene has a warning.' : plural(warned, 'scene') + (warned === 1 ? ' has a warning.' : ' have warnings.')} You would be paying for ${warned === 1 ? 'it' : 'them'} as ${warned === 1 ? 'it stands' : 'they stand'}.</div>` : '')
      + (noPhoto && !single ? `<div class="issues tip">${plural(noPhoto, 'scene')} ${noPhoto === 1 ? 'uses a character' : 'use characters'} with no photo yet. They will be described in words, so their look may change from scene to scene.</div>` : '');
    const body = single
      ? `<p style="font-size:15px"><b>${esc(rows[0].s.name || 'This scene')}</b>: ${Number(rows[0].s.duration)} seconds for <b>${money(rows[0].cost)}</b>.</p>${note(rows[0])}`
      : `<div class="pfwrap"><table class="pf"><thead><tr><th></th><th>Scene</th><th class="r">Length</th><th class="r">Cost</th><th>Notes</th></tr></thead><tbody>
        ${rows.map((r, i) => `<tr><td><input type="checkbox" data-i="${i}" ${r.on ? 'checked' : ''} ${r.errors.length ? 'disabled' : ''}></td><td><b>${esc(r.s.name || 'Untitled scene')}</b>${r.s.takes.length ? `<div class="mini">${plural(r.s.takes.length, 'take')} already</div>` : ''}</td><td class="r">${Number(r.s.duration)} s</td><td class="r">${money(r.cost)}</td><td>${note(r) || '<span class="mini">ready</span>'}</td></tr>`).join('')}
        </tbody></table></div><p style="margin:10px 0 0">${plural(on.length, 'scene')}, ${secs(on)} seconds. <b>Total: ${money(sum(on))}</b></p>`;
    $('#dlg-in').innerHTML = `<h2>${single ? 'Generate this scene?' : 'Check before generating'}</h2>${top}${body}
      <p class="mini">${bt.length ? 'Batch price: cheaper, but there is no guaranteed finish time. ' : ''}An estimate from Sand.ai's listed price. Failed takes are not charged.${S.config.mock ? ' Test mode: nothing is charged.' : ''}</p>
      <div class="acts">${!single && warned ? '<button class="btn" data-pf="warn">Leave out scenes with warnings</button>' : ''}<span class="grow"></span><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-pf="go" ${on.length ? '' : 'disabled'}>Generate${single ? '' : ' ' + plural(on.length, 'scene')} · ${money(sum(on))}</button></div>`;
  };
  d.onchange = (e) => { if (e.target.dataset.i !== undefined) { rows[+e.target.dataset.i].on = e.target.checked; draw(); } };
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x !== undefined) d.close();
    else if (b.dataset.pf === 'warn') { rows.forEach((r) => { if (r.warnings.length) r.on = false; }); draw(); }
    else if (b.dataset.pf === 'go') { b.disabled = true; try { await api('POST', '/api/generate', { sceneIds: rows.filter((r) => r.on).map((r) => r.s.id) }); d.close(); await sync(); } catch (err) { d.close(); showError(err); } }
  };
  d.oncancel = null; draw(); d.showModal();
}
$('#genall').onclick = () => { if (checked.size && adv()) return preflight([...checked], true); preflight(S.project.scenes.map((s) => s.id), false); };

// ---------- watch an episode: chosen takes played in order ----------
$('#review').onclick = () => {
  const p = S.project, eps = [...new Set(p.scenes.map((s) => s.episode))].sort((a, b) => a - b), d = $('#dlg'); if (!eps.length) return;
  let ep = (cur() || p.scenes[0]).episode, at = 0;
  const pickTake = (s) => s.takes.find((t) => t.id === s.chosen && t.video) || null;
  const draw = () => {
    const list = p.scenes.filter((s) => s.episode === ep), ready = list.filter(pickTake), secs = ready.reduce((n, s) => n + pickTake(s).duration, 0);
    d.className = 'wide';
    $('#dlg-in').innerHTML = `<h2>Watch ${eps.length > 1 ? `episode <select id="rv-ep">${eps.map((e) => `<option ${e === ep ? 'selected' : ''}>${e}</option>`).join('')}</select>` : 'what you have so far'}</h2>
      <p class="hint">${ready.length} of ${plural(list.length, 'scene')} ${ready.length === 1 ? 'has' : 'have'} a chosen take${secs ? ` (${secs} s)` : ''}. They play in order. Narration and captions are added in your edit.</p>
      <div class="review"><div><video id="rv-video" controls></video><div class="mini" id="rv-now"></div></div>
      <ol>${list.map((s, i) => { const t = pickTake(s); return `<li class="${t ? '' : 'miss'}" data-i="${i}">${esc(s.name || 'Untitled scene')} <span class="mini">${t ? t.duration + ' s' : s.takes.some((x) => x.status === 'succeeded') ? 'pick a take' : 'not generated'}</span></li>`; }).join('')}</ol></div>
      <div class="acts">${ready.length ? `<a class="btn" href="/api/episodes/${ep}/download" download>Download clips (ZIP)</a>${S.config.ffmpeg ? `<a class="btn" href="/api/episodes/${ep}/download?video=1" download>Download as one video</a>` : ''}` : ''}<span class="grow"></span><button class="btn" data-x="0">Close</button></div>`;
    const v = $('#rv-video'), play = (i) => { let j = i; while (j < list.length && !pickTake(list[j])) j++; if (j >= list.length) { $('#rv-now').textContent = ready.length ? 'End.' : 'Choose a take in each scene and they will play here in order.'; return; }
      at = j; v.src = '/files/videos/' + pickTake(list[j]).video; v.play().catch(() => {}); $('#rv-now').textContent = 'Playing: ' + (list[j].name || 'Untitled scene'); $$('#dlg-in li').forEach((li) => li.classList.toggle('now', +li.dataset.i === j)); };
    v.onended = () => play(at + 1);
    $('#dlg-in ol').onclick = (e) => { const li = e.target.closest('li'); if (li && !li.classList.contains('miss')) play(+li.dataset.i); };
    if ($('#rv-ep')) $('#rv-ep').onchange = (e) => { ep = Number(e.target.value); draw(); };
    play(0);
  };
  d.onclick = (e) => { if (e.target.dataset && e.target.dataset.x !== undefined) d.close(); }; d.onchange = null; d.oncancel = null;
  draw(); d.showModal();
};

// ---------- the timeline along the bottom: this episode's scenes with their videos, played in order ----------
const fmtT = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
const bestTake = (x) => x.takes.find((t) => t.id === x.chosen && t.video) || x.takes.slice().reverse().find((t) => t.status === 'succeeded' && t.video) || null; // the chosen take, else the newest finished one
const TL = { ep: null, list: [], i: -1, playing: false, cardTimer: null, sig: '' };
function tlList() { const s = cur(); TL.ep = TL.playing ? TL.ep : (s ? s.episode : null); return S.project.scenes.filter((x) => x.episode === TL.ep); }
function renderStrip() {
  const dock = $('#dock'), s = cur(); if (!s) { dock.hidden = true; return; }
  const list = tlList(), total = list.reduce((n, x) => n + (Number(x.duration) || 0), 0) || 1; TL.list = list; dock.hidden = false;
  const sig = JSON.stringify([list.map((x) => [x.id, x.name, x.duration, x.continueFrom, x.chosen, (bestTake(x) || {}).video, x.takes.some((t) => ACTIVE.includes(t.status))]), sel, TL.i, TL.playing]);
  if (sig !== TL.sig) {
    TL.sig = sig;
    $('#strip').innerHTML = list.map((x, i) => {
      const t = bestTake(x), run = x.takes.some((k) => ACTIVE.includes(k.status));
      return `<button class="${t ? '' : 'empty'} ${run ? 'run' : ''} ${x.id === sel ? 'sel' : ''} ${TL.playing && i === TL.i ? 'now' : ''} ${x.continueFrom ? 'link' : ''}" data-id="${x.id}" data-i="${i}" style="flex:${Number(x.duration) || 1} 1 0" title="${esc(x.name || 'Untitled scene')} · ${Number(x.duration) || 0} s${t ? '' : run ? ' · generating' : ' · not generated yet'}">${t ? `<video muted preload="metadata" src="/files/videos/${esc(t.video)}#t=0.1"></video>` : ''}${x.chosen && t && t.id === x.chosen ? '<span class="tick">✓</span>' : ''}<span class="nm">${esc(x.name || 'Untitled')}${t ? '' : run ? ' · generating…' : ''}</span></button>`;
    }).join('') + '<div class="head" id="tl-head" hidden></div>';
  }
  const ready = list.filter(bestTake).length;
  $('#tl-play').textContent = TL.playing ? '❚❚ Pause' : TL.i >= 0 && !$('#tl-preview').hidden ? '▶ Resume' : '▶ Play all'; $('#tl-play').disabled = !ready;
  $('#tl-play').title = ready ? `Play ${ready === list.length ? 'all ' + list.length : ready + ' of ' + list.length} scenes in order` : 'Generate a scene and it will appear here';
  if (!TL.playing) $('#tl-time').textContent = `${ready}/${list.length} ready · ${fmtT(total)}`;
}
function tlHead() { // moves the playhead and the clock
  const v = $('#tl-video'), list = TL.list, total = list.reduce((n, x) => n + (Number(x.duration) || 0), 0) || 1, btn = $(`#strip button[data-i="${TL.i}"]`), head = $('#tl-head'); if (!btn || !head) return;
  const frac = v.duration ? Math.min(v.currentTime / v.duration, 1) : 0, before = list.slice(0, TL.i).reduce((n, x) => n + (Number(x.duration) || 0), 0);
  head.hidden = false; head.style.left = (btn.offsetLeft + btn.offsetWidth * frac) + 'px';
  $('#tl-time').textContent = `${fmtT(before + frac * (Number(list[TL.i].duration) || 0))} / ${fmtT(total)}`;
}
function tlPlayAt(i) {
  clearTimeout(TL.cardTimer); const list = TL.list, v = $('#tl-video'), card = $('#tl-card');
  if (i >= list.length) return tlStop(true);
  TL.i = i; TL.playing = true; const x = list[i], t = bestTake(x); $('#tl-preview').hidden = false; $('#dock').classList.add('open'); $('#tl-cap').textContent = `${i + 1}. ${x.name || 'Untitled scene'}`;
  if (t) { card.hidden = true; v.hidden = false; v.src = '/files/videos/' + t.video; v.play().catch(() => {}); }
  else { v.pause(); v.hidden = true; card.hidden = false; card.textContent = `"${x.name || 'Untitled scene'}" is not generated yet`; TL.cardTimer = setTimeout(() => tlPlayAt(i + 1), 1200); } // a short card marks the gap
  TL.sig = ''; renderStrip(); tlHead();
}
function tlStop(finished) {
  clearTimeout(TL.cardTimer); const v = $('#tl-video'); v.pause(); TL.playing = false; if (finished) { TL.i = -1; $('#tl-preview').hidden = true; $('#dock').classList.remove('open'); if ($('#tl-head')) $('#tl-head').hidden = true; }
  TL.sig = ''; renderStrip();
}
$('#tl-video').addEventListener('ended', () => tlPlayAt(TL.i + 1));
$('#tl-video').addEventListener('timeupdate', tlHead);
$('#tl-video').addEventListener('error', () => { if (TL.playing) tlPlayAt(TL.i + 1); });
$('#tl-play').onclick = () => {
  const v = $('#tl-video');
  if (TL.playing) { v.pause(); clearTimeout(TL.cardTimer); TL.playing = false; TL.sig = ''; return renderStrip(); }
  if (TL.i >= 0 && !$('#tl-preview').hidden && !v.hidden && v.src && !v.ended) { TL.playing = true; v.play().catch(() => {}); TL.sig = ''; return renderStrip(); } // resume
  TL.list = tlList(); const start = TL.list.findIndex((x) => x.id === sel); tlPlayAt(TL.list.slice(Math.max(start, 0)).some(bestTake) && start > 0 ? start : 0); // from the selected scene, else from the top
};
$('#tl-close').onclick = () => tlStop(true);
$('#strip').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (!b) return; if (TL.playing || !$('#tl-preview').hidden) tlPlayAt(+b.dataset.i); select(b.dataset.id); });

// ---------- last frames, for "start where the previous scene ended" ----------
const capturing = {};
function captureFrame(s, t) { // reads the final frame of a finished take in the browser and stores it as a picture
  if (!t || !t.video || t.lastFrame || capturing[t.id]) return Promise.resolve();
  return (capturing[t.id] = new Promise((resolve) => {
    const v = document.createElement('video'); let done = false; const end = () => { if (!done) { done = true; delete capturing[t.id]; v.removeAttribute('src'); resolve(); } };
    v.muted = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
    v.onloadedmetadata = () => { v.currentTime = Math.max(0, (v.duration || 0) - 0.05); };
    v.onseeked = () => { try { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
      c.toBlob(async (blob) => { try { if (blob) { const r = await fetch(`/api/takes/${t.id}/lastframe`, { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: blob }); const d = await r.json(); if (r.ok) { t.lastFrame = d.id; if (d.media) S.project.media[d.id] = d.media; if (cur()) edDerived(); } } } catch (e) {} end(); }, 'image/png'); } catch (e) { end(); } };
    v.onerror = end; setTimeout(end, 20000); v.src = '/files/videos/' + t.video;
  }));
}
function captureNeeded() { // any chosen take that the next scene wants to continue from
  const list = S.project.scenes; list.forEach((s, i) => { const next = list[i + 1]; if (next && next.continueFrom && s.chosen) captureFrame(s, s.takes.find((t) => t.id === s.chosen)); });
}

// ---------- start from a script or an idea ----------
// A .txt, .md or .docx file as plain text.
async function readScriptFile(f) {
  if (/\.pdf$/i.test(f.name)) throw new Error('PDF files cannot be read here. Open the PDF, copy the text, and paste it in.');
  if (/\.docx$/i.test(f.name)) { const r = await fetch('/api/extract', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f }); const j = await r.json(); if (!r.ok) throw new Error(j.error); return j.text; }
  return f.text();
}
const SCRIPT_FILES = '.txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
// opts.fresh: the plan becomes a new project (named opts.name unless the script has a title). opts.auto: plan straight away.
function openPlanner(preText, preMode, opts) {
  opts = opts || {};
  const ai = S.config.refineEngine === 'ai';
  const d = $('#dlg'); let proposal = null, text = preText || '', mode = preMode === 'idea' && ai ? 'idea' : 'script';
  const first = () => {
    d.className = 'wide';
    $('#dlg-in').innerHTML = `<h2>${opts.fresh ? 'New project from a script' : 'Start from a script or an idea'}</h2><p class="hint">Paste a script and it is split into scenes with a proposed cast. ${ai ? 'Or type one sentence and a film is planned for you.' : 'Planning a film from a one-line idea needs the AI key; splitting a pasted script works without it.'} You review everything before anything is added.</p>
      <div class="planbox"><textarea id="pl-text" data-rich="script" placeholder="Paste your script here, or type the idea for your film.">${esc(text)}</textarea></div>
      <div class="opt"><label><input type="radio" name="pl-mode" value="script" ${mode === 'script' ? 'checked' : ''}> This is a script: split it into scenes</label><label><input type="radio" name="pl-mode" value="idea" ${mode === 'idea' ? 'checked' : ''} ${ai ? '' : 'disabled'}> This is an idea: plan the film for me</label></div>
      <div id="pl-msg"></div>
      <div class="acts"><button class="btn" data-pl="file">Open a file (.txt, .md, .docx)…</button><span class="grow"></span><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-pl="plan">Show me the plan</button></div>`;
  };
  const second = () => {
    const eps = [...new Set(proposal.scenes.map((x) => x.episode))], secs = proposal.scenes.reduce((n, x) => n + x.seconds, 0), known = opts.fresh ? new Set() : new Set(Object.values(S.project.subjects).flatMap((u) => SH.forms(u)));
    $('#dlg-in').innerHTML = `<h2>Proposed plan</h2>${opts.fresh ? `<label class="wzl" style="margin-top:0">Project name</label><input type="text" id="pl-name" style="width:100%;max-width:420px;padding:7px 8px;margin-bottom:10px" value="${esc(proposal.title || opts.name || 'Untitled project')}">` : ''}<p class="hint">${proposal.engine === 'ai' ? 'Planned by the AI model. Read it through; untick anything you do not want.' : 'Split using built-in rules: scene headings, starred lines or paragraphs. Names were guessed from speaker lines and repeated capitalized words, so untick any that are not characters.'}</p>
      <div class="cols"><div><div class="planlist"><div class="h">Cast and places (${proposal.characters.length})</div>${proposal.characters.map((c, i) => { const have = known.has(c.name.toLowerCase()); return `<label><input type="checkbox" data-c="${i}" ${have ? 'disabled' : 'checked'}><span>${esc(c.name)}<small>${have ? 'already in your project' : esc(SH.KINDS[c.kind][0])}</small></span></label>`; }).join('') || '<label><span class="mini">No names found. You can add characters afterwards.</span></label>'}</div></div>
      <div><div class="planlist"><div class="h">Scenes (${proposal.scenes.length}${eps.length > 1 ? ', ' + eps.length + ' episodes' : ''}) · ${secs} s · about ${money(secs * S.project.rates.realtime)} to generate once</div>${proposal.scenes.map((x, i) => `<label><input type="checkbox" data-s="${i}" checked><span><b>${esc(x.name)}</b> · ${x.seconds} s${eps.length > 1 ? ' · episode ' + x.episode : ''}<small>${esc(x.prompt.slice(0, 150))}${x.prompt.length > 150 ? '…' : ''}</small></span></label>`).join('')}</div></div></div>
      <p class="mini">${opts.fresh ? 'This becomes a new project. The one you have open now is kept under Projects.' : 'Scenes are added after the ones you already have.'} Nothing is generated or charged by adding them.</p>
      <div class="acts"><button class="btn" data-pl="back">Back</button><span class="grow"></span><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-pl="apply">${opts.fresh ? 'Create project' : 'Add to my project'}</button></div>`;
  };
  d.onchange = null; d.oncancel = null;
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    const a = b.dataset.pl; if (!a) return; const msg = (x) => { const m = $('#pl-msg'); if (m) m.innerHTML = `<div class="issues bad" style="margin-top:8px">${esc(x)}</div>`; };
    try {
      if (a === 'file') chooseFiles(SCRIPT_FILES, false, async (fs) => { try { $('#pl-text').value = await readScriptFile(fs[0]); if (opts.fresh && !opts.name) opts.name = fs[0].name.replace(/\.[a-z0-9]+$/i, ''); } catch (err) { msg(err.message); } });
      else if (a === 'plan') { text = $('#pl-text').value; mode = ($('input[name=pl-mode]:checked') || {}).value || 'script'; b.disabled = true; b.textContent = ai ? 'Reading your script…' : 'Planning…'; try { proposal = await api('POST', '/api/plan', { text, mode, fresh: !!opts.fresh }); if (!proposal.scenes.length) throw new Error('No scenes could be found in that text.'); second(); } catch (err) { b.disabled = false; b.textContent = 'Show me the plan'; msg(err.message); } }
      else if (a === 'back') first();
      else if (a === 'apply') {
        const chars = proposal.characters.filter((c, i) => { const x = $(`#dlg-in [data-c="${i}"]`); return x && x.checked; }), scenes = proposal.scenes.filter((x, i) => $(`#dlg-in [data-s="${i}"]`).checked);
        await flush(); b.disabled = true;
        if (opts.fresh) { await api('POST', '/api/new-project', { name: ($('#pl-name').value || '').trim() || 'Untitled project', story: proposal.summary || '' }); store.set('guideDone', '0'); sel = null; checked.clear(); }
        const r = await api('POST', '/api/plan/apply', { characters: chars, scenes }); d.close(); await sync(); if (r.first) select(r.first);
        toast(`Added ${plural(r.scenes, 'scene')}${r.characters ? ' and ' + plural(r.characters, 'character') : ''}. Drop a photo on each character to keep them consistent.`, null, null, 9000);
      }
    } catch (err) { showError(err); }
  };
  first(); d.showModal(); if (opts.auto && text.trim()) $('[data-pl=plan]').click();
}
$('#startfrom').onclick = () => openPlanner();

// ---------- sequences: scenes in one place and time, given the same references, wardrobe, set and sound ----------
const LOOK_HINT = { person: 'What they wear here, e.g. gray button-down shirt, dark jeans, gold watch', place: 'What to keep, e.g. the bed on the right, the nightstand with the lamp', prop: 'How it looks here, e.g. folded in four, creased' };
const ALWAYS_PRESET = 'Photorealistic, with natural skin texture and visible pores. No beauty filter and no airbrushed skin.\nNo background music, subtitles or captions.';
async function openSequences(focusId, sceneId) {
  const d = $('#dlg'), ai = S.config.refineEngine === 'ai'; let note = '', sure = '', working = '';
  try { await flush(); } catch (e) { return showError(e); }
  const P = () => S.project, first = (id) => P().scenes.findIndex((s) => s.sequence === id);
  const ids = () => Object.keys(P().sequences).sort((x, y) => (first(x) < 0 ? 1e9 : first(x)) - (first(y) < 0 ? 1e9 : first(y)));
  const scenesOf = (id) => P().scenes.filter((s) => s.sequence === id), secs = (list) => list.reduce((n, s) => n + (Number(s.duration) || 0), 0);
  let cur = focusId && P().sequences[focusId] ? focusId : ids()[0] || null;
  // neighbouring scenes of the sequence packed into clips of 30 seconds or less
  const packs = (id) => { const out = []; let g = []; const all = P().scenes; for (const s of scenesOf(id)) { const last = g[g.length - 1]; if (last && all.indexOf(s) === all.indexOf(last) + 1 && secs(g) + Number(s.duration) <= 30) g.push(s); else { if (g.length > 1) out.push(g); g = [s]; } } if (g.length > 1) out.push(g); return out; };
  const left = () => `<div class="h">Sequences</div>${ids().map((id) => { const l = scenesOf(id); return `<button class="sq ${id === cur ? 'on' : ''}" data-sq="pick" data-id="${id}"><b>${esc(P().sequences[id].name)}</b><small>${plural(l.length, 'scene')} · ${secs(l)} s</small></button>`; }).join('') || '<p class="mini" style="padding:8px 10px">None yet. A sequence is a run of scenes in one place and time.</p>'}
    <div class="sqacts"><button class="btn small" data-sq="new">+ New sequence</button><button class="btn small" data-sq="auto" title="Starts a new sequence at each episode, scene heading and newly named place. Scenes already in a sequence are left alone.">Group scenes for me</button></div>
    <div class="h" style="margin-top:10px">In every scene of the series</div>
    <div style="padding:8px 10px"><textarea id="sq-always" rows="4" placeholder="Lines added to every scene, one per line.">${esc(P().always || '')}</textarea>${(P().always || '').trim() ? '' : '<button class="linkbtn" data-sq="preset">Use natural skin and no music</button>'}</div>`;
  const right = () => {
    const q = cur && P().sequences[cur]; if (!q) return '<p class="hint" style="padding:14px">Choose a sequence on the left, make a new one, or let the app group your scenes.</p>';
    const eps = new Set(P().scenes.map((s) => s.episode)).size > 1, rest = Object.keys(P().subjects).filter((id) => subj(id).named && !q.refs.includes(id)).sort((x, y) => subj(x).name.localeCompare(subj(y).name)), pk = packs(cur);
    return `<label class="wzl" style="margin-top:0">Name</label><input type="text" data-q="name" value="${esc(q.name)}">
      <div class="sqtwo"><div><label class="wzl">The set <span class="mini">the room, its fixed furniture, where the camera stays</span></label><textarea data-q="set" rows="3" placeholder="e.g. Marcus's bedroom. Unmade king bed with a wooden headboard, nightstand with one lamp on the left of the bed. The camera stays on the door side.">${esc(q.set)}</textarea>
      <label class="wzl">Background life <span class="mini">who or what moves behind the action</span></label><input type="text" data-q="life" value="${esc(q.life || '')}" placeholder="e.g. Two guests hang back in the doorway; a car passes at the end of the street."></div>
      <div><label class="wzl">Time and light</label><input type="text" data-q="light" value="${esc(q.light)}" placeholder="e.g. Night. One warm bedside lamp, deep shadows.">
      <label class="wzl">Sound</label><input type="text" data-q="sound" value="${esc(q.sound)}" placeholder="e.g. Quiet room tone and dialogue only."></div></div>
      <label class="wzl">References, sent with every clip in this order <span class="mini">place first, then people, then props</span></label>
      <div class="sqrefs">${q.refs.map((id, i) => { const u = subj(id), n = subjMedia(id).length; return `<div class="sqref" data-id="${id}">${mthumb(firstMedia(id))}<span class="who"><b>${esc(u.name)}</b><small>${esc(SH.KINDS[u.kind][0])}${n ? '' : ' · no picture yet'}</small></span><input type="text" data-look="1" value="${esc(q.looks[id] || '')}" placeholder="${esc(LOOK_HINT[u.kind] || 'What to use from it here')}"><button class="btn small" data-sq="up" ${i ? '' : 'disabled'}>↑</button><button class="btn small" data-sq="down" ${i < q.refs.length - 1 ? '' : 'disabled'}>↓</button><button class="x" data-sq="rmref" title="Take out of this sequence">×</button></div>`; }).join('') || '<p class="mini">No references yet.</p>'}</div>
      <div class="sqacts">${rest.length ? `<select data-q="addref"><option value="">+ Add a reference</option>${rest.map((id) => `<option value="${id}">${esc(subj(id).name)}</option>`).join('')}</select>` : ''}<button class="btn small" data-sq="fill" title="Adds everyone and everything these scenes name">Add what these scenes name</button></div>
      <label class="wzl">Scenes in this sequence <span class="mini">${scenesOf(cur).length} chosen, ${secs(scenesOf(cur))} s</span></label>
      <div class="sqscenes">${P().scenes.map((s) => { const other = s.sequence && s.sequence !== cur ? P().sequences[s.sequence] : null; return `<label class="${other ? 'other' : ''}"><input type="checkbox" data-scene="${s.id}" ${s.sequence === cur ? 'checked' : ''}><span>${esc(s.name || 'Untitled scene')}<small>${eps ? 'ep ' + s.episode + ' · ' : ''}${Number(s.duration) || 0} s${other ? ' · in ' + esc(other.name) : ''}</small></span></label>`; }).join('')}</div>
      <div class="sqacts"><button class="btn small" data-sq="merge" ${pk.length ? '' : 'disabled'} title="A clip can run 30 seconds. Inside one clip the set, light and clothes hold together.">${sure === 'merge' ? `${plural(pk.reduce((n, g) => n + g.length, 0), 'scene')} become ${plural(pk.length, 'clip')}. Takes are kept. Click again to merge.` : 'Merge into longer clips'}</button>
        <button class="btn small" data-sq="rewrite" ${ai && scenesOf(cur).length ? '' : 'disabled'} title="${ai ? 'Rewrites each scene as an overview, timed shots, sound and continuity, the way the MAGI-2 guide lays a prompt out. Each change can be undone from the scene.' : 'Needs the AI key.'}">${working || "Rewrite scenes in the guide's structure"}</button>
        <span class="grow"></span><button class="btn small" data-sq="del">${sure === 'del' ? 'The scenes stay. Click again to delete the sequence.' : 'Delete sequence'}</button></div>`;
  };
  const draw = () => { d.className = 'wide'; $('#dlg-in').innerHTML = `<h2>Sequences</h2><p class="hint">Scenes in the same place and time go in one sequence. Every clip in it is sent the same references in the same order, the same wardrobe, set, light and sound, so they cut together.</p>${note ? `<div class="issues bad">${esc(note)}</div>` : ''}<div class="sqwrap"><div class="sqleft">${left()}</div><div class="sqright">${right()}</div></div><div class="acts"><button class="btn primary" data-x="0">Done</button></div>`; note = ''; };
  const patch = async (body) => { const r = await api('PATCH', '/api/sequences/' + cur, body); P().sequences[cur] = r.sequence; };
  const refresh = () => { renderCast(); P().scenes.forEach(updateRow); const ed = $('#editor'); if (ed._sigs) { ed._sigs = {}; edDerived(true); } totals(); };
  d.oninput = null; d.oncancel = null; d.onkeydown = null;
  d.onchange = async (e) => {
    const t = e.target, q = cur && P().sequences[cur];
    try {
      if (t.id === 'sq-always') { await api('PATCH', '/api/project', { always: t.value }); P().always = t.value; refresh(); return; }
      if (!q) return;
      if (t.dataset.q === 'addref') { if (!t.value) return; await patch({ refs: q.refs.concat(t.value) }); refresh(); return draw(); }
      if (t.dataset.q) { await patch({ [t.dataset.q]: t.value }); if (t.dataset.q === 'name') { const b = $(`#dlg-in .sq[data-id="${cur}"] b`); if (b) b.textContent = P().sequences[cur].name; } refresh(); return; } // typed fields save without redrawing, so the next click is not lost
      if (t.dataset.look) { const id = t.closest('.sqref').dataset.id; await patch({ looks: Object.assign({}, q.looks, { [id]: t.value }) }); refresh(); return; }
      if (t.dataset.scene) { const on = $$('#dlg-in [data-scene]').filter((x) => x.checked).map((x) => x.dataset.scene); await patch({ scenes: on }); for (const s of P().scenes) { if (on.includes(s.id)) s.sequence = cur; else if (s.sequence === cur) s.sequence = null; } refresh(); draw(); }
    } catch (err) { note = err.message; draw(); }
  };
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    const act = b.dataset.sq; if (!act) return; const q = cur && P().sequences[cur], keep = sure; sure = '';
    try {
      if (act === 'pick') { cur = b.dataset.id; draw(); }
      else if (act === 'new') { const sc = sceneId && scene(sceneId) && !scene(sceneId).sequence ? [sceneId] : []; const r = await api('POST', '/api/sequences', { name: 'New sequence', scenes: sc, refs: sc.length ? SH.attached(scene(sceneId), P()) : [] }); await sync(); cur = r.id; draw(); const n = $('#dlg-in [data-q=name]'); if (n) { n.focus(); n.select(); } }
      else if (act === 'auto') { b.disabled = true; const r = await api('POST', '/api/sequences/auto'); await sync(); cur = cur || ids()[0] || null; note = r.made ? '' : 'Every scene is already in a sequence.'; draw(); if (r.made) toast(`Made ${plural(r.made, 'sequence')}. Check each one: the name, the scenes in it, and what each person wears.`, null, null, 9000); }
      else if (act === 'preset') { await api('PATCH', '/api/project', { always: ALWAYS_PRESET }); P().always = ALWAYS_PRESET; refresh(); draw(); }
      else if (!q) return;
      else if (act === 'up' || act === 'down') { const id = b.closest('.sqref').dataset.id, r = q.refs.slice(), i = r.indexOf(id), j = i + (act === 'up' ? -1 : 1); r.splice(i, 1); r.splice(j, 0, id); await patch({ refs: r }); refresh(); draw(); }
      else if (act === 'rmref') { const id = b.closest('.sqref').dataset.id; await patch({ refs: q.refs.filter((x) => x !== id) }); refresh(); draw(); }
      else if (act === 'fill') { const order = { place: 0, person: 1, prop: 2 }, add = []; for (const s of scenesOf(cur)) for (const id of SH.attached(s, P())) if (!q.refs.includes(id) && !add.includes(id)) add.push(id); const all = q.refs.concat(add).sort((x, y) => (order[subj(x).kind] ?? 3) - (order[subj(y).kind] ?? 3)); await patch({ refs: all }); refresh(); note = add.length ? '' : 'These scenes name nobody who is not already here.'; draw(); }
      else if (act === 'del') { if (keep !== 'del') { sure = 'del'; return draw(); } await api('DELETE', '/api/sequences/' + cur); await sync(); cur = ids()[0] || null; draw(); }
      else if (act === 'merge') {
        if (keep !== 'merge') { sure = 'merge'; return draw(); }
        b.disabled = true; let n = 0; for (;;) { const g = packs(cur)[0]; if (!g) break; await api('POST', '/api/scenes/merge', { ids: g.map((s) => s.id) }); n++; await sync(true); } // one group at a time, re-reading in between
        sel = null; await sync(); draw(); toast(`Merged into ${plural(n, 'longer clip')}. Their text is joined end to end; rewrite them in the guide's structure to get timed shots.`, null, null, 10000);
      }
      else if (act === 'rewrite') {
        const list = scenesOf(cur); let done = 0, changed = 0;
        for (const s of list) { working = `Rewriting ${++done} of ${list.length}…`; draw(); $('#dlg-in [data-sq=rewrite]').disabled = true;
          const out = await api('POST', `/api/scenes/${s.id}/refine`, {}); if (out.prompt.trim() !== String(s.prompt).trim()) { (undo[s.id] = undo[s.id] || []).push({ prompt: s.prompt, duration: s.duration }); if (s.id === sel && $('#prompt')) $('#prompt').value = out.prompt; patchScene(s, { prompt: out.prompt }); changed++; } }
        working = ''; await flush(); draw(); toast(`Rewrote ${plural(changed, 'scene')} in the guide's structure. Read them before generating; "Undo last change" on a scene puts its old text back.`, null, null, 10000);
      }
    } catch (err) { working = ''; note = err.message; draw(); }
  };
  d.addEventListener('close', () => { sync().catch(showError); }, { once: true });
  draw(); d.showModal();
}
$('#seqbtn').onclick = () => openSequences(cur() && cur().sequence, sel);

// ---------- projects: start one, or go back to an earlier one ----------
async function openProjects() {
  const d = $('#dlg'), ai = S.config.refineEngine === 'ai'; let list;
  try { await flush(); list = await api('GET', '/api/projects'); } catch (e) { return showError(e); }
  const line = (x) => `${plural(x.scenes, 'scene')}${x.episodes > 1 ? ', ' + x.episodes + ' episodes' : ''} · ${plural(x.cast, 'character')}${x.done ? ' · ' + x.done + ' done' : ''}`;
  const ago = (ms) => { const m = Math.max(0, (Date.now() - ms) / 60000); return m < 60 ? 'just now' : m < 1440 ? Math.round(m / 60) + ' h ago' : new Date(ms).toLocaleDateString(); };
  d.className = 'wide';
  $('#dlg-in').innerHTML = `<h2>Projects</h2><p class="hint">Start something new, or go back to an earlier project. Starting or opening one puts the current project away; nothing is deleted.</p>
    <div class="projnew">
      <button class="btn" data-pj="script"><b>From a script</b><small>Upload a .docx, .txt or .md. ${ai ? 'It is read and organized into episodes, scenes and a cast for you to check.' : 'It is split into scenes with a proposed cast, by its scene headings.'}</small></button>
      <button class="btn" data-pj="questions"><b>${ai ? 'Answer a few questions' : 'Step by step'}</b><small>${ai ? 'A short interview sets up the series, then you add the cast and their pictures.' : 'Name the series, add the cast and their pictures, then write the scenes.'}</small></button>
      <button class="btn" data-pj="empty"><b>Empty project</b><small>One blank scene and no cast.</small></button>
    </div>
    <div id="pj-msg"></div>
    <div class="projlist"><div class="h">Your projects</div>
      <div class="pj cur"><span><b>${esc(list.current.name)}</b><small>${line(list.current)}</small></span><span class="mini">open now</span></div>
      ${list.others.map((x) => `<div class="pj"><span><b>${esc(x.name)}</b><small>${line(x)} · put away ${ago(x.savedAt)}</small></span><button class="btn small" data-pj="open" data-file="${esc(x.file)}">Open</button></div>`).join('')}
    </div>
    <div class="acts"><button class="btn" data-x="0">Close</button></div>`;
  const fresh = async (name) => { await api('POST', '/api/new-project', { name: name || 'Untitled project' }); store.set('guideDone', '0'); sel = null; checked.clear(); await sync(); };
  const msg = (x) => { $('#pj-msg').innerHTML = `<div class="issues bad" style="margin-top:10px">${esc(x)}</div>`; };
  d.onchange = null; d.oninput = null; d.oncancel = null;
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    try {
      const a = b.dataset.pj;
      if (a === 'script') chooseFiles(SCRIPT_FILES, false, async (fs) => { try { const text = await readScriptFile(fs[0]); if (!text.trim()) return msg('That file has no text in it.'); d.close(); openPlanner(text, 'script', { fresh: true, auto: true, name: fs[0].name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ') }); } catch (err) { msg(err.message); } });
      else if (a === 'questions') { b.disabled = true; await fresh(); d.close(); seriesSetup(0); }
      else if (a === 'empty') { b.disabled = true; await fresh(); d.close(); toast('New project started. The one before is kept under Projects.'); }
      else if (a === 'open') { b.disabled = true; const r = await api('POST', '/api/projects/open', { file: b.dataset.file }); sel = null; checked.clear(); d.close(); await sync(); toast(`Opened "${r.name}".`); }
    } catch (err) { b.disabled = false; msg(err.message); }
  };
  d.showModal();
}
$('#projects').onclick = openProjects;

// ---------- series setup: the same things as the main screen, one step at a time ----------
const SHEET = SH.SHEET;
function projectEmpty() { const p = S.project; return !Object.keys(p.subjects).length && !p.scenes.some((s) => String(s.prompt || '').trim() || s.takes.length); }
function seriesSetup(startAt) {
  const d = $('#dlg'), STEPS = ['Your series', 'The look', 'Your cast', 'Reference sheets', 'First episode'], LAST = STEPS.length - 1, ai = S.config.refineEngine === 'ai';
  let at = startAt || 0, suggested = [], note = '', fresh = false, cam = Object.assign({}, S.project.camera || {}); const busy = new Set(); // references being made
  // The checklist's project-wide items, walked through here so a new series starts ready: one camera look (step 1),
  // a voice for everyone who speaks (step 2), a sheet or empty picture of every person, place and prop (step 3).
  const camText = () => { const l = SH.cameraLines(null, { camera: cam }); return l.length ? l.join('\n') : 'Nothing yet. Fill in a box or start from one of the looks above.'; };
  const saveCam = async () => { const c = {}; for (const [k] of SH.CAMERA) { const v = String(cam[k] || '').replace(/\s+/g, ' ').trim(); if (v) c[k] = v; } if (JSON.stringify(c) === JSON.stringify(S.project.camera || {})) return; await api('PATCH', '/api/project', { camera: c }); S.project.camera = c; cameraBtn(); };
  const hasPic = (id) => subjMedia(id).some((m) => med(m.id).kind === 'image');
  const GUIDE = { person: 'A character sheet: front, side, back, a face close-up and their height, in the clothes they wear most.', place: 'An empty picture of the place: no people, in the light you want it to have.', prop: 'A prop sheet: the object from several angles, with any text or logo exactly right.' };
  const sheetPrompt = (id) => { // a prompt to paste into an image model that makes the reference this checklist asks for
    const u = subj(id), p = S.project, look = SH.cameraLines(null, p).join(' ');
    if (u.kind === 'place') return `An empty ${u.name.replace(/^(the|a|an)\s+/i, '')}, no people. ‹Time of day and where the light comes from›. ‹Layout: what is on the left and on the right›. ‹Lived-in details: wear, clutter, signs of life›. ${look} ${p.aspectRatio} frame.`.replace(/\s+/g, ' ');
    if (u.kind === 'prop') return `Create a prop sheet of ${u.name} on a plain white background: front, side, back and top, and a close-up of any label or logo. Material and finish: ‹…›. Exact text: "‹…›". Colors: ‹hex codes›. 16:9.`;
    return `Create a character sheet of ${hasPic(id) ? 'the person in the reference photo' : u.name + ', ‹age, build, hair, one feature that makes them easy to recognize›'} on a plain white background. Views in one image: front full body, side profile, back, and a front close-up of the face, with a height marker beside the full body (‹height›). Callouts for the eyes, skin texture and any marks, and a color palette strip with hex codes. Wardrobe: ‹every item, with its color and material›. Photoreal, natural skin texture with visible pores, no beauty filter. 16:9.`;
  };
  const readyCheck = () => {
    const ids = Object.keys(S.project.subjects).filter((id) => subj(id).named), of = (k) => ids.filter((id) => (subj(id).kind || 'person') === k), list = (xs) => xs.map((id) => subj(id).name).join(', ');
    const people = of('person'), places = of('place'), props = of('prop'), out = [];
    const add = (ok, label, detail, step, fix, soft) => out.push({ ok, label, detail, step, fix, soft });
    add(SH.hasCamera(S.project), 'One camera look for the whole series', 'No camera yet, so every clip picks its own look.', 1, 'Set the look');
    const faceless = people.filter((id) => !hasPic(id));
    if (people.length) add(!faceless.length, 'A sheet or photo of everyone', `${SH.cap(list(faceless))} ${faceless.length > 1 ? 'have' : 'has'} no picture yet.`, 3, 'Add references');
    const mute = people.filter((id) => !String(subj(id).voice || '').trim());
    if (people.length) add(!mute.length, 'A voice for everyone who speaks', `No voice yet for ${list(mute)}. Anyone who speaks needs one.`, 2, 'Describe voices', true);
    const bare = places.filter((id) => !hasPic(id));
    add(places.length > 0 && !bare.length, 'An empty picture of every place', places.length ? `${SH.cap(list(bare))} ${bare.length > 1 ? 'have' : 'has'} no picture yet.` : 'No place in the cast yet. Add the main location.', places.length ? 3 : 2, places.length ? 'Add references' : 'Add a place');
    const loose = props.filter((id) => !hasPic(id));
    if (props.length) add(!loose.length, 'A sheet of every prop', `${SH.cap(list(loose))} ${loose.length > 1 ? 'have' : 'has'} no picture yet.`, 3, 'Add references');
    return out;
  };
  // With an AI key, the first step is a short interview: one question at a time, with a summary that fills in as you answer.
  let form = !ai, summary = null, thinking = false, round = 0; const chat = []; // round changes when the series is swapped, so a late reply about the old one is dropped
  const hasSummary = () => !!(summary && (summary.name || summary.story || summary.characters.length));
  const askNext = async (said) => {
    if (thinking) return; if (said) chat.push({ role: 'user', content: said, show: said });
    thinking = true; draw(); const mine = round;
    try { const r = await api('POST', '/api/setup/chat', { messages: chat.map((m) => ({ role: m.role, content: m.content })) }); if (mine !== round) return; chat.push({ role: 'assistant', content: r.raw, show: r.reply, done: r.done }); if (r.series) summary = r.series; }
    catch (e) { if (mine !== round) return; note = e.message; if (said) chat.pop(); } // the answer goes back in the box to send again
    const failed = said && !chat.some((m) => m.role === 'user' && m.show === said);
    thinking = false; draw(); if (failed && $('#wz-say')) $('#wz-say').value = said;
  };
  const useSummary = async () => {
    const sm = summary, name = sm.name || S.project.name;
    await api('PATCH', '/api/project', { name, aspectRatio: sm.aspectRatio, story: sm.story });
    const have = new Set(Object.values(S.project.subjects).flatMap((u) => SH.forms(u)));
    for (const c of sm.characters) { const low = c.name.toLowerCase(); if (have.has(low) || have.has(low.replace(/^(the|a|an)\s+/, ''))) continue; await api('POST', '/api/subjects', { name: c.name, kind: c.kind }); have.add(low); }
    await sync(); suggested = []; at = 1; draw();
  };
  const freshLink = () => (projectEmpty() ? '' : `<p class="mini" style="margin-top:10px">This sets up the series you have open. <button class="linkbtn" data-wz="fresh">${fresh ? 'The one you have now is kept as a file. Click again to start empty.' : 'Start a new, empty series instead'}</button></p>`);
  const chatBody = () => `<p class="hint">Answer in your own words. A few questions and your series is set up; say "you decide" to let it choose, or "that's enough" to stop. <button class="linkbtn" data-wz="form">Fill in a form instead</button></p>
    <div class="wzchat"><div class="talk"><div class="msgs" id="wz-msgs">${chat.map((m) => `<div class="msg ${m.role === 'user' ? 'me' : ''}">${esc(m.show)}</div>`).join('')}${thinking ? '<div class="msg wait">Thinking…</div>' : ''}</div>
      <div class="say"><textarea id="wz-say" rows="2" placeholder="Type your answer, then Enter" ${thinking ? 'disabled' : ''}></textarea><button class="btn primary" data-wz="say" ${thinking ? 'disabled' : ''}>Send</button></div></div>
      <div class="sofar"><div class="h">Your series so far</div>${hasSummary() ? `<div class="f"><small>Name</small>${esc(summary.name || 'Not named yet')}</div><div class="f"><small>Shape</small>${esc(summary.aspectRatio)}</div>
        <div class="f"><small>Cast and places</small>${summary.characters.map((c) => `<span class="tag" title="${esc(c.look)}">${esc(c.name)}</span>`).join('') || '<span class="mini">None yet</span>'}</div>
        <div class="f"><small>Story</small><div class="story">${esc(summary.story || 'Not written yet')}</div></div>` : '<p class="mini">It fills in here as you answer. Nothing is saved until you choose to use it.</p>'}</div></div>${freshLink()}`;
  const named = () => Object.keys(S.project.subjects).filter((id) => subj(id).named).sort((a, b) => subj(a).name.localeCompare(subj(b).name));
  const waiting = () => Object.keys(S.project.subjects).filter((id) => !subj(id).named);
  const kinds = (sel, attr) => `<select ${attr}>${Object.keys(SH.KINDS).map((k) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${SH.KINDS[k][0]}</option>`).join('')}</select>`;
  const reload = async () => { await softSync(); draw(); }; // the screen behind follows along
  const body = () => {
    const p = S.project;
    if (at === 0 && !form) return chatBody();
    if (at === 0) return `${ai ? '<p class="mini" style="margin:0 0 6px"><button class="linkbtn" data-wz="chat">Answer a few questions instead</button></p>' : ''}<p class="hint">A series is one project: its cast and look stay the same from episode to episode. You can change any of this later.</p>
      <label class="wzl">Name of the series</label><input type="text" id="wz-name" value="${esc(p.name === 'Untitled project' ? '' : p.name)}" placeholder="e.g. The Lighthouse Keepers">
      <label class="wzl">Shape of the video</label><select id="wz-ratio">${[['9:16', 'Tall, for phones (9:16)'], ['16:9', 'Wide (16:9)'], ['1:1', 'Square (1:1)'], ['4:3', '4:3'], ['3:4', '3:4'], ['21:9', 'Cinema (21:9)']].map(([v, l]) => `<option value="${v}" ${p.aspectRatio === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label class="wzl">What is the story? <span class="mini">optional</span></label><textarea id="wz-story" data-rich="story" rows="7" placeholder="A few sentences: who it is about, where it happens, and what happens. Use your characters' names and they are suggested on the next step.">${esc(p.story || '')}</textarea>
      ${freshLink()}`;
    if (at === 1) return `<p class="hint">Pick one camera for the whole series. The same camera, lens, focal length and grade in every shot is what makes separate clips cut together like one film. It goes into every clip and storyboard still; you can change it later from "Camera" at the top.</p>
      <div class="sqacts"><span class="mini">Start from:</span> ${Object.keys(CAM_PRESETS).map((k) => `<button class="btn small" data-wz="campre" data-k="${k}">${esc(CAM_PRESETS[k][0])}</button>`).join(' ')}</div>
      <div class="camgrid">${SH.CAMERA.map(([k, label, eg]) => `<label>${esc(label)}<input type="text" data-wcam="${k}" value="${esc(cam[k] || '')}" placeholder="e.g. ${esc(eg)}"></label>`).join('')}</div>
      <label class="wzl">Written into every prompt</label><pre class="campre" id="wz-camprev">${esc(camText())}</pre>`;
    if (at === 2) {
      const have = new Set(Object.values(p.subjects).flatMap((u) => SH.forms(u))), sug = suggested.filter((n) => !have.has(n.toLowerCase()));
      return `<p class="hint">Add everyone and everything that should look the same in every scene: people, places, props. Use the name you will write in your prompts. For each person who speaks, say how they sound: it goes into every clip they speak in.</p>
        ${sug.length ? `<div class="wzsug"><span class="mini">From your story:</span>${sug.map((n) => `<button class="btn small" data-wz="sug" data-n="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>` : ''}
        <div class="wzrows">${named().map((id) => { const u = subj(id); return `<div class="wzrow cast" data-id="${id}">${mthumb(firstMedia(id))}<input type="text" data-wn="1" value="${esc(u.name)}">${kinds(u.kind, 'data-wk="1"')}${u.kind === 'person' ? `<input type="text" class="wzvoice" data-wvo="1" value="${esc(u.voice || '')}" placeholder="Voice: accent, where from, age">` : '<span class="wzvoice"></span>'}${usedIn(id) ? `<span class="mini">in ${plural(usedIn(id), 'scene')}</span>` : '<button class="x" data-wz="del" title="Remove">×</button>'}</div>`; }).join('')}
        <div class="wzrow add"><span class="mthumb">+</span><input type="text" id="wz-new" placeholder="Type a name, then Enter" autocomplete="off">${kinds('person', 'id="wz-newkind"')}<button class="btn small" data-wz="add">Add</button></div></div>`;
    }
    if (at === 3) {
      const L = SH.LIMITS, n = { image: 0, video: 0, audio: 0 }; named().forEach((id) => subjMedia(id).forEach((m) => { n[med(m.id).kind]++; }));
      const card = (id) => { const u = subj(id), ms = subjMedia(id);
        return `<div class="wzcard ${u.named ? '' : 'unnamed'}" data-id="${id}">${u.named ? `<b>${esc(u.name)}</b> <span class="mini">${esc(SH.KINDS[u.kind][0])}</span>${GUIDE[u.kind] ? ` <span class="${hasPic(id) ? 'okt' : 'mini'}">${hasPic(id) ? '✓ ready' : '○ needs a picture'}</span><div class="mini wzguide">${esc(GUIDE[u.kind])}</div>
            <textarea class="wzdesc" data-wdesc="1" rows="2" placeholder="${esc(DESC_HINT[u.kind])}">${esc(u.desc || '')}</textarea>
            <div class="wzmake"><button class="btn small ${hasPic(id) ? '' : 'primary'}" data-wz="makesheet" ${S.config.stills && !busy.has(id) ? '' : 'disabled'} title="${S.config.stills ? `Draws it from its photos, or from the description above, with the image model` : 'Making it here needs an OpenRouter key (OPENROUTER_API_KEY)'}">${busy.has(id) ? 'Making…' : `${hasPic(id) ? 'Make another' : 'Make it here'} · about ${money(STILL_COST)}`}</button> <button class="linkbtn" data-wz="copyprompt">or copy a prompt for another tool</button></div>` : ''}` : `<input type="text" data-wu="1" placeholder="Who or what is this? Type a name" autocomplete="off">`}
          <div class="wzfiles">${ms.map((m) => { const x = med(m.id); return `<div class="wzfile" data-mid="${m.id}">${mthumb(x)}${x.kind === 'image' ? `<select data-wv="1" title="What this picture shows"><option value="">One view</option>${['front view', 'side view', 'back view'].map((v) => `<option ${m.where === v ? 'selected' : ''}>${v}</option>`).join('')}<option value="${esc(SHEET)}" ${m.where === SHEET ? 'selected' : ''}>A sheet with several views</option>${m.where && ![SHEET, 'front view', 'side view', 'back view'].includes(m.where) ? `<option selected>${esc(m.where)}</option>` : ''}</select>` : `<span class="mini">${x.kind}${x.duration ? ', ' + x.duration + ' s' : ''}</span>`}<button class="x" data-wz="rmfile" title="Remove this file">×</button></div>`; }).join('')}
          <button class="btn small" data-wz="files">${ms.length ? '+ Add another' : '+ Add a reference sheet or photo'}</button></div>
          ${u.named ? `<div class="picks"><span class="h">Keep</span>${SH.KEEP[u.kind].map((k) => `<button data-keep="${k}" class="${(u.keep || []).includes(k) || (!u.keep && new RegExp('\\b' + k + '\\b', 'i').test((u.note || '').split(/Leave out/i)[0])) ? 'on' : ''}">${k}</button>`).join('')}</div>
          <div class="picks"><span class="h">Leave out</span>${SH.LEAVE[u.kind].map((k) => `<button data-leave="${k}" class="${(u.leave || []).includes(k) || (!u.leave && new RegExp('\\b' + k + '\\b', 'i').test((u.note || '').split(/Leave out/i)[1] || '')) ? 'on' : ''}">${k}</button>`).join('')}</div>` : ''}</div>`; };
      const heavy = named().filter((id) => subjMedia(id).filter((m) => med(m.id).kind === 'image').length > 2).length;
      return `<p class="hint">Give each one a reference so they look the same in every scene. One clip can carry <b>${L.image} photos, ${L.video} videos and ${L.audio} audio clips</b>, shared by everyone in that scene, so one sheet per character leaves the most room.</p>
        <div class="dropzone" data-wz="bulk" style="margin:0 0 10px"><b>Drop all your reference files here</b><br>Files named after a character, like <i>maya_front.png</i>, go to that character. The rest ask for a name.</div>
        <div class="meter ${n.image > L.image || n.video > L.video || n.audio > L.audio ? 'over' : ''}" style="margin:0 0 10px"><span class="t">Whole cast</span><span><b>${n.image}</b> photos</span><span><b>${n.video}</b> video</span><span><b>${n.audio}</b> audio</span>
          ${n.image > L.image ? `<div class="warnt">More photos than one clip can carry (${L.image}). That is fine as long as they are not all in the same scene${heavy ? '; ' + plural(heavy, 'character') + (heavy === 1 ? ' has' : ' have') + ' three or more photos, which one sheet could replace' : ''}.</div>` : ''}</div>
        <div class="wzgrid">${waiting().concat(named()).map(card).join('') || '<p class="hint">No cast yet. Go back a step to add names, or drop files above.</p>'}</div>`;
    }
    const cast = named().length, withFile = named().filter((id) => subjMedia(id).length).length, story = (p.story || '').trim();
    const rc = readyCheck(), left = rc.filter((r) => !r.ok && !r.soft).length;
    return `<div class="wzready"><div class="h">Ready check ${left ? `<span class="mini">${plural(left, 'thing')} to do before generating</span>` : '<span class="okt">everything for the series is ready</span>'}</div>
        ${rc.map((r) => `<div class="cki ${r.ok ? 'ok' : r.soft ? 'warn' : 'todo'}"><span class="ic">${r.ok ? '✓' : r.soft ? '!' : '○'}</span><span class="tx"><b>${esc(r.label)}</b>${r.ok ? '' : `<small>${esc(r.detail)}</small>`}</span><span class="fx">${r.ok ? '' : `<button class="btn small" data-wz="goto" data-step="${r.step}">${esc(r.fix)}</button>`}</span></div>`).join('')}
        <p class="mini" style="margin:8px 0 0">Each scene then gets its own "Before you generate" checklist: timed shots, dialogue that fits, wardrobe and light for its sequence, and approved storyboard stills.</p></div>
      <p class="hint">${cast ? `Your cast has ${plural(cast, 'name')}; ${withFile} ${withFile === 1 ? 'has' : 'have'} a reference.` : 'No cast yet. You can add them from the panel on the right at any time.'} Nothing here is generated or charged.</p>
      <div class="wzchoice">
        <button class="btn" data-wz="plan"><b>${ai && story ? 'Plan scenes from my story' : 'Start from a script'}</b><small>${ai && story ? 'The AI model proposes the scenes for episode 1. You tick what to keep.' : ai ? 'Paste a script or type an idea, and scenes are proposed for you to tick.' : 'Paste a script and it is split into scenes for you to tick.' + (story ? ' Planning from the story alone needs the AI key.' : '')}</small></button>
        <button class="btn" data-wz="write"><b>Write the scenes myself</b><small>Go to scene 1 and describe what happens. Names are recognized as you type.</small></button>
      </div>`;
  };
  const draw = () => {
    d.className = 'wide';
    $('#dlg-in').innerHTML = `<div class="wzsteps">${STEPS.map((t, i) => `<span class="${i === at ? 'now' : i < at ? 'done' : ''}"><b>${i < at ? '✓' : i + 1}</b>${t}</span>`).join('')}</div><h2>${STEPS[at]}</h2>
      ${note ? `<div class="issues bad">${esc(note)}</div>` : ''}${body()}
      <div class="acts">${at ? '<button class="btn" data-wz="back">Back</button>' : ''}<span class="grow"></span><button class="btn" data-x="0">${at === LAST ? 'Close' : 'Finish later'}</button>${at === 0 && !form ? `<button class="btn primary" data-wz="use" ${hasSummary() && !thinking ? '' : 'disabled'}>Use this and continue</button>` : at < LAST ? '<button class="btn primary" data-wz="next">Next</button>' : ''}</div>`;
    note = '';
    if (at === 0 && !form) { const m = $('#wz-msgs'); m.scrollTop = m.scrollHeight; const box = $('#wz-say'); if (box && !thinking) box.focus(); }
  };
  const addName = async (name, kind) => { name = String(name || '').trim(); if (!name) return; if (Object.values(S.project.subjects).some((u) => SH.forms(u).includes(name.toLowerCase()))) { note = `"${name}" is already in your cast.`; return draw(); } await api('POST', '/api/subjects', { name, kind }); await reload(); const i = $('#wz-new'); if (i) i.focus(); };
  const upload = async (files, sid) => {
    let err = null;
    for (const f of files) {
      try {
        if (sid) { await uploadFile(f, { subject: sid }); continue; }
        const g = guessFromFile(f.name), hit = g.name && Object.keys(S.project.subjects).find((id) => subj(id).named && SH.forms(subj(id)).includes(g.name.toLowerCase()));
        if (hit) await uploadFile(f, { subject: hit, where: g.where });
        else { const r = await uploadFile(f, { newSubject: 1 }); if (g.name) { await api('POST', '/api/subjects/tag', { items: [{ subjectId: r.subjectId, name: g.name, where: g.where }] }); await sync(true); } } // a clear filename names the new card
      } catch (e) { err = err || e; }
    }
    if (err) note = err.message; await reload();
  };
  const saveStep0 = async () => {
    const name = $('#wz-name').value.trim() || S.project.name, aspectRatio = $('#wz-ratio').value, story = $('#wz-story').value;
    await api('PATCH', '/api/project', { name, aspectRatio, story }); Object.assign(S.project, { name, aspectRatio, story });
    suggested = story.trim().length > 20 ? (await api('POST', '/api/cast-names', { text: story }).catch(() => ({ names: [] }))).names : [];
  };
  d.oninput = (e) => { const k = e.target.dataset.wcam; if (!k) return; cam[k] = e.target.value; $('#wz-camprev').textContent = camText(); };
  d.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'wz-say') { e.preventDefault(); const v = e.target.value.trim(); if (v) askNext(v); return; }
    if (e.key === 'Enter' && e.target.id === 'wz-new') { e.preventDefault(); addName(e.target.value, $('#wz-newkind').value).catch(showError); } };
  d.onchange = async (e) => {
    const t = e.target, row = t.closest('[data-id]'), id = row && row.dataset.id; if (!id) return;
    try {
      if (t.dataset.wn) { const v = t.value.trim(); if (v && v !== subj(id).name) await api('PATCH', '/api/subjects/' + id, { name: v }); }
      else if (t.dataset.wk) await api('PATCH', '/api/subjects/' + id, { kind: t.value });
      else if (t.dataset.wvo) { await api('PATCH', '/api/subjects/' + id, { voice: t.value }); subj(id).voice = t.value.trim(); return; }
      else if (t.dataset.wdesc) { await api('PATCH', '/api/subjects/' + id, { desc: t.value }); subj(id).desc = t.value.trim(); return; }
      else if (t.dataset.wu) { if (!t.value.trim()) return; await api('POST', '/api/subjects/tag', { items: [{ subjectId: id, name: t.value }] }); }
      else if (t.dataset.wv) { const mid = t.closest('.wzfile').dataset.mid; await api('PATCH', '/api/subjects/' + id, { media: subj(id).media.map((m) => m.id === mid ? { id: m.id, where: t.value } : m) }); }
      else return;
      await reload();
    } catch (err) { note = err.message; await reload().catch(() => draw()); }
  };
  d.onclick = async (e) => {
    const pk = e.target.closest('[data-keep],[data-leave]'), b = e.target.closest('[data-wz],[data-x]'), row = e.target.closest('[data-id]'), id = row && row.dataset.id;
    try {
      if (pk && id) { pk.classList.toggle('on'); const on = (attr) => $$(`[data-${attr}].on`, row).map((x) => x.dataset[attr]); await api('PATCH', '/api/subjects/' + id, { keep: on('keep'), leave: on('leave') }); return await reload(); }
      if (!b) return; if (b.dataset.x !== undefined) { if (at === 1) await saveCam(); return d.close(); }
      const a = b.dataset.wz;
      if (a === 'next') { b.disabled = true; if (at === 0) await saveStep0(); else if (at === 1) await saveCam(); else if (at === 2 && $('#wz-new').value.trim()) await addName($('#wz-new').value, $('#wz-newkind').value); at++; draw(); }
      else if (a === 'back') { if (at === 1) await saveCam(); at--; draw(); }
      else if (a === 'goto') { at = Number(b.dataset.step); draw(); }
      else if (a === 'campre') { cam = Object.assign({}, CAM_PRESETS[b.dataset.k][1]); draw(); }
      else if (a === 'makesheet' && id) {
        const ta = row.querySelector('[data-wdesc]'); if (ta && ta.value.trim() !== String(subj(id).desc || '').trim()) { await api('PATCH', '/api/subjects/' + id, { desc: ta.value }); subj(id).desc = ta.value.trim(); }
        busy.add(id); draw();
        try { await makeSheetFor(id); } catch (err) { note = err.message; } finally { busy.delete(id); await reload(); }
      }
      else if (a === 'copyprompt' && id) { const text = sheetPrompt(id); try { await navigator.clipboard.writeText(text); toast('Prompt copied. Paste it into your image model, fill in the ‹marked› parts, and add the picture it makes here.'); } catch (e) { window.prompt('Copy this prompt:', text); } }
      else if (a === 'say') { const v = $('#wz-say').value.trim(); if (v) askNext(v); }
      else if (a === 'use') { b.disabled = true; await useSummary(); }
      else if (a === 'form') { form = true; draw(); }
      else if (a === 'chat') { form = false; draw(); if (!chat.length) askNext(); }
      else if (a === 'fresh') { if (!fresh) { fresh = true; return draw(); } await api('POST', '/api/new-project', { name: 'Untitled project' }); store.set('guideDone', '0'); sel = null; checked.clear(); fresh = false; suggested = []; round++; thinking = false; chat.length = 0; summary = null; await sync(); draw(); if (!form) askNext(); }
      else if (a === 'add') await addName($('#wz-new').value, $('#wz-newkind').value);
      else if (a === 'sug') await addName(b.dataset.n, 'person');
      else if (a === 'del' && id) { await api('DELETE', '/api/subjects/' + id); await reload(); }
      else if (a === 'bulk') chooseFiles(ANY, true, (fs) => upload(fs).catch(showError));
      else if (a === 'files' && id) chooseFiles(ANY, true, (fs) => upload(fs, id).catch(showError));
      else if (a === 'rmfile' && id) { const mid = b.closest('.wzfile').dataset.mid; await api('PATCH', '/api/subjects/' + id, { media: subj(id).media.filter((m) => m.id !== mid) }); await reload(); }
      else if (a === 'plan') { const story = (S.project.story || '').trim(); d.close(); openPlanner(story, ai && story ? 'idea' : 'script'); }
      else if (a === 'write') { d.close(); const first = S.project.scenes[0]; if (first) select(first.id, true); }
    } catch (err) { note = err.message; draw(); }
  };
  d.ondragover = (e) => { if (at !== 3 || !e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return; e.preventDefault(); $$('#dlg-in .over').forEach((x) => x.classList.remove('over')); const z = e.target.closest('.wzcard,.dropzone'); if (z) z.classList.add('over'); };
  d.ondrop = (e) => { if (at !== 3 || !e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); const c = e.target.closest('.wzcard'); upload([...e.dataTransfer.files], c ? c.dataset.id : null).catch(showError); };
  d.oncancel = null;
  d.addEventListener('close', () => { d.onkeydown = d.ondragover = d.ondrop = null; store.set('setupSeen', '1'); sync().catch(showError); }, { once: true });
  flush().catch(() => {}).then(() => { draw(); d.showModal(); if (at === 0 && !form) askNext(); });
}
$('#setup').onclick = () => seriesSetup(0);

// ---------- project settings ----------
$('#pname').addEventListener('change', (e) => { S.project.name = e.target.value; document.title = e.target.value + ' · Scene Grid'; api('PATCH', '/api/project', { name: e.target.value }).catch(showError); });
$('#ratio').addEventListener('change', (e) => { S.project.aspectRatio = e.target.value; api('PATCH', '/api/project', { aspectRatio: e.target.value }).catch(showError); });
function repriced() { renderList(); edDerived(); totals(); }
$('#pmode').addEventListener('click', (e) => { const m = e.target.dataset.m; if (!m) return; S.project.pricingMode = m; api('PATCH', '/api/project', { pricingMode: m }).catch(showError); repriced(); });
for (const [id, k] of [['r-rt', 'realtime'], ['r-b', 'batch']]) $('#' + id).addEventListener('change', (e) => { const v = Number(e.target.value); if (!(v >= 0)) return; S.project.rates[k] = v; api('PATCH', '/api/project', { rates: S.project.rates }).catch(showError); repriced(); });
function setAdv(on) { document.body.classList.toggle('adv', on); $('#advtoggle').classList.toggle('on', on); $('#advtoggle').textContent = on ? 'Advanced: on' : 'Advanced'; store.set('adv', on ? '1' : '0'); if (S) { renderList(); const ed = $('#editor'); if (ed._sigs) { ed._sigs = {}; edDerived(true); } totals(); } }
$('#advtoggle').onclick = () => setAdv(!adv());

// ---------- loading and polling ----------
// Full reload after a structural change. quiet = data only (used while the details dialog is open).
async function sync(quiet) {
  const d = await api('GET', '/api/state'); S = d; S.project.config = d.config.refineEngine;
  if (!scene(sel)) sel = (S.project.scenes[0] || {}).id || null;
  for (const id of [...checked]) if (!scene(id)) checked.delete(id);
  if (quiet) return;
  $('#pname').value = S.project.name; $('#ratio').value = S.project.aspectRatio; $('#r-rt').value = S.project.rates.realtime; $('#r-b').value = S.project.rates.batch;
  document.title = S.project.name + ' · Scene Grid'; setNotice(); cameraBtn(); renderList(); renderEditor(); renderCast(); totals(); captureNeeded();
}
// After a change to characters: refresh everything that depends on them without disturbing the prompt box.
async function softSync() {
  const d = await api('GET', '/api/state'), s = cur(), typed = s && { prompt: s.prompt };
  S = d; S.project.config = d.config.refineEngine; if (s && cur() && typed) cur().prompt = $('#prompt') ? $('#prompt').value : typed.prompt;
  renderCast(); S.project.scenes.forEach(updateRow); const ed = $('#editor'); if (ed._sigs) { ed._sigs = {}; edDerived(true); } totals();
}
// Light refresh while generating: only takes change, so typing is never interrupted.
async function poll() {
  if (!S || $('#libdlg').open || Object.keys(timers).length) return;
  const d = await api('GET', '/api/state'); S.config = d.config;
  for (const id in d.project.media) if (S.project.media[id]) S.project.media[id].assetId = d.project.media[id].assetId;
  for (const ns of d.project.scenes) { const s = scene(ns.id); if (!s) continue; if (JSON.stringify(s.takes) !== JSON.stringify(ns.takes)) { s.takes = ns.takes; if (s.chosen && !s.takes.some((t) => t.id === s.chosen)) s.chosen = null; updateRow(s); if (s.id === sel) edDerived(); } }
  totals();
}
if (store.get('adv') === '1') { document.body.classList.add('adv'); $('#advtoggle').classList.add('on'); $('#advtoggle').textContent = 'Advanced: on'; }
sync().then(() => { if (typeof sxRoute === 'function') sxRoute(); }).catch(showError); // the show-first screens decide what opens first
setInterval(() => poll().catch(() => {}), 3000);
