'use strict';
/* The show-first screens: Home (your shows), the Show page (episodes, cast, settings) and the Episode studio
   (library on the left, boards in the centre, cast on the right, the episode player along the bottom).
   A show is a project; a board is a scene marked as a board and becomes one clip of up to 30 seconds with
   6 shot slots, 3 character slots and a set slot. The older screens stay under "Classic view". */
const SX = { view: null, ep: null, tab: 'images', focus: null, balance: undefined, busy: {}, drafting: false, sigs: {}, drag: null };
const sxEl = () => $('#sx');
const EP_LENGTHS = [[60, '1:00'], [90, '1:30'], [120, '2:00'], [150, '2:30'], [180, '3:00'], [300, '5:00'], [600, '10:00']];
const STYLE_PRESET = 'Photorealistic, with natural skin texture and visible pores. No beauty filter and no airbrushed skin.\nNo musical score. Only sounds that come from inside the scene, and the dialogue.\nNo subtitles or captions.';
const upl = (id) => { const m = id && med(id); return m && m.file ? '/files/uploads/' + esc(m.file) : null; };
const epList = () => [...new Set(Object.keys(S.project.episodes || {}).map(Number).concat(S.project.scenes.map((s) => s.episode)))].sort((a, b) => a - b);
const epInfo = (n) => (S.project.episodes || {})[n] || { title: '', code: String(100 + n), script: '' };
const epBoards = (n) => S.project.scenes.filter((s) => s.episode === n);
const groupOf = (u) => u.group || u.name;
const takeVideo = (s) => { const t = s.takes.find((x) => x.id === s.chosen && x.video) || s.takes.slice().reverse().find((x) => x.status === 'succeeded' && x.video); return t || null; };
function boardStatus(s) {
  if (s.takes.some((t) => ACTIVE.includes(t.status))) return ['gen', 'Generating'];
  if (takeVideo(s) && s.chosen) return ['done', 'Done'];
  if (takeVideo(s)) return ['done', 'Pick a take'];
  return R(s).errors.length ? ['draft', 'Draft'] : ['ready', 'Ready'];
}
function sxRoute() {
  const h = location.hash || '#/';
  $('#anim') && !$('#anim').hidden && anClose && anClose();
  if (h === '#/classic') { sxEl().hidden = true; SX.view = null; plStop(); return; }
  sxEl().hidden = false;
  if (h.startsWith('#/ep/')) { SX.view = 'ep'; SX.ep = Number(h.slice(5)) || 1; renderStudio(true); }
  else if (h.startsWith('#/show')) { SX.view = 'show'; SX.tab = h.split('/')[2] || SX.showTab || 'episodes'; SX.showTab = SX.tab; renderShow(); }
  else { SX.view = 'home'; renderHome(); }
}
window.addEventListener('hashchange', () => { if (S) sxRoute(); });
$('#gohome').onclick = () => { location.hash = '#/'; };
async function sxBalance() { try { SX.balance = (await api('GET', '/api/balance')).balance; } catch (e) { SX.balance = null; } const b = $('#sx-bal'); if (b) b.textContent = SX.balance == null ? '' : 'Sand.ai ' + money(SX.balance); }
function topBar(crumbs) {
  const spent = S.project.scenes.reduce((n, s) => n + s.takes.filter((t) => t.status === 'succeeded' && !t.mock).reduce((k, t) => k + t.cost, 0), 0);
  setTimeout(sxBalance, 0);
  return `<header class="sx-top"><button class="sx-logo" data-go="#/">Scene Grid</button>${crumbs || ''}<span class="grow"></span>
    <span class="sx-chip" id="sx-bal" title="What is left on your Sand.ai account">${SX.balance == null ? '' : 'Sand.ai ' + money(SX.balance)}</span>
    <span class="sx-chip" title="Spent on this show: video, then pictures and reviews">${money(spent)} video · ${money(S.project.aiSpend || 0)} pictures</span>
    <button class="sx-link" data-go="#/classic" title="The older scene list, editor and storyboard">Classic view</button>${S.config.login ? '<a class="sx-link" href="/logout">Sign out</a>' : ''}</header>`;
}

// ---------- Home ----------
async function renderHome() {
  let list; try { await flush(); list = await api('GET', '/api/projects'); } catch (e) { return showError(e); }
  if (SX.view !== 'home') return;
  const cur = Object.assign({ current: true }, list.current), shows = [cur].concat(list.others), any = shows.some((x) => x.scenes || x.episodeCount);
  const card = (x) => `<button class="sx-poster" ${x.current ? 'data-go="#/show"' : `data-open="${esc(x.file)}"`} title="${esc(x.logline || x.name)}">
      <span class="pic">${x.poster ? `<img src="/files/uploads/${esc(x.poster)}" alt="">` : `<span class="ph">${esc(x.name)}</span>`}</span>
      <b>${esc(x.name)}</b><small>${plural(x.episodeCount || x.episodes || 0, 'episode')}${x.current ? ' · open' : ''}</small></button>`;
  const lastEp = Number(store.get('sxLastEp')) || epList()[0];
  sxEl().innerHTML = topBar() + `<div class="sx-page">
    ${any ? `<section class="sx-hero" style="${cur.poster ? `--bg:url('/files/uploads/${esc(cur.poster)}')` : ''}"><div class="in"><span class="sx-kicker">Continue</span><h1>${esc(cur.name)}</h1><p>${esc(cur.logline || '')}</p>
      <div class="row"><button class="sx-btn primary" data-go="#/ep/${lastEp || 1}">▶ ${esc(epInfo(lastEp || 1).code)} ${esc(epInfo(lastEp || 1).title)}</button><button class="sx-btn" data-go="#/show">Episodes and cast</button></div></div></section>`
    : `<section class="sx-hero first"><div class="in"><h1>Make your first vertical series</h1><p>Add a show, give it episodes, then storyboard each episode shot by shot before any video is made.</p>
      <div class="row"><button class="sx-btn primary" data-sx="addshow" data-from="script">Start from a script</button><button class="sx-btn" data-sx="addshow" data-from="idea">Start from an idea</button><button class="sx-btn" data-sx="addshow" data-from="blank">Start blank</button></div></div></section>`}
    <h2 class="sx-h2">Your shows</h2><div class="sx-row">${shows.filter((x) => x.current || x.scenes || x.episodeCount).map(card).join('')}<button class="sx-poster add" data-sx="addshow" data-from="script"><span class="pic"><span class="ph">+</span></span><b>Add a show</b><small>from a script, an idea or blank</small></button></div></div>`;
}
function addShowDialog(from) {
  const d = $('#dlg'); d.className = 'wide';
  $('#dlg-in').innerHTML = `<h2>Add a show</h2><p class="hint">The show you have open now is kept; you can go back to it from Home.</p>
    <div class="sx-form"><label>Title<input type="text" id="as-name" placeholder="e.g. THE FIRST SIGN"></label>
      <label>Logline<textarea id="as-log" rows="2" placeholder="One or two sentences: who, what they want, what is in the way."></textarea></label>
      <div class="two"><label>Format<select id="as-ratio"><option value="9:16">Vertical 9:16 (phones)</option><option value="16:9">Wide 16:9</option><option value="1:1">Square 1:1</option></select></label>
      <label>Episode length<select id="as-len">${EP_LENGTHS.map(([v, l]) => `<option value="${v}" ${v === 150 ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <label>Look, one line each <span class="mini">added to every clip</span><textarea id="as-look" rows="3">${esc(STYLE_PRESET)}</textarea></label>
      ${from === 'blank' ? '' : `<label>${from === 'idea' ? 'Your idea' : 'Script'} <span class="mini">${from === 'idea' ? 'after the show is made, a few questions turn this into the series' : 'split into episodes at its "EPISODE 101" headings; nothing is generated'}</span><textarea id="as-script" rows="8" placeholder="${from === 'idea' ? 'A sentence or two about the series.' : 'Paste the script, or open a file.'}"></textarea></label>
      ${from === 'idea' ? '' : '<button class="linkbtn" data-as="file">Open a file (.txt, .md, .docx)…</button>'}`}
      <label class="chk"><input type="checkbox" id="as-poster" ${S.config.stills ? 'checked' : 'disabled'}> Make a poster with Nano Banana (about $0.04)</label></div>
    <div id="as-msg"></div><div class="acts"><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-as="go">Create show</button></div>`;
  d.onchange = null; d.oninput = null; d.oncancel = null;
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.as === 'file') return chooseFiles(SCRIPT_FILES, false, async (fs) => { try { $('#as-script').value = await readScriptFile(fs[0]); if (!$('#as-name').value) $('#as-name').value = fs[0].name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' '); } catch (err) { $('#as-msg').innerHTML = `<div class="issues bad">${esc(err.message)}</div>`; } });
    if (b.dataset.as !== 'go') return;
    const name = $('#as-name').value.trim(); if (!name) { $('#as-msg').innerHTML = '<div class="issues bad">Give the show a title.</div>'; return; }
    b.disabled = true; b.textContent = 'Creating…';
    try {
      const script = from === 'script' && $('#as-script') ? $('#as-script').value : '', idea = from === 'idea' && $('#as-script') ? $('#as-script').value.trim() : '';
      await flush(); await api('POST', '/api/new-project', { show: true, name, logline: $('#as-log').value.trim() || idea, aspectRatio: $('#as-ratio').value, episodeLength: Number($('#as-len').value), always: $('#as-look').value, script, story: idea });
      store.set('guideDone', '1'); sel = null; checked.clear(); await sync(); d.close(); SX.showTab = 'episodes'; location.hash = '#/show/episodes';
      if ($('#as-poster').checked) makePoster();
      if (from === 'idea') setTimeout(() => seriesSetup(0), 300);
    } catch (err) { b.disabled = false; b.textContent = 'Create show'; $('#as-msg').innerHTML = `<div class="issues bad">${esc(err.message)}</div>`; }
  };
  d.showModal(); $('#as-name').focus();
}
async function makePoster() {
  SX.busy.poster = true; if (SX.view === 'show') renderShow();
  try { const r = await api('POST', '/api/shows/poster'); S.project.media[r.id] = r.media; S.project.poster = r.id; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); }
  catch (e) { showError(e); } finally { delete SX.busy.poster; if (SX.view === 'show') renderShow(); else if (SX.view === 'home') renderHome(); }
}

// ---------- Show page ----------
function renderShow() {
  const p = S.project, eps = epList(), tab = SX.tab, posterUrl = upl(p.poster);
  const epCard = (n) => {
    const e = epInfo(n), bs = epBoards(n), shots = bs.reduce((k, s) => k + (s.panels || []).length, 0), ok = bs.reduce((k, s) => k + (s.panels || []).filter((x) => x.approved && x.still).length, 0);
    const vids = bs.filter((s) => takeVideo(s)).length, secs = bs.reduce((k, s) => k + (Number(s.duration) || 0), 0), thumb = bs.flatMap((s) => s.panels || []).find((x) => x.still);
    return `<button class="sx-ep" data-go="#/ep/${n}"><span class="pic">${thumb ? `<img src="${upl(thumb.still)}" alt="">` : `<span class="ph">${esc(e.code)}</span>`}</span>
      <span class="txt"><b>${esc(e.code)} ${e.title ? '“' + esc(e.title) + '”' : ''}</b><small>${bs.length ? `${plural(bs.length, 'board')} · ${fmt(secs)} of ${fmt(p.episodeLength || 150)}` : e.script ? 'Script ready, no boards yet' : 'No script yet'}</small>
      <span class="bar" title="Storyboard: ${ok} of ${shots} shots approved"><i style="width:${shots ? (100 * ok) / shots : 0}%"></i></span><small>Storyboard ${ok}/${shots} · video ${vids}/${bs.length}</small></span></button>`;
  };
  const people = {}, things = [];
  Object.keys(p.subjects).filter((id) => subj(id).named).forEach((id) => { const u = subj(id); if ((u.kind || 'person') === 'person') (people[groupOf(u)] = people[groupOf(u)] || []).push(id); else things.push(id); });
  const look = (id) => { const u = subj(id), img = SH.firstImage(p, id); return `<div class="sx-look" data-id="${id}"><span class="pic">${img ? `<img src="${upl(img)}" alt="">` : '<span class="ph">No picture</span>'}${SX.busy[id] ? '<span class="spin">Drawing…</span>' : ''}</span><b>${esc(u.name)}</b><small>${esc(SH.KINDS[u.kind || 'person'][0])}</small>
    <span class="acts"><button class="sx-mini" data-sx="photo">Add photo</button><button class="sx-mini" data-sx="sheet" ${S.config.stills && !SX.busy[id] ? '' : 'disabled'} title="Four views on a plain background, made with Nano Banana from its photos or a description, about $0.04">Make sheet</button>${(u.kind || 'person') === 'person' ? '<button class="sx-mini" data-sx="look">+ Look</button>' : ''}<button class="sx-mini" data-sx="details">Details</button></span></div>`; };
  const tabs = { episodes: 'Episodes', cast: 'Cast', settings: 'Settings' };
  sxEl().innerHTML = topBar(`<span class="sx-crumb">${esc(p.name)}</span>`) + `<div class="sx-page">
    <section class="sx-showhead"><div class="poster">${posterUrl ? `<img src="${posterUrl}" alt="">` : `<span class="ph">${esc(p.name)}</span>`}${SX.busy.poster ? '<span class="spin">Making the poster…</span>' : ''}
      <span class="acts"><button class="sx-mini" data-sx="poster" ${S.config.stills && !SX.busy.poster ? '' : 'disabled'}>${posterUrl ? 'New poster' : 'Make poster'} · ~$0.04</button><button class="sx-mini" data-sx="posterup">Upload</button></span></div>
      <div class="meta"><input class="sx-title" data-sf="name" value="${esc(p.name)}"><textarea class="sx-logline" data-sf="logline" rows="2" placeholder="Logline: who, what they want, what is in the way.">${esc(p.logline || '')}</textarea>
      <p class="mini">${esc(p.aspectRatio)} · ${plural(eps.length, 'episode')} · ${fmt(p.episodeLength || 150)} each · ${Object.keys(p.subjects).length} in the cast</p></div></section>
    <nav class="sx-tabs">${Object.entries(tabs).map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-go="#/show/${k}">${l}</button>`).join('')}</nav>
    ${tab === 'episodes' ? `<div class="sx-eps">${eps.map(epCard).join('')}<button class="sx-ep add" data-sx="addep"><span class="pic"><span class="ph">+</span></span><span class="txt"><b>Add episode</b><small>from a script, or blank</small></span></button></div>` : ''}
    ${tab === 'cast' ? `<p class="hint">Characters belong to the show. Give each one or more looks (for example "age 20" and "mid-20s"); a board's character slot holds a look. Natural, unretouched photos give the most natural faces.</p>
      ${Object.entries(people).sort((a, b) => a[0].localeCompare(b[0])).map(([g, ids]) => `<h3 class="sx-h3">${esc(g)}</h3><div class="sx-looks">${ids.map(look).join('')}</div>`).join('')}
      <h3 class="sx-h3">Places and props</h3><div class="sx-looks">${things.map(look).join('') || '<p class="mini">None yet.</p>'}</div>
      <div class="row"><button class="sx-btn primary" data-sx="addchar">+ Add a character</button><button class="sx-btn" data-sx="addthing">+ Add a place or prop</button></div>` : ''}
    ${tab === 'settings' ? `<div class="sx-form narrow"><div class="two"><label>Format<select data-sf="aspectRatio">${['9:16', '3:4', '1:1', '4:3', '16:9', '21:9'].map((x) => `<option ${p.aspectRatio === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label>Episode length<select data-sf="episodeLength">${EP_LENGTHS.map(([v, l]) => `<option value="${v}" ${v === Number(p.episodeLength || 150) ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <label>Look, one line each <span class="mini">added to every clip and every picture</span><textarea data-sf="always" rows="5">${esc(p.always || '')}</textarea></label>
      <label class="chk"><input type="checkbox" data-sf="boardFirst" ${p.boardFirst !== false ? 'checked' : ''}> Video only from an approved storyboard</label>
      <label>Series notes <span class="mini">tone and treatment, read when boards are drafted</span><textarea data-sf="story" rows="6">${esc(p.story || '')}</textarea></label></div>` : ''}</div>`;
}
function addEpisodeDialog() {
  const d = $('#dlg'); d.className = 'wide';
  $('#dlg-in').innerHTML = `<h2>Add an episode</h2><div class="sx-form"><label>Title<input type="text" id="ae-title" placeholder="e.g. Two Pink Lines"></label>
    <label>Script <span class="mini">optional; boards are drafted from it when you open the episode</span><textarea id="ae-script" rows="10" placeholder="Paste this episode's script, or open a file."></textarea></label><button class="linkbtn" data-ae="file">Open a file (.txt, .md, .docx)…</button></div>
    <div class="acts"><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-ae="go">Add episode</button></div>`;
  d.onchange = null; d.oninput = null; d.oncancel = null;
  d.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.ae === 'file') return chooseFiles(SCRIPT_FILES, false, async (fs) => { try { $('#ae-script').value = await readScriptFile(fs[0]); } catch (err) { showError(err); } });
    if (b.dataset.ae === 'go') { b.disabled = true; try { const r = await api('POST', '/api/episodes', { title: $('#ae-title').value.trim(), script: $('#ae-script').value }); await sync(); d.close(); location.hash = '#/ep/' + r.n; } catch (err) { b.disabled = false; showError(err); } } };
  d.showModal();
}
function addSubjectDialog(kind) {
  const d = $('#dlg'); d.className = '';
  $('#dlg-in').innerHTML = `<h2>${kind === 'person' ? 'Add a character' : 'Add a place or prop'}</h2><div class="sx-form"><label>Name<input type="text" id="sd-name" placeholder="${kind === 'person' ? 'e.g. Nene' : "e.g. Marcus's bedroom"}"></label>
    ${kind === 'person' ? '' : `<label>Kind<select id="sd-kind"><option value="place">Place</option><option value="prop">Prop</option></select></label>`}
    <label>What they look like <span class="mini">used if you make a sheet without a photo</span><textarea id="sd-desc" rows="3"></textarea></label></div>
    <div class="acts"><button class="btn" data-x="0">Cancel</button><button class="btn primary" data-sd="go">Add</button></div>`;
  d.onchange = null; d.oninput = null; d.oncancel = null;
  d.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close(); if (b.dataset.sd !== 'go') return;
    const name = $('#sd-name').value.trim(); if (!name) return; b.disabled = true;
    try { await api('POST', '/api/subjects', { name, kind: kind === 'person' ? 'person' : $('#sd-kind').value, note: $('#sd-desc').value.trim() || undefined }); await sync(); d.close(); renderShow(); } catch (err) { b.disabled = false; showError(err); } };
  d.showModal(); $('#sd-name').focus();
}
async function makeSheet(id) {
  SX.busy[id] = true; if (SX.view === 'show') renderShow();
  try { const r = await api('POST', `/api/subjects/${id}/sheet`, {}); S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); await sync(); }
  catch (e) { showError(e); } finally { delete SX.busy[id]; if (SX.view === 'show') renderShow(); }
}

// ---------- Episode studio ----------
function shotHtml(s, p, i) {
  const url = upl(p.still), busy = BD.busy[p.id], line = (p.dialogue || [])[0];
  return `<div class="sl ${p.approved ? 'ok' : p.still ? 'look' : 'none'}" draggable="true" data-drop="shot" data-sid="${s.id}" data-pid="${p.id}">
    <div class="pic" data-sx="edit">${url ? `<img src="${url}" alt="">` : `<span class="txt">${esc(short(p.action || 'Describe this shot', 110))}</span>`}<span class="n">${i + 1}</span><span class="sec">${p.seconds}s</span>${p.approved ? '<span class="tick">✓</span>' : ''}${busy ? '<span class="spin">Drawing…</span>' : ''}</div>
    <div class="cap">${esc(p.size || '')}${line ? ` · <i>${esc(SH.cap(line.who.toLowerCase()))}: “${esc(short(line.line, 46))}”</i>` : ''}</div>
    <div class="acts"><button class="sx-mini" data-sx="draw" ${busy || !S.config.stills ? 'disabled' : ''} title="Draw this shot from the board's set and characters and the shot before it, about $0.04">${p.still ? 'Redraw' : 'Draw'}</button>${p.still ? `<button class="sx-mini ${p.approved ? 'on' : ''}" data-sx="approve">${p.approved ? '✓ Approved' : 'Approve'}</button>` : ''}</div></div>`;
}
function boardHtml(s, k) {
  const ps = s.panels || [], r = R(s), [st, stl] = boardStatus(s), secs = SH.panelSeconds(s), subs = S.project.subjects;
  const setImg = s.setMedia || (s.setSid && SH.firstImage(S.project, s.setSid)), setName = s.setSid && subs[s.setSid] ? subs[s.setSid].name : s.setMedia ? 'A picture' : '';
  const slots = ps.slice(0, 6).map((p, i) => shotHtml(s, p, i)).concat(Array.from({ length: Math.max(0, 6 - ps.length) }, (_, i) => `<div class="sl empty" data-drop="empty" data-sid="${s.id}" data-sx="addshot" title="Click to add a shot, or drop a picture or a script line here">${i === 0 ? '+ Add a shot<br><small>or drop a picture or a script line</small>' : '+'}</div>`));
  const chars = [0, 1, 2].map((i) => { const c = (s.chars || [])[i], u = c && subs[c.sid], img = u && SH.firstImage(S.project, c.sid);
    return u ? `<div class="cs" data-drop="char" data-sid="${s.id}" data-ci="${i}"><span class="pic">${img ? `<img src="${upl(img)}" alt="">` : '<span class="ph">No picture</span>'}</span><span class="who"><b>${esc(u.name)}</b><input type="text" data-bf="outfit" data-ci="${i}" value="${esc(c.outfit || '')}" placeholder="What they wear here"></span><button class="x" data-sx="rmchar" data-ci="${i}" title="Empty this slot">×</button></div>`
      : `<div class="cs empty" data-drop="char" data-sid="${s.id}" data-ci="${i}">Character ${i + 1}<small>drop from the cast</small></div>`; }).join('');
  const takes = s.takes.slice().reverse().slice(0, 6).map((t) => { const n = s.takes.indexOf(t) + 1, busy = ACTIVE.includes(t.status);
    return `<span class="tk ${s.chosen === t.id ? 'on' : ''}" data-take="${t.id}"><button class="sx-mini" data-sx="choose" ${t.video ? '' : 'disabled'} title="${t.video ? 'Use this take in the episode' : esc(t.error || t.status)}">Take ${n}${s.chosen === t.id ? ' ✓' : ''}${busy ? ' · …' : t.status === 'failed' ? ' · failed' : ''}</button>${reviewBadge(t).replace('data-act="reviewshow"', 'data-sx="reviewshow"').replace('data-act="review"', 'data-sx="review"')}</span>`; }).join('');
  return `<section class="bx" data-board="${s.id}"><div class="bx-h"><span class="bx-n">Board ${k + 1}</span><input class="bx-name" data-bf="name" value="${esc(s.name || '')}" placeholder="Name this board"><span class="sx-st ${st}">${stl}</span><span class="mini">${secs} s · ${ps.length}/6 shots</span><span class="grow"></span>
      <button class="sx-mini" data-sx="up" title="Move up">↑</button><button class="sx-mini" data-sx="down" title="Move down">↓</button><button class="sx-mini" data-sx="play" title="Play this board below">▶</button><button class="sx-mini" data-sx="delboard">${SX.sure === s.id ? 'Click again to delete' : 'Delete'}</button></div>
    <div class="bx-slots">${slots.join('')}</div>
    <div class="bx-refs">${chars}<div class="cs set ${setImg || setName ? '' : 'empty'}" data-drop="set" data-sid="${s.id}">${setImg || setName ? `<span class="pic">${setImg ? `<img src="${upl(setImg)}" alt="">` : '<span class="ph">No picture</span>'}</span><span class="who"><b>Set</b><small>${esc(setName)}</small></span><button class="x" data-sx="rmset" title="Empty this slot">×</button>` : 'Set<small>drop a place or a picture</small>'}</div>
      <div class="bp"><input type="text" data-bf="bset" value="${esc(s.bset || '')}" placeholder="Set: the room, its fixed furniture and props, where the camera stays"><input type="text" data-bf="blight" value="${esc(s.blight || '')}" placeholder="Time and light"><input type="text" data-bf="bsound" value="${esc(s.bsound || '')}" placeholder="Sound: ambient, no music"></div></div>
    ${r.warnings.length || r.errors.length ? `<div class="bx-note">${r.errors.map((x) => `<p class="e">${esc(x)}</p>`).join('')}${r.warnings.map((x) => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
    <div class="bx-foot"><select data-bf="sendMode" title="How the board is sent to the video model"><option value="refs" ${s.sendMode !== 'first' ? 'selected' : ''}>Send all its pictures (set, cast, shots)</option><option value="first" ${s.sendMode === 'first' ? 'selected' : ''}>Start on shot 1's still, no other pictures</option></select>
      <span class="vo ${s.vo ? 'on' : ''}" data-drop="vo" data-sid="${s.id}" title="Drop a voice-over recording here. It plays over this board in the player and the export; it is not sent to the video model.">${s.vo ? `♪ ${esc(short(med(s.vo).name, 24))} <button class="x" data-sx="rmvo">×</button>` : '♪ Drop voice-over audio'}</span>
      <span class="grow"></span>${takes}<button class="sx-btn primary small" data-sx="gen" ${r.errors.length ? `disabled title="${esc(r.errors[0])}"` : ''}>Generate · ${money(costOf(s))}</button></div></section>`;
}
function libHtml() {
  const p = S.project, n = SX.ep, e = epInfo(n), tab = SX.libTab || 'images';
  let body = '';
  if (tab === 'images') {
    const lib = (p.library || []).filter((id) => med(id) && med(id).kind === 'image').slice().reverse();
    const stills = epBoards(n).flatMap((s) => (s.panels || []).flatMap((x) => x.stills || [])).filter((id, i, a) => a.indexOf(id) === i && med(id));
    const cast = Object.keys(p.subjects).flatMap((id) => subjMedia(id).filter((m) => med(m.id).kind === 'image').map((m) => m.id)).filter((id, i, a) => a.indexOf(id) === i);
    const grid = (ids, del) => `<div class="lb-grid">${ids.map((id) => `<span class="lb-img" draggable="true" data-media="${id}" title="${esc(med(id).name || '')}"><img src="${upl(id)}" alt="" loading="lazy">${del ? `<button class="x" data-sx="rmlib" data-mid="${id}" title="Remove from the library">×</button>` : ''}</span>`).join('') || '<p class="mini">None yet.</p>'}</div>`;
    body = `<div class="lb-gen"><textarea id="lb-prompt" rows="3" placeholder="Describe a picture to make…"></textarea><label class="mini"><input type="checkbox" id="lb-board" ${SX.focus ? 'checked' : ''}> Use the board I'm on (its set and characters)</label>
      <div class="row"><button class="sx-btn primary small" data-sx="libgen" ${S.config.stills && !SX.busy.lib ? '' : 'disabled'}>${SX.busy.lib ? 'Making…' : 'Make · ~$0.04'}</button><button class="sx-mini" data-sx="libup">Upload</button></div></div>
      <h4>Library</h4>${grid(lib, true)}<h4>Stills in this episode</h4>${grid(stills)}<h4>Cast and sets</h4>${grid(cast)}`;
  } else if (tab === 'script') {
    const lines = scriptLines(e.script);
    body = `<div class="row"><button class="sx-mini" data-sx="editscript">${e.script ? 'Edit script' : 'Add the script'}</button>${e.script && !epBoards(n).length ? `<button class="sx-btn primary small" data-sx="draft" ${SX.drafting ? 'disabled' : ''}>${SX.drafting ? 'Drafting boards…' : 'Draft boards from script'}</button>` : ''}</div>
      <p class="mini">Drag a line onto a shot: dialogue goes into its lines, anything else into what the camera sees.</p>
      <div class="lb-script">${lines.map((l) => l.text ? `<div class="ln ${l.who ? 'say' : l.head ? 'head' : ''}" draggable="true" data-line="${esc(JSON.stringify(l))}">${l.who ? `<b>${esc(l.who)}${l.how ? ' (' + esc(l.how) + ')' : ''}</b> ` : ''}${esc(l.text)}</div>` : '').join('') || '<p class="mini">No script yet.</p>'}</div>`;
  } else {
    const vo = scriptLines(e.script).filter((l) => l.who && /V\.?O\.?/i.test(l.how || ''));
    const audio = (p.library || []).filter((id) => med(id) && med(id).kind === 'audio');
    body = `<p class="mini">Voice-over lines are spoken in the clip when you drop them onto a shot. Recorded audio dropped on a board plays over it in the player and the export.</p>
      <h4>Voice-over lines</h4><div class="lb-script">${vo.map((l) => `<div class="ln say" draggable="true" data-line="${esc(JSON.stringify(l))}"><b>${esc(l.who)} (${esc(l.how)})</b> ${esc(l.text)}</div>`).join('') || '<p class="mini">No V.O. lines in the script.</p>'}</div>
      <h4>Recordings</h4>${audio.map((id) => `<div class="lb-audio" draggable="true" data-audio="${id}">♪ ${esc(med(id).name)}${med(id).duration ? ' · ' + med(id).duration + ' s' : ''}<button class="x" data-sx="rmlib" data-mid="${id}">×</button></div>`).join('') || '<p class="mini">None yet.</p>'}
      <button class="sx-mini" data-sx="audioup">Upload a recording (WAV or MP3)</button>`;
  }
  return `<nav class="lb-tabs">${[['images', 'Images'], ['script', 'Script'], ['vo', 'Voice-over']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-libtab="${k}">${l}</button>`).join('')}</nav><div class="lb-body">${body}</div><button class="sx-link lb-canvas" data-sx="canvas">Open the canvas ↗</button>`;
}
function scriptLines(text) { // the script as lines; a speaker cue joins the line under it
  const out = [], L = String(text || '').replace(/\r\n?/g, '\n').split('\n'); let who = null, how = '';
  for (const raw of L) { const t = raw.trim(); if (!t) { who = null; continue; }
    const cue = /^([A-Z][A-Z0-9 .'’-]{1,30}?)(?:\s*\(([^)]*)\))?$/.exec(t);
    if (cue && !/^(INT|EXT|EPISODE|SCENE|COLD OPEN|CUT|SMASH|FADE|TITLE|INSERT)/.test(cue[1])) { who = cue[1].trim(); how = (cue[2] || '').trim(); continue; }
    if (who && /^\(.*\)$/.test(t)) { how = t.slice(1, -1); continue; }
    if (who) { out.push({ who, how, text: t }); who = null; how = ''; continue; }
    out.push({ text: t, head: /^(INT\.|EXT\.|EPISODE|SCENE|COLD OPEN)/i.test(t) });
  }
  return out;
}
function castHtml() {
  const p = S.project, people = {}, things = [];
  Object.keys(p.subjects).filter((id) => subj(id).named).forEach((id) => { const u = subj(id); if ((u.kind || 'person') === 'person') (people[groupOf(u)] = people[groupOf(u)] || []).push(id); else things.push(id); });
  const item = (id) => { const u = subj(id), img = SH.firstImage(p, id); return `<div class="ct" draggable="true" data-subj="${id}" title="Drag onto a character or set slot">${img ? `<img src="${upl(img)}" alt="">` : '<span class="ph"></span>'}<span>${esc(u.name)}</span></div>`; };
  return `<h4>Cast</h4>${Object.entries(people).sort((a, b) => a[0].localeCompare(b[0])).map(([g, ids]) => ids.length > 1 ? `<div class="ct-g"><small>${esc(g)}</small>${ids.map(item).join('')}</div>` : item(ids[0])).join('') || '<p class="mini">No characters yet.</p>'}
    <h4>Sets and props</h4>${things.map(item).join('') || '<p class="mini">None yet.</p>'}<button class="sx-mini" data-go="#/show/cast">Manage the cast</button>`;
}
function renderStudio(full) {
  if (SX.view !== 'ep') return; const n = SX.ep, e = epInfo(n), bs = epBoards(n), p = S.project; store.set('sxLastEp', String(n));
  const secs = bs.reduce((k, s) => k + (Number(s.duration) || 0), 0), ready = bs.filter((s) => boardStatus(s)[0] === 'ready'), old = bs.filter((s) => !s.board);
  const keep = { c: $('#sx-center') && $('#sx-center').scrollTop, l: $('#sx-lib .lb-body') && $('#sx-lib .lb-body').scrollTop };
  sxEl().innerHTML = topBar(`<button class="sx-crumb" data-go="#/show">${esc(p.name)}</button><span class="sx-crumb">${esc(e.code)} ${e.title ? '“' + esc(e.title) + '”' : ''}</span>`) + `<div class="sx-studio">
    <div class="sx-sub"><span class="mini">${fmt(secs)} of ${fmt(p.episodeLength || 150)} · ${bs.filter((s) => boardStatus(s)[0] !== 'draft').length}/${bs.length} boards ready</span>
      <span class="bx-strip">${bs.map((s, i) => `<button class="${boardStatus(s)[0]}" data-jump="${s.id}" title="${esc(s.name || '')}">${i + 1}</button>`).join('')}</span><span class="grow"></span>
      <button class="sx-mini" data-sx="addboard">+ Board</button><button class="sx-mini" data-sx="animatic" ${bs.some((s) => (s.panels || []).length) ? '' : 'disabled'}>Animatic</button><button class="sx-mini" data-sx="export">Export</button>
      <button class="sx-btn primary small" data-sx="genall" ${ready.length ? '' : 'disabled title="No board is ready yet: every shot needs an approved still"'}>Generate ready boards (${ready.length}) · ${money(ready.reduce((k, s) => k + costOf(s), 0))}</button></div>
    <aside class="sx-lib" id="sx-lib">${libHtml()}</aside>
    <main class="sx-center" id="sx-center">
      ${old.length ? `<div class="bx-old">${plural(old.length, 'scene')} here ${old.length === 1 ? 'was' : 'were'} made before boards. <button class="sx-btn small" data-sx="boardify">Turn ${old.length === 1 ? 'it' : 'them'} into boards</button><span class="mini">Fills the set, characters and outfits from each scene's sequence. No AI, nothing generated.</span></div>` : ''}
      ${((SX.lost || {})[n] || []).length ? `<div class="bx-lost"><b>Not in any board yet.</b> These lines from the script were not found in the drafted shots. Drag them in from the Script tab, or add them to a shot. <button class="linkbtn" data-sx="lostok">Dismiss</button><ul>${SX.lost[n].map((x) => `<li>“${esc(x)}”</li>`).join('')}</ul></div>` : ''}
      ${!bs.length ? `<div class="bx-empty"><h3>No boards yet</h3>${e.script ? `<p>This episode has a script. Draft its boards: each becomes one clip of up to 30 seconds, with its shots, set, characters and outfits filled in. Nothing is generated.</p><button class="sx-btn primary" data-sx="draft" ${SX.drafting ? 'disabled' : ''}>${SX.drafting ? 'Drafting boards… about a minute' : 'Draft boards from script'}</button>` : '<p>Add the script from the Script tab on the left, or start a board by hand.</p>'}<button class="sx-btn" data-sx="addboard">+ Start a board by hand</button></div>` : ''}
      ${bs.map(boardHtml).join('')}</main>
    <aside class="sx-cast">${castHtml()}</aside>
    <footer class="sx-player" id="sx-player">${playerHtml()}</footer></div>`;
  if (keep.c) $('#sx-center').scrollTop = keep.c; if (keep.l && $('#sx-lib .lb-body')) $('#sx-lib .lb-body').scrollTop = keep.l;
  SX.sigs = {}; bs.forEach((s) => { SX.sigs[s.id] = boardSig(s); }); plLoad();
}
const boardSig = (s) => JSON.stringify([s.takes.map((t) => [t.id, t.status, t.video, t.review && t.review.status, t.review && t.review.score]), s.chosen]);
function refreshBoard(s) { // one board, without touching the rest of the page
  const el = $(`#sx [data-board="${s.id}"]`); if (!el) return renderStudio();
  const a = document.activeElement; if (a && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  el.outerHTML = boardHtml(s, epBoards(SX.ep).indexOf(s)); SX.sigs[s.id] = boardSig(s); const st = $(`#sx .bx-strip [data-jump="${s.id}"]`); if (st) st.className = boardStatus(s)[0]; plLoad();
}
setInterval(() => { if (SX.view !== 'ep' || !S) return; epBoards(SX.ep).forEach((s) => { if (SX.sigs[s.id] !== boardSig(s)) refreshBoard(s); }); }, 3000);
function setBoard(s, fields) { patchScene(s, fields); }
async function draftEpisode() {
  SX.drafting = true; renderStudio();
  try { await flush(); const r = await api('POST', `/api/episodes/${SX.ep}/boards/draft`); SX.lost = Object.assign(SX.lost || {}, { [SX.ep]: r.lost }); await sync(); toast(`Drafted ${plural(r.boards, 'board')}${r.lost.length ? `. ${plural(r.lost.length, 'line')} from the script did not make it in; they are listed at the top` : ''}. Read them, then draw and approve each shot.`, null, null, 10000); }
  catch (e) { showError(e); } finally { SX.drafting = false; renderStudio(); }
}
async function drawShot(s, p) {
  if (BD.busy[p.id]) return; BD.busy[p.id] = true; refreshBoard(s);
  try { await flush(); const r = await api('POST', `/api/scenes/${s.id}/panels/${p.id}/still`); S.project.media[r.id] = r.media; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); const q = panelOf(s.id, p.id); if (q && r.panel) Object.assign(q, { still: r.panel.still, stills: r.panel.stills, approved: r.panel.approved }); }
  catch (e) { showError(e); } finally { delete BD.busy[p.id]; const t = scene(s.id); if (t) refreshBoard(t); }
}
function newShot(extra) { return Object.assign({ id: 'p_' + Math.random().toString(16).slice(2, 12), seconds: 5, size: '', angle: '', move: '', action: '', dialogue: [], sound: '', onscreen: '', still: null, stills: [], approved: false }, extra || {}); }
async function putPicture(s, p, media) { await flush(); const r = await api('POST', `/api/scenes/${s.id}/panels/${p.id}/adopt`, { media }); Object.assign(p, { still: r.panel.still, stills: r.panel.stills, approved: r.panel.approved }); refreshBoard(s); }
function editShot(s, p) {
  const d = $('#dlg'); d.className = 'wide'; const i = s.panels.indexOf(p);
  const draw = () => { $('#dlg-in').innerHTML = `<h2>${esc(s.name || 'Board')} · shot ${i + 1}</h2><div class="sx-shotedit"><div class="pic">${upl(p.still) ? `<img src="${upl(p.still)}" alt="">` : '<span class="ph">No picture yet</span>'}</div><div class="sx-form">
      <div class="four"><label>Seconds<input type="number" min="0.5" max="15" step="0.5" data-pe="seconds" value="${p.seconds}"></label><label>Shot size<select data-pe="size">${opt(SH.LOOK.size[1], p.size, 'Not set')}</select></label><label>Angle<select data-pe="angle">${opt(SH.LOOK.angle[1], p.angle, 'Not set')}</select></label><label>Movement<select data-pe="move">${opt(SH.LOOK.move[1], p.move, 'Not set')}</select></label></div>
      <label>What the camera sees<textarea data-pe="action" rows="4">${esc(p.action)}</textarea></label>
      <label>Dialogue <span class="mini">word for word; one line per row as WHO (delivery): line</span><textarea data-pe="dialogue" rows="4">${esc((p.dialogue || []).map((x) => `${x.who}${x.how ? ' (' + x.how + ')' : ''}: ${x.line}`).join('\n'))}</textarea></label>
      <div class="two"><label>Sound effect<input type="text" data-pe="sound" value="${esc(p.sound)}"></label><label>On-screen text<input type="text" data-pe="onscreen" value="${esc(p.onscreen)}"></label></div></div></div>
      <div class="acts"><button class="btn" data-pe="del">${SX.sure === p.id ? 'Click again to delete this shot' : 'Delete shot'}</button><button class="btn" data-pe="canvas">Open on canvas</button><span class="grow"></span><button class="btn primary" data-x="0">Done</button></div>`; };
  d.oninput = (e) => { const f = e.target.dataset.pe; if (!f) return; if (f === 'dialogue') p.dialogue = e.target.value.split('\n').map((l) => /^\s*([^:(]{1,40}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/.exec(l)).filter(Boolean).map((m) => ({ who: m[1].trim().toUpperCase(), how: (m[2] || '').trim(), line: m[3].trim() })); else p[f] = f === 'seconds' ? Math.max(0.5, Math.round((Number(e.target.value) || 0.5) * 2) / 2) : e.target.value; setBoard(s, { panels: s.panels, duration: SH.panelSeconds(s) }); };
  d.onchange = d.oninput; d.oncancel = () => refreshBoard(s);
  d.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) { d.close(); return refreshBoard(s); }
    if (b.dataset.pe === 'del') { if (SX.sure !== p.id) { SX.sure = p.id; return draw(); } SX.sure = null; s.panels.splice(s.panels.indexOf(p), 1); setBoard(s, { panels: s.panels, duration: SH.panelSeconds(s) }); d.close(); refreshBoard(s); }
    if (b.dataset.pe === 'canvas') { d.close(); await flush(); BD.mode = 'canvas'; store.set('bdMode', 'canvas'); openBoard({ sid: s.id }); await cvOpenPanel(s.id, p.id); } };
  draw(); d.showModal();
}

// ---------- the episode player: video where it exists, the animatic where it does not ----------
const PL = { segs: [], total: 0, t: 0, playing: false, raf: 0, t0: 0, from: 0, cur: -1, big: false };
function playerHtml() {
  return `<div class="pl-screen ${PL.big ? 'big' : ''}" id="pl-screen" title="Click to make it bigger"><video id="pl-video" playsinline></video><img id="pl-img" alt=""><div class="pl-cap" id="pl-cap"></div><audio id="pl-vo"></audio></div>
    <div class="pl-side"><div class="row"><button class="sx-btn primary small" id="pl-play">▶ Play episode</button><span class="mini" id="pl-time"></span><span class="mini" id="pl-now"></span></div>
    <div class="pl-track" id="pl-track"></div><p class="mini">Green: video. Amber: storyboard stills. Grey: nothing yet. Click to jump; the board scrolls into view.</p></div>`;
}
function plLoad() {
  let t = 0; PL.segs = epBoards(SX.ep).map((s) => { const v = takeVideo(s), d = v ? Number(v.duration) || Number(s.duration) || 5 : Number(s.duration) || SH.panelSeconds(s) || 0; const seg = { s, start: t, dur: d, video: v && v.video, vo: s.vo && med(s.vo) && med(s.vo).file }; t += d; return seg; }).filter((x) => x.dur > 0);
  PL.total = t; const tr = $('#pl-track'); if (!tr) return;
  tr.innerHTML = PL.segs.map((g, i) => `<span style="flex:${g.dur} 1 0" class="${g.video ? 'v' : (g.s.panels || []).some((p) => p.still) ? 'a' : ''}" data-k="${i}" title="Board ${i + 1}: ${esc(g.s.name || '')} · ${Math.round(g.dur)} s"><b>${i + 1}</b></span>`).join('') + '<i id="pl-head"></i>';
  plShow(PL.from || 0, true);
}
function plSeg(t) { let k = 0; for (let i = 0; i < PL.segs.length; i++) if (t >= PL.segs[i].start - 1e-6) k = i; return k; }
function plShow(t, force) {
  const k = plSeg(t), g = PL.segs[k], v = $('#pl-video'), img = $('#pl-img'), cap = $('#pl-cap'); if (!g || !v) { if ($('#pl-time')) $('#pl-time').textContent = 'Nothing to play yet'; return; }
  const off = t - g.start, vo = $('#pl-vo');
  if (k !== PL.cur || force) { PL.cur = k; if (g.video) { v.hidden = false; img.hidden = true; if (!v.src.endsWith(g.video)) v.src = '/files/videos/' + g.video; v.currentTime = Math.min(off, Math.max(0, g.dur - 0.05)); if (PL.playing) v.play().catch(() => {}); } else { v.pause(); v.hidden = true; img.hidden = false; }
    if (vo) { if (g.vo) { if (!vo.src.endsWith(g.vo)) vo.src = '/files/uploads/' + g.vo; vo.currentTime = off; if (PL.playing) vo.play().catch(() => {}); } else { vo.pause(); vo.removeAttribute('src'); } }
    $('#pl-now').textContent = `Board ${k + 1}: ${g.s.name || ''}`; }
  if (!g.video) { let at = 0, shot = null; for (const p of g.s.panels || []) { if (off >= at - 1e-6) shot = p; at += Number(p.seconds) || 0; } const u = shot && upl(shot.still); if (u && !img.src.endsWith(u)) img.src = u; if (!u) img.removeAttribute('src'); cap.innerHTML = shot ? ((shot.dialogue || []).map((d) => `<p><b>${esc(SH.cap(d.who.toLowerCase()))}:</b> ${esc(d.line)}</p>`).join('') || (u ? '' : `<p>${esc(short(shot.action, 140))}</p>`)) : ''; }
  else cap.innerHTML = '';
  const h = $('#pl-head'); if (h) h.style.left = (100 * t / (PL.total || 1)) + '%'; $('#pl-time').textContent = `${fmt(t)} / ${fmt(PL.total)}`;
}
function plTick() {
  cancelAnimationFrame(PL.raf); if (!PL.playing) return; const g = PL.segs[PL.cur], v = $('#pl-video'); if (!v) return plStop();
  let t = g && g.video && !v.paused ? g.start + v.currentTime : PL.from + (performance.now() - PL.t0) / 1000;
  if (g && !g.video) t = PL.from + (performance.now() - PL.t0) / 1000;
  if (g && t >= g.start + g.dur - 0.02) { const nx = PL.segs[PL.cur + 1]; if (!nx) { plStop(); PL.from = 0; return plShow(0, true); } PL.from = nx.start; PL.t0 = performance.now(); plShow(nx.start, true); }
  else plShow(t);
  PL.raf = requestAnimationFrame(plTick);
}
function plPlay() { if (!PL.segs.length) return; if (PL.from >= PL.total - 0.05) PL.from = 0; PL.playing = true; PL.t0 = performance.now(); plShow(PL.from, true); const b = $('#pl-play'); if (b) b.textContent = '❚❚ Pause'; plTick(); }
function plStop() { const v = $('#pl-video'), g = PL.segs[PL.cur]; if (PL.playing && g) PL.from = g.video && v && !v.hidden ? g.start + v.currentTime : PL.from + (performance.now() - PL.t0) / 1000; PL.playing = false; cancelAnimationFrame(PL.raf); if (v) v.pause(); const vo = $('#pl-vo'); if (vo) vo.pause(); const b = $('#pl-play'); if (b) b.textContent = '▶ Play episode'; }
function plSeek(t, scroll) { const was = PL.playing; plStop(); PL.from = Math.max(0, Math.min(PL.total, t)); PL.cur = -1; plShow(PL.from, true); if (was) plPlay(); if (scroll) { const g = PL.segs[plSeg(PL.from)], el = g && $(`#sx [data-board="${g.s.id}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }

// ---------- clicks ----------
sxEl().addEventListener('click', async (e) => {
  const go = e.target.closest('[data-go]'); if (go) { plStop(); location.hash = go.dataset.go; return; }
  const open = e.target.closest('[data-open]'); if (open) { try { open.disabled = true; await flush(); await api('POST', '/api/projects/open', { file: open.dataset.open }); sel = null; checked.clear(); await sync(); SX.showTab = 'episodes'; location.hash = '#/show/episodes'; } catch (err) { open.disabled = false; showError(err); } return; }
  const lt = e.target.closest('[data-libtab]'); if (lt) { SX.libTab = lt.dataset.libtab; $('#sx-lib').innerHTML = libHtml(); return; }
  const jump = e.target.closest('[data-jump]'); if (jump) { const el = $(`#sx [data-board="${jump.dataset.jump}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (e.target.closest('#pl-play')) return PL.playing ? plStop() : plPlay();
  const tr = e.target.closest('#pl-track'); if (tr) { const r = tr.getBoundingClientRect(); return plSeek(PL.total * (e.clientX - r.left) / r.width, true); }
  if (e.target.closest('#pl-screen')) { PL.big = !PL.big; $('#pl-screen').classList.toggle('big', PL.big); return; }
  const b = e.target.closest('[data-sx]'); if (!b) return; const a = b.dataset.sx, bel = b.closest('[data-board]'), s = bel && scene(bel.dataset.board), pel = b.closest('[data-pid]'), p = s && pel && panelOf(s.id, pel.dataset.pid);
  const sure = SX.sure; if (a !== 'delboard') SX.sure = null;
  try {
    if (a === 'addshow') addShowDialog(b.dataset.from);
    else if (a === 'poster') makePoster();
    else if (a === 'posterup') chooseFiles(IMG, false, async (fs) => { try { await flush(); const r = await uploadFile(fs[0], { library: 1 }); S.project.media[r.id] = r.media; await api('PATCH', '/api/project', { poster: r.id }); S.project.poster = r.id; renderShow(); } catch (err) { showError(err); } });
    else if (a === 'addep') addEpisodeDialog();
    else if (a === 'addchar') addSubjectDialog('person');
    else if (a === 'addthing') addSubjectDialog('place');
    else if (a === 'photo' || a === 'sheet' || a === 'look' || a === 'details') { const id = b.closest('[data-id]').dataset.id, u = subj(id);
      if (a === 'photo') chooseFiles(IMG, true, async (fs) => { await addFilesTo(id, fs); renderShow(); });
      else if (a === 'sheet') makeSheet(id);
      else if (a === 'look') { await api('POST', '/api/subjects', { name: `${groupOf(u)} · new look`, kind: u.kind, group: groupOf(u) }); if (!u.group) await api('PATCH', '/api/subjects/' + id, { group: groupOf(u) }); await sync(); renderShow(); toast('Added a look. Rename it in Details, then add a photo or make a sheet.'); }
      else openLibrary(null, id); }
    // studio
    else if (a === 'draft') draftEpisode();
    else if (a === 'lostok') { delete SX.lost[SX.ep]; renderStudio(); }
    else if (a === 'addboard') { await flush(); const r = await api('POST', '/api/scenes', { board: true, episode: SX.ep, name: 'New board' }); await sync(); renderStudio(); const el = $(`#sx [data-board="${r.scene.id}"]`); if (el) el.scrollIntoView({ block: 'start' }); }
    else if (a === 'boardify') { b.disabled = true; for (const x of epBoards(SX.ep).filter((y) => !y.board)) await api('POST', `/api/scenes/${x.id}/board`); await sync(); renderStudio(); toast('Turned them into boards. Check each one\'s characters, outfits and set.'); }
    else if (a === 'genall') { const ids = epBoards(SX.ep).filter((x) => boardStatus(x)[0] === 'ready').map((x) => x.id); preflight(ids, true); }
    else if (a === 'animatic') animatic(epBoards(SX.ep));
    else if (a === 'export') exportDialog();
    else if (a === 'canvas') { await flush(); BD.mode = 'canvas'; store.set('bdMode', 'canvas'); openBoard({}); }
    else if (a === 'libgen') { const prompt = $('#lb-prompt').value.trim(); if (!prompt) return; SX.busy.lib = true; $('#sx-lib').innerHTML = libHtml(); $('#lb-prompt').value = prompt;
      const f = SX.focus && scene(SX.focus), use = $('#lb-board') && $('#lb-board').checked && f, images = [];
      if (use) { SH.boardItems(Object.assign({}, f, { panels: [] }), S.project).forEach((it) => images.push({ media: it.id, label: it.note })); }
      try { const r = await api('POST', '/api/library/generate', { prompt: prompt + (use ? '\n\n' + SH.continuityLines(f, S.project).filter((x) => !/^Sound:|musical score|subtitles/i.test(x)).join('\n') : ''), images }); S.project.media[r.id] = r.media; S.project.library = (S.project.library || []).concat(r.id); S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); }
      finally { delete SX.busy.lib; SX.libTab = 'images'; $('#sx-lib').innerHTML = libHtml(); } }
    else if (a === 'libup') chooseFiles(IMG, true, async (fs) => { for (const f of fs) { try { const r = await uploadFile(f, { library: 1 }); S.project.media[r.id] = r.media; S.project.library = (S.project.library || []).concat(r.id); } catch (err) { showError(err); } } $('#sx-lib').innerHTML = libHtml(); });
    else if (a === 'audioup') chooseFiles('audio/mpeg,audio/wav,.mp3,.wav', true, async (fs) => { for (const f of fs) { try { const r = await uploadFile(f, { library: 1 }); S.project.media[r.id] = r.media; S.project.library = (S.project.library || []).concat(r.id); } catch (err) { showError(err); } } $('#sx-lib').innerHTML = libHtml(); });
    else if (a === 'rmlib') { await api('DELETE', '/api/library/' + b.dataset.mid); S.project.library = S.project.library.filter((x) => x !== b.dataset.mid); $('#sx-lib').innerHTML = libHtml(); }
    else if (a === 'editscript') { const ep = epInfo(SX.ep); const v = await new Promise((res) => { ask(`<h2>Script for ${esc(ep.code)}</h2><textarea id="es-text" rows="18" style="font:13px/1.5 ui-monospace,monospace">${esc(ep.script || '')}</textarea>`, 'Save', true).then((ok) => res(ok ? $('#es-text').value : null)); }); if (v != null) { await api('PATCH', '/api/episodes/' + SX.ep, { script: v }); S.project.episodes[SX.ep] = Object.assign(epInfo(SX.ep), { script: v }); renderStudio(); } }
    else if (!s) return;
    else if (a === 'addshot') { if ((s.panels || []).length >= 6) return; s.panels.push(newShot()); setBoard(s, { panels: s.panels, duration: SH.panelSeconds(s) }); refreshBoard(s); editShot(s, s.panels[s.panels.length - 1]); }
    else if (a === 'edit' && p) editShot(s, p);
    else if (a === 'draw' && p) drawShot(s, p);
    else if (a === 'approve' && p) { const r = await api('POST', `/api/scenes/${s.id}/panels/${p.id}/pick`, { approved: !p.approved, forStill: p.still }); p.approved = r.panel.approved; refreshBoard(s); }
    else if (a === 'rmchar') { const c = (s.chars || []).slice(); c.splice(+b.dataset.ci, 1); setBoard(s, { chars: c }); refreshBoard(s); }
    else if (a === 'rmset') { setBoard(s, { setSid: null, setMedia: null }); refreshBoard(s); }
    else if (a === 'rmvo') { setBoard(s, { vo: null }); refreshBoard(s); }
    else if (a === 'up' || a === 'down') { await flush(); await api('POST', `/api/scenes/${s.id}/move`, { dir: a === 'up' ? -1 : 1 }); await sync(); renderStudio(); }
    else if (a === 'delboard') { if (sure !== s.id) { SX.sure = s.id; return refreshBoard(s); } SX.sure = null; await flush(); await api('DELETE', '/api/scenes/' + s.id); await sync(); renderStudio(); toast('Board deleted.', 'Undo', async () => { await api('POST', '/api/undo-delete'); await sync(); renderStudio(); }, 10000); }
    else if (a === 'play') { const g = PL.segs.find((x) => x.s.id === s.id); if (g) { plSeek(g.start); plPlay(); } }
    else if (a === 'gen') preflight([s.id], true);
    else if (a === 'choose') { const t = s.takes.find((x) => x.id === b.closest('[data-take]').dataset.take); setBoard(s, { chosen: t.id }); refreshBoard(s); captureFrame(s, t); }
    else if (a === 'review') { const t = s.takes.find((x) => x.id === b.closest('[data-take]').dataset.take); const r = await api('POST', `/api/takes/${t.id}/review`); t.review = r.review; refreshBoard(s); }
    else if (a === 'reviewshow') { const t = s.takes.find((x) => x.id === b.closest('[data-take]').dataset.take); showReview(s, t); }
  } catch (err) { showError(err); }
});
sxEl().addEventListener('focusin', (e) => { const bel = e.target.closest('[data-board]'); if (bel) SX.focus = bel.dataset.board; });
sxEl().addEventListener('input', (e) => {
  const t = e.target, sf = t.dataset.sf; if (sf && (sf === 'name' || sf === 'logline' || sf === 'story' || sf === 'always')) { S.project[sf] = t.value; clearTimeout(SX.sfT); SX.sfT = setTimeout(() => api('PATCH', '/api/project', { [sf]: t.value }).catch(showError), 500); return; }
  const bf = t.dataset.bf, bel = t.closest('[data-board]'), s = bel && scene(bel.dataset.board); if (!bf || !s) return;
  if (bf === 'outfit') { const c = (s.chars || []).map((x) => Object.assign({}, x)); c[+t.dataset.ci].outfit = t.value; setBoard(s, { chars: c }); }
  else if (bf !== 'sendMode') setBoard(s, { [bf]: t.value });
});
sxEl().addEventListener('change', (e) => {
  const t = e.target, sf = t.dataset.sf;
  if (sf === 'aspectRatio' || sf === 'episodeLength' || sf === 'boardFirst') { const v = sf === 'boardFirst' ? t.checked : sf === 'episodeLength' ? Number(t.value) : t.value; S.project[sf] = v; api('PATCH', '/api/project', { [sf]: v }).catch(showError); return; }
  const bel = t.closest('[data-board]'), s = bel && scene(bel.dataset.board); if (!s) return;
  if (t.dataset.bf === 'sendMode') { setBoard(s, { sendMode: t.value }); refreshBoard(s); }
  else if (t.dataset.bf) refreshBoard(s);
});

// ---------- drag and drop ----------
sxEl().addEventListener('dragstart', (e) => {
  const t = e.target.closest ? e.target.closest('[data-media],[data-subj],[data-line],[data-audio],.sl[data-pid]') : null; if (!t) return;
  SX.drag = t.dataset.media ? { t: 'img', media: t.dataset.media } : t.dataset.subj ? { t: 'subj', sid: t.dataset.subj } : t.dataset.line ? { t: 'line', line: JSON.parse(t.dataset.line) } : t.dataset.audio ? { t: 'audio', media: t.dataset.audio } : { t: 'shot', sid: t.dataset.sid, pid: t.dataset.pid };
  if (SX.drag.t === 'shot' && t.dataset.pid) { const p = panelOf(t.dataset.sid, t.dataset.pid); if (p && p.still) SX.drag.media = p.still; }
  e.dataTransfer.effectAllowed = 'copyMove'; e.dataTransfer.setData('text/plain', 'scene-grid');
});
sxEl().addEventListener('dragend', () => { SX.drag = null; $$('#sx .drop-ok').forEach((x) => x.classList.remove('drop-ok')); });
function accepts(zone, d) {
  const k = zone.dataset.drop; if (!d) return false;
  if (k === 'shot' || k === 'empty') return d.t === 'img' || d.t === 'line' || (d.t === 'shot' && (k === 'shot' ? d.pid !== zone.dataset.pid : !!d.media));
  if (k === 'char') return d.t === 'subj' && (subj(d.sid).kind || 'person') === 'person';
  if (k === 'set') return (d.t === 'subj' && subj(d.sid).kind !== 'person') || d.t === 'img' || (d.t === 'shot' && !!d.media);
  if (k === 'vo') return d.t === 'audio';
  return false;
}
sxEl().addEventListener('dragover', (e) => { const z = e.target.closest('[data-drop]'); $$('#sx .drop-ok').forEach((x) => { if (x !== z) x.classList.remove('drop-ok'); }); if (z && accepts(z, SX.drag)) { e.preventDefault(); z.classList.add('drop-ok'); } });
sxEl().addEventListener('drop', async (e) => {
  const z = e.target.closest('[data-drop]'), d = SX.drag; SX.drag = null; $$('#sx .drop-ok').forEach((x) => x.classList.remove('drop-ok')); if (!z || !accepts(z, d)) return; e.preventDefault();
  const s = scene(z.dataset.sid); if (!s) return; const k = z.dataset.drop;
  try {
    if (k === 'char') { const c = (s.chars || []).map((x) => Object.assign({}, x)), i = +z.dataset.ci, prev = c[i]; const same = prev && subj(prev.sid) && groupOf(subj(prev.sid)) === groupOf(subj(d.sid)); c[i] = { sid: d.sid, outfit: same ? prev.outfit : '' }; while (c.length > 3) c.pop(); setBoard(s, { chars: c.filter(Boolean) }); refreshBoard(s); }
    else if (k === 'set') { if (d.t === 'subj') setBoard(s, { setSid: d.sid, setMedia: null }); else setBoard(s, { setMedia: d.media }); refreshBoard(s); }
    else if (k === 'vo') { setBoard(s, { vo: d.media }); refreshBoard(s); }
    else if (d.t === 'shot' && k === 'shot' && d.sid === s.id) { const from = s.panels.findIndex((x) => x.id === d.pid), to = s.panels.findIndex((x) => x.id === z.dataset.pid); const [m] = s.panels.splice(from, 1); s.panels.splice(to, 0, m); setBoard(s, { panels: s.panels }); refreshBoard(s); }
    else {
      let p = k === 'shot' ? panelOf(s.id, z.dataset.pid) : null;
      if (!p) { if ((s.panels || []).length >= 6) return toast('This board already has 6 shots.'); p = newShot(); s.panels.push(p); setBoard(s, { panels: s.panels, duration: SH.panelSeconds(s) }); refreshBoard(s); }
      if (d.t === 'line') { const L = d.line; if (L.who) p.dialogue = (p.dialogue || []).concat({ who: L.who.toUpperCase(), how: L.how || '', line: L.text }); else p.action = [p.action, L.text].filter(Boolean).join(' '); setBoard(s, { panels: s.panels }); refreshBoard(s); }
      else if (d.media) await putPicture(s, p, d.media);
    }
  } catch (err) { showError(err); }
});
function exportDialog() {
  const n = SX.ep, chosen = epBoards(n).filter((s) => s.chosen && takeVideo(s)).length;
  ask(`<h2>Export ${esc(epInfo(n).code)}</h2><p>${chosen} of ${plural(epBoards(n).length, 'board')} have a chosen take with video. Boards without one are left out of the video export.</p>
    <div class="sx-exp">${chosen ? `<a class="btn" href="/api/episodes/${n}/download" download>Clips as a ZIP, in order, with the voice-over notes</a>${S.config.ffmpeg ? `<a class="btn" href="/api/episodes/${n}/download?video=1" download>One joined video</a>` : ''}` : '<p class="mini">Choose a take on each board first.</p>'}
    <button class="btn" onclick="document.querySelector('#dlg').close(); printBoard(${n})">The storyboard as a PDF (print to PDF)</button></div>`, null, true);
}
function printBoard(n) { BD.mode = 'grid'; store.set('bdMode', 'grid'); BD.ep = n; openBoard({}); BD.ep = n; renderBoard(); setTimeout(() => window.print(), 600); }
