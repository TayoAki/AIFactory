'use strict';
/* The storyboard: each sequence as a row of panels, one per shot. A panel has a still made from the same references
   the video will use; approving every still in a scene is what lets it be generated. The animatic plays the panels in
   order at their timings. Uses the page's shared helpers from app.js. */
const BD = { ep: null, open: null, busy: {}, lost: {}, working: {}, mode: store.get('bdMode') || 'rows' };
const STILL_COST = 0.04; // about what one still costs with the default image model
const stillUrl = (id) => { const m = id && med(id); return m && m.file ? '/files/uploads/' + esc(m.file) : null; };
const short = (x, n) => { x = String(x || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
const panelOf = (sid, pid) => { const s = scene(sid); return s && (s.panels || []).find((p) => p.id === pid); };
const bdScenes = () => S.project.scenes.filter((s) => BD.ep == null || s.episode === BD.ep);
function bdRows() { // neighbouring scenes in the same sequence share a row
  const out = [];
  for (const s of bdScenes()) { const key = s.sequence || 'one:' + s.id, last = out[out.length - 1]; if (last && last.key === key) last.scenes.push(s); else out.push({ key, seq: s.sequence ? S.project.sequences[s.sequence] : null, scenes: [s] }); }
  return out;
}
function bdStats(list) {
  let panels = 0, ok = 0, stills = 0, ready = 0, secs = 0;
  for (const s of list) { const b = SH.boardState(s); panels += b.panels; ok += b.approved; stills += b.stills; secs += Number(s.duration) || 0; if (b.panels && b.approved === b.panels) ready++; }
  return { panels, ok, stills, ready, secs, scenes: list.length };
}
const fmt = (n) => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}`;

// ---------- the board ----------
function openBoard(opts) {
  opts = opts || {}; const s = opts.sid && scene(opts.sid);
  if (s) BD.ep = s.episode; else if (BD.ep == null && cur()) BD.ep = cur().episode;
  if (s && s.panels && s.panels.length) BD.open = { sid: s.id, pid: (opts.pid || s.panels[0].id) };
  $('#board').hidden = false; document.body.classList.add('boarding'); renderBoard();
  if (s) setTimeout(() => { const el = $(`#board [data-scene="${s.id}"]`); if (el) el.scrollIntoView({ block: 'center', inline: 'center' }); }, 30);
}
$('#board').addEventListener('click', (e) => { const m = e.target.closest('#bd-mode button'); if (!m) return; if (BD.mode === 'canvas' && typeof cvSave === 'function') cvSave(true); BD.mode = m.dataset.m; store.set('bdMode', BD.mode); BD.open = BD.mode === 'canvas' ? null : BD.open; renderBoard(); });
function closeBoard() { if (BD.mode === 'canvas' && typeof cvSave === 'function') cvSave(true); $('#board').hidden = true; document.body.classList.remove('boarding'); BD.open = null; S.project.scenes.forEach(updateRow); const ed = $('#editor'); if (ed._sigs) { ed._sigs = {}; edDerived(true); } }
function cardHtml(s, p, i) {
  const url = stillUrl(p.still), busy = BD.busy[p.id], on = BD.open && BD.open.pid === p.id, line = (p.dialogue || [])[0];
  return `<button class="bd-p ${p.approved ? 'ok' : p.still ? 'look' : 'none'} ${busy ? 'busy' : ''} ${on ? 'on' : ''}" data-sid="${s.id}" data-pid="${p.id}" title="${esc(short(p.action, 300))}">
    <span class="pic">${url ? `<img src="${url}" alt="" loading="lazy">` : `<span class="txt">${esc(short(p.action, 110))}</span>`}<span class="n">${i + 1}</span><span class="sec">${p.seconds}s</span>${p.approved ? '<span class="tick">✓</span>' : ''}${busy ? '<span class="spin">Drawing…</span>' : ''}</span>
    <span class="full"><b>Shot ${i + 1} · ${p.seconds}s · ${esc(p.size || 'no size')}</b>${esc(p.action)}${(p.dialogue || []).map((d) => `<i>${esc(d.who)}${d.how ? ' (' + esc(d.how) + ')' : ''}: “${esc(d.line)}”</i>`).join('')}</span><span class="cap"><b>${esc(p.size || 'No size')}</b>${line ? `<i>${esc(SH.cap(line.who.toLowerCase()))}: “${esc(short(line.line, 60))}”</i>` : `<span>${esc(short(p.action, 60))}</span>`}</span></button>`;
}
function sceneHtml(s) {
  const b = SH.boardState(s), secs = SH.panelSeconds(s), lost = BD.lost[s.id], work = BD.working[s.id];
  const state = !b.panels ? '' : b.approved === b.panels ? '<span class="ready">ready to generate</span>' : `${b.approved}/${b.panels} approved`;
  return `<div class="bd-scene" data-scene="${s.id}"><div class="bd-shead"><button class="linkbtn" data-bd="goto" data-sid="${s.id}">${esc(s.name || 'Untitled scene')}</button><span class="mini">${b.panels ? secs + ' s · ' : ''}${state}</span>${s.takes.some((t) => t.status === 'succeeded') ? '<span class="mini">· has video</span>' : ''}</div>
    ${lost && lost.length ? `<div class="bd-warn">Not found in the panels: ${lost.map((x) => '“' + esc(short(x, 50)) + '”').join(', ')}</div>` : ''}
    <div class="bd-panels">${b.panels ? s.panels.map((p, i) => cardHtml(s, p, i)).join('') : `<div class="bd-empty">${work ? esc(work) : `No panels yet.<button class="btn small" data-bd="draft" data-sid="${s.id}">Draft panels</button>`}</div>`}</div></div>`;
}
function rowHtml(r) {
  const st = bdStats(r.scenes), drafts = r.scenes.filter((s) => !(s.panels || []).length).length, need = r.scenes.reduce((n, s) => n + (s.panels || []).filter((p) => !p.still).length, 0);
  return `<section class="bd-row" data-key="${esc(r.key)}"><div class="bd-rhead"><b>${esc(r.seq ? r.seq.name : r.scenes[0].name || 'Untitled scene')}</b><span class="mini">${plural(st.scenes, 'scene')} · ${fmt(st.secs)} · ${st.ok}/${st.panels} panels approved</span>
    ${r.seq ? `<button class="linkbtn" data-bd="seq" data-id="${r.scenes[0].sequence}">wardrobe and set</button>` : ''}<span class="grow"></span>
    ${drafts ? `<button class="btn small" data-bd="draftrow">Draft panels (${drafts})</button>` : ''}
    ${need ? `<button class="btn small" data-bd="stillsrow" ${S.config.stills ? '' : 'disabled title="Stills need an OpenRouter key"'}>Make missing stills (${need} · about ${money(need * STILL_COST)})</button>` : ''}
    <button class="btn small" data-bd="playrow" ${st.panels ? '' : 'disabled'}>▶ Play</button></div>
    <div class="bd-strip">${r.scenes.map(sceneHtml).join('')}</div></section>`;
}
function topHtml() {
  const eps = [...new Set(S.project.scenes.map((s) => s.episode))].sort((a, b) => a - b), st = bdStats(bdScenes());
  return `<b class="bd-title">Storyboard</b><span class="seg" id="bd-mode" title="Rows: one row per sequence. Grid: a storyboard sheet with captions. Canvas: a free-form workspace of wired steps.">${['rows', 'grid', 'canvas'].map((m) => `<button data-m="${m}" class="${BD.mode === m ? 'on' : ''}">${SH.cap(m)}</button>`).join('')}</span>${BD.mode === 'canvas' ? '' : eps.length > 1 ? `<select id="bd-ep"><option value="">All episodes</option>${eps.map((e) => `<option value="${e}" ${BD.ep === e ? 'selected' : ''}>Episode ${e}</option>`).join('')}</select>` : ''}
    <span class="mini">${st.ok}/${st.panels} panels approved · ${st.ready}/${st.scenes} scenes ready · ${fmt(st.secs)} · stills and reviews so far ${money(S.project.aiSpend || 0)}</span><span class="grow"></span>
    <label class="mini" title="When on, a scene can only be generated once every panel has an approved still"><input type="checkbox" id="bd-first" ${S.project.boardFirst !== false ? 'checked' : ''}> Video only from an approved storyboard</label>
    <button class="btn" data-bd="play" ${st.panels ? '' : 'disabled'}>▶ Animatic</button><button class="btn" data-bd="close">Close</button>`;
}
function renderBoard() {
  const root = $('#board'); if (root.hidden) return; root.classList.toggle('grid', BD.mode === 'grid');
  if (BD.mode === 'canvas') { CV.ep = null; root.innerHTML = `<div class="bd-top">${topHtml()}</div><div class="bd-main"><div class="cv" id="cv"></div></div>`; cvMount(); return; }
  const body = $('#bd-body'), keep = body ? { top: body.scrollTop, left: Object.fromEntries($$('.bd-strip', body).map((x) => [x.closest('.bd-row').dataset.key, x.scrollLeft])) } : null;
  root.innerHTML = `<div class="bd-top">${topHtml()}</div><div class="bd-main"><div class="bd-body" id="bd-body">${bdRows().map(rowHtml).join('') || '<p class="hint" style="padding:20px">No scenes in this episode.</p>'}</div><aside class="bd-drawer" id="bd-drawer" ${BD.open ? '' : 'hidden'}>${drawerHtml()}</aside></div>`;
  if (keep) { const b2 = $('#bd-body'); b2.scrollTop = keep.top; $$('.bd-strip', b2).forEach((x) => { const v = keep.left[x.closest('.bd-row').dataset.key]; if (v) x.scrollLeft = v; }); }
}
function refreshScene(s) { // redraw one scene and its row header without losing scroll positions
  const el = $(`#board [data-scene="${s.id}"]`); if (!el) return renderBoard();
  const strip = el.closest('.bd-strip'), left = strip.scrollLeft; el.outerHTML = sceneHtml(s); strip.scrollLeft = left;
  const row = strip.closest('.bd-row'), r = bdRows().find((x) => x.key === row.dataset.key); if (r) { const h = $('.bd-rhead', row); const t = document.createElement('div'); t.innerHTML = rowHtml(r); h.replaceWith($('.bd-rhead', t)); }
  $('#board .bd-top').innerHTML = topHtml(); drawDrawer();
}
function drawDrawer() { const d = $('#bd-drawer'); if (!d) return; d.hidden = !BD.open; if (BD.open) { const keep = d.scrollTop; d.innerHTML = drawerHtml(); d.scrollTop = keep; } }

// ---------- one panel ----------
const opt = (list, v, none) => `<option value="">${none}</option>` + list.map((x) => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
function drawerHtml() {
  if (!BD.open) return ''; const s = scene(BD.open.sid), p = s && panelOf(s.id, BD.open.pid); if (!p) { BD.open = null; return ''; }
  const i = s.panels.indexOf(p), url = stillUrl(p.still), busy = BD.busy[p.id], secs = SH.panelSeconds(s), m = p.still && med(p.still);
  const secNote = !Number.isInteger(secs) ? 'not a whole number of seconds' : secs < 4 ? 'under the 4-second minimum' : secs > 30 ? 'over the 30-second maximum' : '';
  return `<div class="bd-dhead"><b>${esc(s.name || 'Scene')}</b><span class="mini">panel ${i + 1} of ${s.panels.length}</span><span class="grow"></span><button class="btn small" data-bd="prev" ${i ? '' : 'disabled'} title="Previous panel (←)">←</button><button class="btn small" data-bd="next" title="Next panel (→)">→</button><button class="x" data-bd="closep" title="Close">×</button></div>
    <div class="bd-big ${p.approved ? 'ok' : ''}">${url ? `<img src="${url}" alt="">` : `<span class="txt">${busy ? '' : 'No still yet.'}</span>`}${busy ? '<span class="spin">Drawing the still… about 20 seconds</span>' : ''}${p.approved ? '<span class="tick">✓ Approved</span>' : ''}</div>
    ${(p.stills || []).length > 1 ? `<div class="bd-hist">${p.stills.slice().reverse().map((id) => `<button data-bd="use" data-mid="${id}" class="${id === p.still ? 'on' : ''}" title="Show this version"><img src="${stillUrl(id)}" alt=""></button>`).join('')}</div>` : ''}
    <div class="bd-acts"><button class="btn ${p.still ? '' : 'primary'}" data-bd="still" ${busy || !S.config.stills ? 'disabled' : ''} title="${S.config.stills ? 'Draws this shot from the same references the video uses, about ' + money(STILL_COST) + ' (R)' : 'Stills need an OpenRouter key'}">${p.still ? 'Try again' : 'Make still'}</button>
      ${p.still ? `<button class="btn ${p.approved ? 'on' : 'primary'}" data-bd="approve" ${busy ? 'disabled' : ''} title="Approve when the faces, clothes and set are right (A)">${p.approved ? 'Approved ✓ (undo)' : 'Approve'}</button>` : ''}</div>
    ${m && m.refs ? `<p class="mini">Drawn from: ${esc(m.refs.join(', '))}.${m.cost ? ' Cost ' + money(m.cost) + '.' : ''}</p>` : ''}
    <div class="bd-f"><label>Seconds <input type="number" min="0.5" max="15" step="0.5" data-pf="seconds" value="${p.seconds}"></label>
      <label>Shot size <select data-pf="size">${opt(SH.LOOK.size[1], p.size, 'Not set')}</select></label>
      <label>Angle <select data-pf="angle">${opt(SH.LOOK.angle[1], p.angle, 'Not set')}</select></label>
      <label>Movement <select data-pf="move">${opt(SH.LOOK.move[1], p.move, 'Not set')}</select></label></div>
    <label class="wzl">What the camera sees</label><textarea data-pf="action" rows="4">${esc(p.action)}</textarea>
    <label class="wzl">Dialogue <span class="mini">word for word</span></label>
    <div class="bd-lines">${(p.dialogue || []).map((d, k) => `<div class="bd-line" data-k="${k}"><input type="text" data-pd="who" value="${esc(d.who)}" placeholder="WHO"><input type="text" data-pd="how" value="${esc(d.how)}" placeholder="delivery"><button class="x" data-bd="rmline" title="Remove line">×</button><textarea data-pd="line" rows="2" placeholder="The line">${esc(d.line)}</textarea></div>`).join('')}<button class="linkbtn" data-bd="addline">+ Add a line</button></div>
    <div class="bd-f two"><label>Sound effect <input type="text" data-pf="sound" value="${esc(p.sound)}" placeholder="e.g. a heavy thud"></label><label>On-screen text <input type="text" data-pf="onscreen" value="${esc(p.onscreen)}" placeholder="exact words, if any"></label></div>
    <div class="bd-acts"><button class="btn small" data-bd="left" ${i ? '' : 'disabled'}>Move left</button><button class="btn small" data-bd="right" ${i < s.panels.length - 1 ? '' : 'disabled'}>Move right</button><button class="btn small" data-bd="add">+ Panel after</button><button class="btn small" data-bd="del">${BD.sure === p.id ? 'Click again to delete' : 'Delete panel'}</button></div>
    <div class="bd-scenebox"><b>This scene</b><p class="mini ${secNote ? 'warnt' : ''}">The panels add up to ${secs} s${secNote ? ', ' + secNote : ''}. The video is sent from them, one timed shot per panel.</p>
      <label class="mini"><input type="checkbox" data-bd="startstill" ${s.startOnStill !== false ? 'checked' : ''}> Start the video on panel 1's approved still. It fixes the opening faces, clothes and set; reference photos are then not sent with this clip.</label>
      <div class="bd-acts"><button class="btn small" data-bd="redraft">${BD.sure === 'redraft:' + s.id ? 'Replaces every panel and its stills. Click again.' : 'Redraft panels'}</button><button class="btn small" data-bd="playscene">▶ Play this scene</button><button class="btn small" data-bd="tocanvas" title="Lays out how this still is made (its references, prompt and image step) on the canvas, to change and run again">Open on canvas</button><button class="btn small" data-bd="goto" data-sid="${s.id}">Open scene</button></div></div>`;
}
function savePanels(s) { const secs = SH.panelSeconds(s); patchScene(s, { panels: s.panels, duration: secs }); }
async function makeStill(s, p) {
  if (BD.busy[p.id]) return; BD.busy[p.id] = true; refreshScene(s);
  try {
    await flush(); const r = await api('POST', `/api/scenes/${s.id}/panels/${p.id}/still`);
    S.project.media[r.id] = r.media; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4);
    const q = panelOf(s.id, p.id); if (q && r.panel) Object.assign(q, { still: r.panel.still, stills: r.panel.stills, approved: r.panel.approved });
  } catch (e) { showError(e); } finally { delete BD.busy[p.id]; const t = scene(s.id); if (t) refreshScene(t); }
}
async function draftScene(s, replace) {
  BD.working[s.id] = 'Drafting panels…'; refreshScene(s);
  try { await flush(); const r = await api('POST', `/api/scenes/${s.id}/panels/draft`, { replace: !!replace }); const t = scene(s.id); if (t) { Object.assign(t, { panels: r.scene.panels, overview: r.scene.overview, duration: r.scene.duration }); BD.lost[s.id] = r.lost; } return r; }
  finally { delete BD.working[s.id]; const t = scene(s.id); if (t) refreshScene(t); }
}
async function pool(items, n, fn) { const q = items.slice(); await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); })); }

$('#board').addEventListener('click', async (e) => {
  const card = e.target.closest('.bd-p'); if (card) { BD.open = { sid: card.dataset.sid, pid: card.dataset.pid }; BD.sure = null; $$('#board .bd-p.on').forEach((x) => x.classList.remove('on')); card.classList.add('on'); drawDrawer(); return; }
  const b = e.target.closest('[data-bd]'); if (!b || b.tagName === 'INPUT') return; const a = b.dataset.bd, row = b.closest('.bd-row'), rowScenes = () => (bdRows().find((r) => r.key === row.dataset.key) || { scenes: [] }).scenes;
  const s = BD.open && scene(BD.open.sid), p = s && panelOf(s.id, BD.open.pid), sure = BD.sure; if (a !== 'del' && a !== 'redraft') BD.sure = null;
  try {
    if (a === 'close') closeBoard();
    else if (a === 'goto') { closeBoard(); select(b.dataset.sid, true); }
    else if (a === 'seq') openSequences(b.dataset.id);
    else if (a === 'play') animatic(bdScenes());
    else if (a === 'playrow') animatic(rowScenes());
    else if (a === 'draft') { const r = await draftScene(scene(b.dataset.sid)); if (r.lost.length) toast(`${plural(r.lost.length, 'line')} from the scene did not make it into the panels. They are listed above the panels.`, null, null, 9000); }
    else if (a === 'draftrow') { const list = rowScenes().filter((x) => !(x.panels || []).length); b.disabled = true; for (const x of list) await draftScene(x); toast(`Drafted panels for ${plural(list.length, 'scene')}. Read them, then make the stills.`); }
    else if (a === 'stillsrow') { const jobs = []; rowScenes().forEach((x) => (x.panels || []).forEach((q) => { if (!q.still) jobs.push([x, q]); })); b.disabled = true; let done = 0; await pool(jobs, 3, async ([x, q]) => { await makeStill(x, q); done++; }); toast(`Made ${plural(done, 'still')}. Click each panel to check it and approve it.`); }
    else if (!p) return;
    else if (a === 'closep') { BD.open = null; $$('#board .bd-p.on').forEach((x) => x.classList.remove('on')); drawDrawer(); }
    else if (a === 'prev' || a === 'next') stepPanel(a === 'prev' ? -1 : 1);
    else if (a === 'still') makeStill(s, p);
    else if (a === 'approve') { const on = !p.approved; const r = await api('POST', `/api/scenes/${s.id}/panels/${p.id}/pick`, { approved: on, forStill: p.still }); Object.assign(p, { approved: r.panel.approved }); refreshScene(s); if (on) stepPanel(1, true); }
    else if (a === 'use') { const r = await api('POST', `/api/scenes/${s.id}/panels/${p.id}/pick`, { still: b.dataset.mid }); Object.assign(p, { still: r.panel.still, approved: r.panel.approved }); refreshScene(s); }
    else if (a === 'addline') { p.dialogue = (p.dialogue || []).concat({ who: '', how: '', line: '' }); savePanels(s); drawDrawer(); }
    else if (a === 'rmline') { p.dialogue.splice(+b.closest('.bd-line').dataset.k, 1); savePanels(s); refreshScene(s); }
    else if (a === 'left' || a === 'right') { const i = s.panels.indexOf(p), j = i + (a === 'left' ? -1 : 1); s.panels.splice(i, 1); s.panels.splice(j, 0, p); savePanels(s); refreshScene(s); }
    else if (a === 'add') { const i = s.panels.indexOf(p), np = { id: 'p_' + Math.random().toString(16).slice(2, 12), seconds: 2, size: '', angle: '', move: '', action: '', dialogue: [], sound: '', onscreen: '', still: null, stills: [], approved: false }; s.panels.splice(i + 1, 0, np); savePanels(s); BD.open.pid = np.id; refreshScene(s); }
    else if (a === 'del') { if (sure !== p.id) { BD.sure = p.id; return drawDrawer(); } BD.sure = null; const i = s.panels.indexOf(p); s.panels.splice(i, 1); savePanels(s); BD.open = s.panels.length ? { sid: s.id, pid: s.panels[Math.min(i, s.panels.length - 1)].id } : null; refreshScene(s); }
    else if (a === 'redraft') { if (sure !== 'redraft:' + s.id) { BD.sure = 'redraft:' + s.id; return drawDrawer(); } BD.sure = null; BD.open = null; await draftScene(s, true); const t = scene(s.id); if (t && t.panels.length) BD.open = { sid: t.id, pid: t.panels[0].id }; refreshScene(t || s); }
    else if (a === 'playscene') animatic([s]);
    else if (a === 'tocanvas') { await flush(); BD.mode = 'canvas'; store.set('bdMode', 'canvas'); renderBoard(); await cvOpenPanel(s.id, p.id); }
  } catch (err) { showError(err); }
});
function stepPanel(dir, quiet) {
  const flat = []; bdScenes().forEach((x) => (x.panels || []).forEach((q) => flat.push([x.id, q.id])));
  const i = flat.findIndex(([a, b]) => BD.open && a === BD.open.sid && b === BD.open.pid), n = flat[i + dir]; if (!n) return;
  BD.open = { sid: n[0], pid: n[1] }; $$('#board .bd-p.on').forEach((x) => x.classList.remove('on')); const c = $(`#board .bd-p[data-pid="${n[1]}"]`); if (c) { c.classList.add('on'); if (!quiet || true) c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } drawDrawer();
}
$('#board').addEventListener('input', (e) => {
  const s = BD.open && scene(BD.open.sid), p = s && panelOf(s.id, BD.open.pid), t = e.target; if (!p) return;
  if (t.dataset.pf) { p[t.dataset.pf] = t.dataset.pf === 'seconds' ? Math.max(0.5, Math.round((Number(t.value) || 0.5) * 2) / 2) : t.value; savePanels(s); }
  else if (t.dataset.pd) { const k = +t.closest('.bd-line').dataset.k; p.dialogue[k][t.dataset.pd] = t.dataset.pd === 'who' ? t.value.toUpperCase() : t.value; savePanels(s); }
});
$('#board').addEventListener('change', async (e) => {
  const t = e.target;
  if (t.closest && t.closest('#cv')) return;
  if (t.id === 'bd-ep') { BD.ep = t.value ? Number(t.value) : null; BD.open = null; renderBoard(); return; }
  if (t.id === 'bd-first') { S.project.boardFirst = t.checked; api('PATCH', '/api/project', { boardFirst: t.checked }).catch(showError); S.project.scenes.forEach(updateRow); return; }
  const s = BD.open && scene(BD.open.sid); if (!s) return;
  if (t.dataset.bd === 'startstill') { patchScene(s, { startOnStill: t.checked }); return; }
  if (t.dataset.pf || t.dataset.pd) { const p = panelOf(s.id, BD.open.pid); if (p && t.dataset.pd === 'who') t.value = t.value.toUpperCase(); const el = $(`#board [data-scene="${s.id}"]`); if (el) { const strip = el.closest('.bd-strip'), left = strip.scrollLeft; el.outerHTML = sceneHtml(s); strip.scrollLeft = left; } $('#board .bd-top').innerHTML = topHtml(); if (t.dataset.pf === 'seconds') drawDrawer(); }
});
document.addEventListener('keydown', (e) => {
  if ($('#board').hidden || $('#anim').hidden === false || BD.mode === 'canvas' || e.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
  const s = BD.open && scene(BD.open.sid), p = s && panelOf(s.id, BD.open.pid);
  if (e.key === 'Escape') { if (BD.open) { BD.open = null; drawDrawer(); } else closeBoard(); }
  else if (e.key === 'ArrowRight' && p) { e.preventDefault(); stepPanel(1); } else if (e.key === 'ArrowLeft' && p) { e.preventDefault(); stepPanel(-1); }
  else if ((e.key === 'a' || e.key === 'A') && p && p.still && !BD.busy[p.id]) $('#bd-drawer [data-bd=approve]').click();
  else if ((e.key === 'r' || e.key === 'R') && p && S.config.stills && !BD.busy[p.id]) makeStill(s, p);
});
$('#storyboard').onclick = () => openBoard({ sid: sel });

// ---------- the animatic: panels in order at their timings ----------
const AN = { list: [], at: 0, t0: 0, from: 0, raf: 0, playing: false, total: 0, shown: -1 };
function animatic(scenes) {
  const list = []; let t = 0; scenes.forEach((s) => (s.panels || []).forEach((p, i) => { list.push({ s, p, i, start: t }); t += Number(p.seconds) || 0; }));
  if (!list.length) return toast('These scenes have no panels yet. Draft them first.');
  Object.assign(AN, { list, total: t, from: 0, shown: -1, playing: false });
  const box = $('#anim'); box.hidden = false;
  box.innerHTML = `<div class="an-stage"><div class="an-frame" id="an-frame"></div></div>
    <div class="an-bar"><button class="btn primary" id="an-play">▶ Play</button><span class="mini" id="an-time"></span>
    <div class="an-track" id="an-track">${list.map((x, k) => `<span style="flex:${x.p.seconds} 1 0" class="${k && list[k - 1].s !== x.s ? 'cut' : ''} ${x.p.approved ? 'ok' : x.p.still ? 'look' : ''}" data-k="${k}" title="${esc(x.s.name)} · panel ${x.i + 1} · ${x.p.seconds}s"></span>`).join('')}<i id="an-head"></i></div>
    <label class="mini"><input type="checkbox" id="an-voice" ${store.get('anVoice') !== '0' ? 'checked' : ''}> Read lines aloud</label><button class="btn" id="an-close">Close</button></div>`;
  anShow(0); anTick(true);
}
function anIndex(time) { let k = 0; for (let i = 0; i < AN.list.length; i++) if (time >= AN.list[i].start - 1e-6) k = i; return k; }
function anNow() { return AN.playing ? Math.min(AN.total, AN.from + (performance.now() - AN.t0) / 1000) : AN.from; }
function anShow(k) {
  if (k === AN.shown) return; AN.shown = k; const x = AN.list[k], url = stillUrl(x.p.still), lines = x.p.dialogue || [];
  $('#an-frame').innerHTML = `${url ? `<img src="${url}" alt="">` : `<div class="an-card"><b>${esc(x.p.size || 'Shot')}</b><p>${esc(x.p.action)}</p></div>`}
    <div class="an-meta">${esc(x.s.name || 'Scene')} · panel ${x.i + 1} · ${esc([x.p.size, x.p.angle, x.p.move].filter(Boolean).join(', ') || 'no camera notes')}${x.p.sound ? ' · ♪ ' + esc(x.p.sound) : ''}</div>
    ${lines.length ? `<div class="an-cap">${lines.map((d) => `<p><b>${esc(SH.cap(d.who.toLowerCase()))}${d.how ? ' (' + esc(d.how) + ')' : ''}:</b> ${esc(d.line)}</p>`).join('')}</div>` : ''}${x.p.onscreen ? `<div class="an-text">${esc(x.p.onscreen)}</div>` : ''}`;
  if (AN.playing && $('#an-voice').checked && 'speechSynthesis' in window && lines.length) {
    speechSynthesis.cancel(); const voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
    lines.forEach((d) => { const u = new SpeechSynthesisUtterance(d.line), h = [...d.who].reduce((n, c) => n + c.charCodeAt(0), 0); if (voices.length) u.voice = voices[h % voices.length]; u.rate = 1.08; speechSynthesis.speak(u); });
  }
}
function anTick(once) {
  cancelAnimationFrame(AN.raf); const t = anNow(); if (!AN.list.length || $('#anim').hidden) return;
  anShow(anIndex(t)); $('#an-head').style.left = (100 * t / AN.total) + '%'; $('#an-time').textContent = `${fmt(t)} / ${fmt(AN.total)}`;
  if (AN.playing && t >= AN.total) { anPause(); AN.from = 0; return; }
  if (AN.playing && !once) AN.raf = requestAnimationFrame(() => anTick());
}
function anPlay() { if (AN.from >= AN.total) AN.from = 0; AN.playing = true; AN.t0 = performance.now(); AN.shown = -1; $('#an-play').textContent = '❚❚ Pause'; anTick(); }
function anPause() { AN.from = anNow(); AN.playing = false; cancelAnimationFrame(AN.raf); if ('speechSynthesis' in window) speechSynthesis.cancel(); const b = $('#an-play'); if (b) b.textContent = '▶ Play'; }
function anSeek(t) { const was = AN.playing; anPause(); AN.from = Math.max(0, Math.min(AN.total, t)); AN.shown = -1; if (was) anPlay(); else anTick(true); }
function anClose() { anPause(); $('#anim').hidden = true; $('#anim').innerHTML = ''; AN.list = []; }
$('#anim').addEventListener('click', (e) => {
  if (e.target.id === 'an-play') return AN.playing ? anPause() : anPlay();
  if (e.target.id === 'an-close') return anClose();
  const tr = e.target.closest('#an-track'); if (tr) { const r = tr.getBoundingClientRect(); anSeek(AN.total * (e.clientX - r.left) / r.width); }
});
$('#anim').addEventListener('change', (e) => { if (e.target.id === 'an-voice') { store.set('anVoice', e.target.checked ? '1' : '0'); if (!e.target.checked && 'speechSynthesis' in window) speechSynthesis.cancel(); } });
document.addEventListener('keydown', (e) => {
  if ($('#anim').hidden || e.target.closest('input,textarea,select')) return;
  if (e.key === ' ') { e.preventDefault(); AN.playing ? anPause() : anPlay(); } else if (e.key === 'Escape') anClose();
  else if (e.key === 'ArrowRight') anSeek((AN.list[AN.shown + 1] || { start: AN.total }).start); else if (e.key === 'ArrowLeft') anSeek((AN.list[Math.max(0, AN.shown - (anNow() - AN.list[AN.shown].start < 0.5 ? 1 : 0))] || { start: 0 }).start);
});

// ---------- take reviews ----------
function reviewBadge(t) {
  const r = t.review; if (!r) return t.status === 'succeeded' && t.video && S.config.reviews ? '<button class="btn small" data-act="review">Review this take</button>' : '';
  if (r.status === 'queued' || r.status === 'running') return '<div class="rv run">Reviewing…</div>';
  if (r.status === 'skipped') return `<div class="rv mini" title="${esc(r.note || '')}">Not reviewed</div>`;
  if (r.status === 'failed') return `<div class="rv bad" title="${esc(r.error || '')}">Review failed <button class="linkbtn" data-act="review">retry</button></div>`;
  const hi = (r.issues || []).filter((x) => x.severity === 'high').length, missed = (r.dialogue || []).filter((d) => d.heard !== 'yes').length;
  return `<button class="rv ${r.score >= 8 ? 'ok' : r.score >= 5 ? 'mid' : 'bad'}" data-act="reviewshow"><b>${r.score || '?'}/10</b>${hi ? ' · ' + plural(hi, 'big issue') : ''}${missed ? ' · ' + plural(missed, 'line') + ' off' : ''}</button>`;
}
function showReview(s, t) {
  const r = t.review || {}, n = s.takes.indexOf(t) + 1, at = (x) => (x.at == null ? '' : `<b>${x.at}s</b> `);
  ask(`<h2>${esc(s.name || 'Scene')}: review of take ${n}</h2><p style="font-size:15px"><b>${r.score || '?'}/10.</b> ${esc(r.summary || '')}</p>
    ${(r.issues || []).length ? `<h3 class="rvh">Issues</h3><ul class="rvl">${r.issues.map((x) => `<li class="${x.severity}">${at(x)}<span class="tag">${esc(x.type)}</span> ${esc(x.note)}</li>`).join('')}</ul>` : '<p>No issues found.</p>'}
    ${(r.dialogue || []).length ? `<h3 class="rvh">Dialogue</h3><ul class="rvl">${r.dialogue.map((d) => `<li class="${d.heard === 'yes' ? 'low' : d.heard === 'partly' ? 'medium' : 'high'}">${d.heard === 'yes' ? '✓' : d.heard === 'partly' ? '~' : '✗'} “${esc(d.line)}”${d.note ? ` <span class="mini">${esc(d.note)}</span>` : ''}</li>`).join('')}</ul>` : ''}
    ${(r.keep || []).length ? `<h3 class="rvh">Works</h3><ul class="rvl">${r.keep.map((x) => `<li class="low">${esc(x)}</li>`).join('')}</ul>` : ''}
    <p class="mini">Reviewed by ${esc(r.model || 'an AI model')} from one frame per second and the audio${r.cost ? ', ' + money(r.cost) : ''}. It can miss lip-sync and fast motion; watch the take before you rely on it.</p>`, null, true);
}
