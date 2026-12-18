'use strict';
/* The show-first screens: Home (your shows), the Show page (episodes, cast, settings) and the Episode studio
   (library on the left, boards in the centre, cast on the right, the episode player along the bottom).
   A show is a project; a board is a scene marked as a board and becomes one clip of up to 30 seconds with
   6 shot slots, 3 character slots and a set slot. The older screens stay under "Classic view". */
const SX = { view: null, ep: null, tab: 'images', focus: null, balance: undefined, router: undefined, busy: {}, drafting: false, sigs: {}, drag: null, cur: JSON.parse(store.get('sxBoard') || '{}') };
const sxEl = () => $('#sx');
const EP_LENGTHS = [[60, '1:00'], [90, '1:30'], [120, '2:00'], [150, '2:30'], [180, '3:00'], [300, '5:00'], [600, '10:00']];
const STYLE_PRESET = 'Photorealistic, with natural skin texture and visible pores. No beauty filter and no airbrushed skin.\nNo musical score. Only sounds that come from inside the scene, and the dialogue.\nNo subtitles or captions.';
const upl = (id) => { const m = id && med(id); return m && m.file ? '/files/uploads/' + esc(m.file) : null; };
const epList = () => [...new Set(Object.keys(S.project.episodes || {}).map(Number).concat(S.project.scenes.map((s) => s.episode)))].sort((a, b) => a - b);
const epInfo = (n) => (S.project.episodes || {})[n] || { title: '', code: String(100 + n), script: '' };
const epBoards = (n) => S.project.scenes.filter((s) => s.episode === n);
const groupOf = (u) => u.group || u.name;
const takeVideo = (s) => { const t = s.takes.find((x) => x.id === s.chosen && x.video) || s.takes.slice().reverse().find((x) => x.status === 'succeeded' && x.video); return t || null; };
const RATIO_NAME = { '9:16': 'Vertical', '3:4': 'Portrait', '1:1': 'Square', '4:3': 'Classic', '16:9': 'Wide', '21:9': 'Cinema' };
const SIZE_ABBR = { 'Extreme close-up': 'ECU', 'Close-up': 'CU', 'Medium close-up': 'MCU', 'Medium shot': 'MS', 'Wide shot': 'WS', 'Extreme wide shot': 'EWS' };
const IC = { // small line icons
  back: '<path d="M15 6l-6 6 6 6"/><path d="M9 12h11"/>', plus: '<path d="M12 5v14M5 12h14"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', blank: '<rect x="5" y="3" width="14" height="18" rx="2"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>', ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>', film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>', check: '<path d="M5 12l5 5 9-10"/>', img: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 3-3 4 4"/>', upload: '<path d="M12 16V5M7 10l5-5 5 5"/><path d="M5 19h14"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>' };
const ic = (k, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; };
function boardStatus(s) {
  if (s.takes.some((t) => ACTIVE.includes(t.status))) return ['gen', 'Generating'];
  if (takeVideo(s) && s.chosen) return ['done', 'Done'];
  if (takeVideo(s)) return ['done', 'Pick a take'];
  return R(s).errors.length ? ['draft', 'Draft'] : ['ready', 'Ready'];
}
function epStats(n) {
  const p = S.project, bs = epBoards(n), e = epInfo(n), shots = bs.reduce((k, s) => k + (s.panels || []).length, 0), ok = bs.reduce((k, s) => k + (s.panels || []).filter((x) => x.approved && x.still).length, 0);
  const ready = bs.filter((s) => boardStatus(s)[0] === 'ready'), vids = bs.filter((s) => takeVideo(s)).length, secs = bs.reduce((k, s) => k + (Number(s.duration) || 0), 0);
  const est = bs.length ? bs.reduce((k, s) => k + costOf(s), 0) : (p.episodeLength || 150) * ((p.rates && p.rates.realtime) || 0.08);
  const status = bs.length && vids === bs.length ? ['done', 'Done'] : bs.some((s) => (s.panels || []).some((x) => x.still)) ? ['studio', 'In studio'] : bs.length ? ['draft', 'Drafting'] : e.script ? ['script', 'Script ready'] : ['empty', 'No script'];
  return { bs, shots, ok, ready, vids, secs, est, status, readyBoards: bs.filter((s) => boardStatus(s)[0] !== 'draft').length };
}
function sxRoute() {
  const h = location.hash || '#/';
  $('#anim') && !$('#anim').hidden && anClose && anClose();
  if (h === '#/classic') { sxEl().hidden = true; sxEl().innerHTML = ''; SX.mounted = null; CV.ep = null; document.body.classList.remove('sx-on'); SX.view = null; plStop(); return; }
  if (!$('#board').hidden && typeof closeBoard === 'function') closeBoard(); $('#board').innerHTML = '';
  sxEl().hidden = false; document.body.classList.add('sx-on'); if (!h.startsWith('#/ep/')) { SX.mounted = null; CV.ep = null; }
  if (h.startsWith('#/ep/')) { SX.view = 'ep'; SX.ep = Number(h.slice(5)) || 1; renderStudio(true); }
  else if (h.startsWith('#/show')) { SX.view = 'show'; SX.tab = h.split('/')[2] || SX.showTab || 'episodes'; SX.showTab = SX.tab; renderShow(); }
  else { SX.view = 'home'; renderHome(); }
}
window.addEventListener('hashchange', () => { if (S) sxRoute(); });
$('#gohome').onclick = () => { location.hash = '#/'; };
const balHtml = () => `<span class="sx-bal" id="sx-bal" title="What is left on your accounts: Sand.ai pays for video, OpenRouter for pictures, writing and reviews">${SX.balance == null && SX.router == null ? '<span class="mini">Balances</span>' : ''}${SX.balance != null ? `<span>Sand.ai <b>${money(SX.balance)}</b></span>` : ''}${SX.router != null ? `<span>OpenRouter <b>${money(SX.router)}</b></span>` : ''}</span>`;
async function sxBalance() { try { const r = await api('GET', '/api/balance'); SX.balance = r.balance; SX.router = r.router; } catch (e) { SX.balance = null; SX.router = null; } const b = $('#sx-bal'); if (b) b.outerHTML = balHtml(); }
function topBar(left, right) {
  if (!SX.balT || Date.now() - SX.balT > 60000) { SX.balT = Date.now(); setTimeout(sxBalance, 0); }
  return `<header class="sx-top">${left}<span class="grow"></span>${balHtml()}${right || ''}
    <button class="sx-link" data-go="#/classic" title="The older scene list, editor and storyboard">Classic</button>${S.config.login ? '<a class="sx-link" href="/logout">Sign out</a>' : ''}</header>`;
}
const backBtn = (to) => `<button class="sx-icon" data-go="${to}" title="Back">${ic('back')}</button>`;

// ---------- Home ----------
async function renderHome() {
  let list; try { await flush(); list = await api('GET', '/api/projects'); } catch (e) { return showError(e); }
  if (SX.view !== 'home') return;
  const cur = Object.assign({ current: true }, list.current), shows = [cur].concat(list.others).filter((x) => x.current || x.scenes || x.episodeCount);
  const card = (x) => `<button class="sx-show" ${x.current ? 'data-go="#/show"' : `data-open="${esc(x.file)}"`} title="${esc(x.logline || x.name)}">
      <span class="pic">${x.poster ? `<img src="/files/uploads/${esc(x.poster)}" alt="">` : `<span class="ph">${esc(x.name)}</span>`}<span class="ratio">${esc(x.aspectRatio || '9:16')}</span></span>
      <span class="foot"><b>${esc(x.name)}</b><small>${esc(short(x.logline || '', 90))}</small><span class="meta"><span>${plural(x.episodeCount || x.episodes || 0, 'episode')}</span><span class="${x.current ? 'cyan' : ''}" title="${x.current ? 'The show you have open' : ''}">${x.cast || 0} in cast</span></span></span></button>`;
  const lastEp = epList().includes(Number(store.get('sxLastEp'))) ? Number(store.get('sxLastEp')) : epList()[0], le = lastEp && epInfo(lastEp), st = lastEp && epStats(lastEp), lastAt = Number(store.get('sxLastAt')) || 0;
  sxEl().innerHTML = topBar(`<button class="sx-brand" data-go="#/"><span class="logo">${ic('grid')}</span><span class="name">Scene Grid</span><span class="tag">${esc(S.project.aspectRatio || '9:16')} Studio</span></button>`, `<button class="sx-btn primary small" data-sx="addshow" data-from="script">${ic('plus')} Add a show</button>`) + `<div class="sx-page"><div class="sx-wrap">
    <div class="sx-heroes ${le ? '' : 'one'}"><section class="sx-card sx-start"><span class="sx-kicker">Show-first studio</span><h1>Make your ${shows.length && le ? 'next' : 'first'} vertical series</h1>
      <p>Turn a script or an idea into a cast-locked series. Each board becomes one clip of up to 30 seconds and sends up to 6 shot stills, 3 cast looks and 1 set to the video model, once its storyboard is approved.</p>
      <div class="row"><button class="sx-btn primary" data-sx="addshow" data-from="script">${ic('doc')} Start from a script</button><button class="sx-btn" data-sx="addshow" data-from="idea">${ic('bulb')} Start from an idea</button><button class="sx-btn" data-sx="addshow" data-from="blank">${ic('blank')} Start blank</button></div></section>
    ${le ? `<section class="sx-card sx-cont"><div class="hd"><span class="sx-kicker cyan">Continue editing</span><span class="mono">${esc(le.code)} · ${fmt(st.secs)}</span></div>
      <div class="bd"><span class="thumb">${cur.poster ? `<img src="/files/uploads/${esc(cur.poster)}" alt="">` : ''}</span><div><h3>${esc(cur.name)}</h3>${le.title ? `<p class="q">“${esc(le.title)}”</p>` : ''}<p class="row"><span class="sx-pill ${st.bs.length ? 'ready' : ''}">${st.bs.length ? `${st.readyBoards}/${st.bs.length} boards ready` : 'No boards yet'}</span>${st.bs.length ? `<span class="mono dim">Storyboard ${st.ok}/${st.shots}</span>` : ''}</p></div></div>
      <div class="ft"><span class="mini">${lastAt ? 'Last opened ' + ago(lastAt) : 'Not opened yet'}</span><button class="sx-btn primary small" data-go="#/ep/${lastEp}">Resume episode ${esc(le.code)}</button></div></section>` : ''}</div>
    <div class="sx-sechd"><h2>Your shows <span class="mono dim">${plural(shows.length, 'series').replace('seriess', 'series')}</span></h2><span class="mini">Click a poster to manage its episodes, cast looks and settings</span></div>
    <div class="sx-shows">${shows.map(card).join('')}<button class="sx-show add" data-sx="addshow" data-from="script"><span class="plus">${ic('plus')}</span><b>Add a show</b><small>Title, logline, format, look and a Nano Banana poster (about $0.04)</small></button></div></div></div>`;
}
function addShowDialog(from) {
  const d = $('#dlg'); d.className = 'wide sx-dlg';
  const modes = [['script', 'From a script'], ['idea', 'From an idea'], ['blank', 'Blank']];
  const draw = () => { const keep = {}; $$('#dlg-in [id^="as-"]').forEach((x) => { keep[x.id] = x.type === 'checkbox' ? x.checked : x.value; });
    $('#dlg-in').innerHTML = `<div class="sx-dh"><div><h2>New show</h2><p class="mini">Set the format, runtime and look before you make episodes. The show you have open now is kept on Home.</p></div><span class="sx-seg">${modes.map(([k, l]) => `<button class="${from === k ? 'on' : ''}" data-as="mode" data-m="${k}">${l}</button>`).join('')}</span></div>
    <div class="sx-dgrid"><div class="sx-form"><label>Title<input type="text" id="as-name" placeholder="e.g. THE FIRST SIGN"></label>
      <label>Logline<textarea id="as-log" rows="2" placeholder="One or two sentences: who, what they want, what is in the way."></textarea></label>
      <div class="two"><label>Format<select id="as-ratio"><option value="9:16">9:16 Vertical (phones)</option><option value="16:9">16:9 Wide</option><option value="1:1">1:1 Square</option></select></label>
      <label>Episode length<select id="as-len">${EP_LENGTHS.map(([v, l]) => `<option value="${v}" ${v === 150 ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <label>Look <span class="mini">one line each, added to every clip and picture</span><textarea id="as-look" rows="3">${esc(STYLE_PRESET)}</textarea></label>
      ${from === 'blank' ? '' : `<label>${from === 'idea' ? 'Your idea' : 'Script'} <span class="mini">${from === 'idea' ? 'a few questions turn this into the series after the show is made' : 'split into episodes at its "EPISODE 101" headings; nothing is generated'}</span>
        ${from === 'idea' ? '' : `<span class="sx-drop" data-as="file">${ic('upload')} Drop or open the series script (.txt, .md, .docx) <span class="sx-mini">Browse</span></span>`}<textarea id="as-script" rows="${from === 'idea' ? 4 : 7}" placeholder="${from === 'idea' ? 'A sentence or two about the series.' : 'Or paste the script here.'}"></textarea></label>`}</div>
      <aside class="sx-postbox"><div class="hd"><b>Show poster</b><span class="mono">~$0.04</span></div><div class="pv">${ic('img')}<span>Made with Nano Banana from the title, logline and look once the show is created</span></div>
        <label class="chk"><input type="checkbox" id="as-poster" ${S.config.stills ? 'checked' : 'disabled'}> Make a poster</label></aside></div>
    <div id="as-msg"></div><div class="sx-df"><span class="mini">Characters and their looks go on the Cast tab next.</span><span class="grow"></span><button class="sx-btn" data-x="0">Cancel</button><button class="sx-btn primary" data-as="go">Create show</button></div>`;
    Object.entries(keep).forEach(([k, v]) => { const x = $('#' + k); if (x) { if (x.type === 'checkbox') x.checked = v; else x.value = v; } }); label(); };
  const label = () => { const b = $('[data-as="go"]'); if (b) b.textContent = 'Create show' + ($('#as-poster') && $('#as-poster').checked ? ' · $0.04' : ''); };
  const readFile = async (f) => { try { $('#as-script').value = await readScriptFile(f); if (!$('#as-name').value) $('#as-name').value = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' '); } catch (err) { $('#as-msg').innerHTML = `<div class="issues bad">${esc(err.message)}</div>`; } };
  d.onchange = (e) => { if (e.target.id === 'as-poster') label(); }; d.oninput = null; d.oncancel = null;
  d.ondragover = (e) => { if (e.target.closest('.sx-drop')) e.preventDefault(); };
  d.ondrop = (e) => { const z = e.target.closest('.sx-drop'); if (!z || !e.dataTransfer.files.length) return; e.preventDefault(); readFile(e.dataTransfer.files[0]); };
  d.onclick = async (e) => {
    const b = e.target.closest('button,[data-as]'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.as === 'mode') { from = b.dataset.m; return draw(); }
    if (b.dataset.as === 'file') return chooseFiles(SCRIPT_FILES, false, (fs) => readFile(fs[0]));
    if (b.dataset.as !== 'go') return;
    const name = $('#as-name').value.trim(); if (!name) { $('#as-msg').innerHTML = '<div class="issues bad">Give the show a title.</div>'; return; }
    b.disabled = true; b.textContent = 'Creating…';
    try {
      const script = from === 'script' && $('#as-script') ? $('#as-script').value : '', idea = from === 'idea' && $('#as-script') ? $('#as-script').value.trim() : '';
      await flush(); await api('POST', '/api/new-project', { show: true, name, logline: $('#as-log').value.trim() || idea, aspectRatio: $('#as-ratio').value, episodeLength: Number($('#as-len').value), always: $('#as-look').value, script, story: idea });
      store.set('guideDone', '1'); sel = null; checked.clear(); await sync(); d.close(); SX.showTab = 'episodes'; location.hash = '#/show/episodes';
      if ($('#as-poster').checked) makePoster();
      if (from === 'idea') setTimeout(() => seriesSetup(0), 300);
    } catch (err) { b.disabled = false; label(); $('#as-msg').innerHTML = `<div class="issues bad">${esc(err.message)}</div>`; }
  };
  draw(); d.showModal(); $('#as-name').focus();
}
async function makePoster() {
  SX.busy.poster = true; if (SX.view === 'show') renderShow();
  try { const r = await api('POST', '/api/shows/poster'); S.project.media[r.id] = r.media; S.project.poster = r.id; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); }
  catch (e) { showError(e); } finally { delete SX.busy.poster; if (SX.view === 'show') renderShow(); else if (SX.view === 'home') renderHome(); }
}

// ---------- Show page ----------
function castGroups() {
  const p = S.project, people = {}, things = [];
  Object.keys(p.subjects).filter((id) => subj(id).named).forEach((id) => { const u = subj(id); if ((u.kind || 'person') === 'person') (people[groupOf(u)] = people[groupOf(u)] || []).push(id); else things.push(id); });
  return { people: Object.entries(people).sort((a, b) => a[0].localeCompare(b[0])), things };
}
const noteOf = (u) => { const k = SH.KINDS[u.kind || 'person']; return u.note && (!k || u.note !== k[1]) ? u.note : ''; };
const lookName = (u) => { const g = groupOf(u); return u.name !== g && u.name.startsWith(g) ? u.name.slice(g.length).replace(/^[\s·:,-]+/, '') : u.name === g ? '' : u.name; };
function renderShow() {
  const p = S.project, eps = epList(), tab = SX.tab, posterUrl = upl(p.poster), { people, things } = castGroups(), looks = people.reduce((k, [, ids]) => k + ids.length, 0);
  const season = eps.reduce((k, n) => k + epStats(n).est, 0);
  const epCard = (n) => {
    const e = epInfo(n), x = epStats(n), thumbs = x.bs.flatMap((s) => s.panels || []).filter((q) => q.still).slice(0, 4);
    return `<button class="sx-ep" data-go="#/ep/${n}"><span class="hd"><span class="mono cyan">${esc(e.code)}</span><span class="sx-pill ${x.status[0]}">${x.status[1]}</span></span>
      <span class="pv">${thumbs.length ? thumbs.map((q) => `<img src="${upl(q.still)}" alt="">`).join('') : `<span class="ph">${esc(e.code)}</span>`}</span>
      <b>${e.title ? '“' + esc(e.title) + '”' : 'Episode ' + esc(e.code)}</b><small>${x.bs.length ? `${plural(x.bs.length, 'board')} · Storyboard ${x.ok}/${x.shots} · Video ${x.vids}/${x.bs.length}` : e.script ? 'Script ready · no boards yet' : 'No script yet'}</small>
      <span class="bar" title="Storyboard: ${x.ok} of ${x.shots} shots approved"><i style="width:${x.shots ? (100 * x.ok) / x.shots : 0}%"></i></span>
      <span class="ft mono"><span>${x.bs.length ? `${fmt(x.secs)} / ${fmt(p.episodeLength || 150)}` : `${fmt(p.episodeLength || 150)} target`}</span><span>${x.ready.length ? `${money(x.ready.reduce((k, s) => k + costOf(s), 0))} ready` : `${money(x.est)} est.`}</span></span></button>`;
  };
  const look = (id, g) => { const u = subj(id), img = SH.firstImage(p, id), ln = lookName(u), nm = subjMedia(id).length; return `<div class="sx-look" data-id="${id}"><span class="pic">${img ? `<img src="${upl(img)}" alt="">` : `<span class="ph">${ic((u.kind || 'person') === 'person' ? 'person' : 'img')}No picture</span>`}${SX.busy[id] ? '<span class="spin">Drawing…</span>' : ''}<span class="cnt mono">${subjMedia(id).length || ''}</span></span>
    <b>${esc(g || u.name)}${g && ln ? ` <span class="dim">· ${esc(ln)}</span>` : ''}</b><small>${esc(short(noteOf(u), 70)) || `<span class="mono">${nm ? plural(nm, 'file') : 'No photos yet'}</span>`}</small>
    <span class="acts"><button class="sx-mini" data-sx="photo">Add photo</button>${g ? `<button class="sx-mini" data-sx="newlook" data-group="${esc(g)}" title="Another look for ${esc(g)}">+ Look</button>` : ''}<button class="sx-mini" data-sx="sheet" ${S.config.stills && !SX.busy[id] ? '' : 'disabled'} title="Four views on a plain background, made with Nano Banana from its photos or a description, about $0.04">Sheet · $0.04</button><button class="sx-mini" data-sx="details">Details</button></span></div>`; };
  const tabs = [['episodes', `Episodes (${eps.length})`], ['cast', `Cast (${people.length} · ${plural(looks, 'look')})`], ['settings', 'Settings']];
  const lookLine = String(p.always || '').split('\n')[0];
  sxEl().innerHTML = topBar(`${backBtn('#/')}<span class="sx-ttl">${esc(p.name)}</span><span class="tag mono">Show hub</span>`, `<button class="sx-btn primary small" data-sx="addep">${ic('plus')} Add episode</button>`) + `<div class="sx-page"><div class="sx-wrap">
    <section class="sx-card sx-showhead"><div class="poster"><span class="pic">${posterUrl ? `<img src="${posterUrl}" alt="">` : `<span class="ph">${esc(p.name)}</span>`}${SX.busy.poster ? '<span class="spin">Making the poster…</span>' : ''}</span>
      <span class="acts"><button class="sx-mini" data-sx="poster" ${S.config.stills && !SX.busy.poster ? '' : 'disabled'}>${posterUrl ? 'Swap poster' : 'Make poster'} · $0.04</button><button class="sx-mini" data-sx="posterup">Upload</button></span></div>
      <div class="meta"><div class="chips"><span class="sx-pill pri mono">${esc(p.aspectRatio)} ${RATIO_NAME[p.aspectRatio] || ''}</span>${lookLine ? `<span class="sx-pill" title="${esc(p.always)}">${esc(short(lookLine, 60))}</span>` : ''}<span class="sx-pill mono">Target ${fmt(p.episodeLength || 150)} / ep</span></div>
      <input class="sx-title" data-sf="name" value="${esc(p.name)}" aria-label="Show title"><textarea class="sx-logline" data-sf="logline" rows="2" placeholder="Logline: who, what they want, what is in the way.">${esc(p.logline || '')}</textarea>
      <p class="stats mono"><span>Season 1 · ${plural(eps.length, 'episode')}</span><span>${plural(looks, 'cast look')}</span><span class="cyan" title="The video cost of every board, or of each episode's target length where it has no boards yet">Est. season video ${money(season)}</span></p></div></section>
    <nav class="sx-tabs">${tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-go="#/show/${k}">${l}</button>`).join('')}</nav>
    ${tab === 'episodes' ? `<div class="sx-sechd"><h2>Season 1</h2><span class="row"><button class="sx-mini" data-sx="addep">Paste episode script</button><button class="sx-mini" data-sx="addep" data-blank="1">Blank episode</button></span></div>
      <div class="sx-eps">${eps.map(epCard).join('')}<button class="sx-ep add" data-sx="addep"><span class="plus">${ic('plus')}</span><b>Add episode</b><small>from a script, or blank</small></button></div>` : ''}
    ${tab === 'cast' ? `<p class="hint">Characters belong to the show. Give each one or more looks (for example “age 20” and “mid-20s”); a board's character slot holds a look, and its outfit is written on the board. Natural, unretouched photos give the most natural faces.</p>
      <div class="sx-sechd"><h3>Characters <span class="mono dim">${people.length} · ${plural(looks, 'look')}</span></h3><button class="sx-btn primary small" data-sx="newlook">${ic('plus')} Add a character</button></div>
      <div class="sx-looks">${people.map(([g, ids]) => ids.map((id) => look(id, g)).join('')).join('')}</div>
      <div class="sx-sechd"><h3>Sets and props <span class="mono dim">${things.length}</span></h3><button class="sx-btn small" data-sx="addthing">${ic('plus')} Add a place or prop</button></div><div class="sx-looks">${things.map((id) => look(id)).join('') || '<p class="mini">None yet.</p>'}</div>` : ''}
    ${tab === 'settings' ? `<div class="sx-card sx-form narrow"><div class="two"><label>Format<select data-sf="aspectRatio">${['9:16', '3:4', '1:1', '4:3', '16:9', '21:9'].map((x) => `<option value="${x}" ${p.aspectRatio === x ? 'selected' : ''}>${x} ${RATIO_NAME[x]}</option>`).join('')}</select></label>
      <label>Episode length<select data-sf="episodeLength">${EP_LENGTHS.map(([v, l]) => `<option value="${v}" ${v === Number(p.episodeLength || 150) ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <label>Look <span class="mini">one line each, added to every clip and every picture</span><textarea data-sf="always" rows="5">${esc(p.always || '')}</textarea></label>
      <label class="chk"><input type="checkbox" data-sf="boardFirst" ${p.boardFirst !== false ? 'checked' : ''}> Video only from an approved storyboard</label>
      <label class="chk"><input type="checkbox" data-sf="checklistFirst" ${p.checklistFirst !== false ? 'checked' : ''}> Video only once the checklist's needed items are done (camera, pictures of the set and cast, outfits, light, voices)</label>
      <div class="row"><button class="sx-btn small" data-sx="camera">${SH.hasCamera(p) ? 'Camera ✓ · change' : 'Set the camera'}</button><span class="mini">${SH.hasCamera(p) ? esc(short(SH.cameraLines(null, p).join(' · '), 140)) : 'One camera, lens and grade for every clip and still.'}</span></div>
      <label>Series notes <span class="mini">tone and treatment, read when boards are drafted</span><textarea data-sf="story" rows="6">${esc(p.story || '')}</textarea></label></div>` : ''}</div></div>`;
}
function addEpisodeDialog(blank) {
  const d = $('#dlg'); d.className = 'wide sx-dlg';
  $('#dlg-in').innerHTML = `<div class="sx-dh"><div><h2>Add an episode</h2><p class="mini">Boards are drafted from its script when you open the episode. Nothing is generated.</p></div></div><div class="sx-form"><label>Title<input type="text" id="ae-title" placeholder="e.g. Two Pink Lines"></label>
    ${blank ? '' : `<label>Script <span class="mini">optional</span><span class="sx-drop" data-ae="file">${ic('upload')} Open a file (.txt, .md, .docx) <span class="sx-mini">Browse</span></span><textarea id="ae-script" rows="10" placeholder="Or paste this episode's script."></textarea></label>`}</div>
    <div class="sx-df"><span class="grow"></span><button class="sx-btn" data-x="0">Cancel</button><button class="sx-btn primary" data-ae="go">Add episode</button></div>`;
  d.onchange = null; d.oninput = null; d.oncancel = null; d.ondragover = null; d.ondrop = null;
  d.onclick = async (e) => { const b = e.target.closest('button,[data-ae]'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.ae === 'file') return chooseFiles(SCRIPT_FILES, false, async (fs) => { try { $('#ae-script').value = await readScriptFile(fs[0]); } catch (err) { showError(err); } });
    if (b.dataset.ae === 'go') { b.disabled = true; try { const r = await api('POST', '/api/episodes', { title: $('#ae-title').value.trim(), script: $('#ae-script') ? $('#ae-script').value : '' }); await sync(); d.close(); location.hash = '#/ep/' + r.n; } catch (err) { b.disabled = false; showError(err); } } };
  d.showModal(); $('#ae-title').focus();
}
function addSubjectDialog(kind) {
  const d = $('#dlg'); d.className = 'sx-dlg';
  $('#dlg-in').innerHTML = `<div class="sx-dh"><div><h2>Add a place or prop</h2><p class="mini">Drop it on a board's set slot, or give it a sheet first.</p></div></div><div class="sx-form"><label>Name<input type="text" id="sd-name" placeholder="e.g. Marcus's bedroom"></label>
    <label>Kind<select id="sd-kind"><option value="place">Place</option><option value="prop">Prop</option></select></label>
    <label>What it looks like <span class="mini">used if you make a sheet without a photo</span><textarea id="sd-desc" rows="3"></textarea></label></div>
    <div class="sx-df"><span class="grow"></span><button class="sx-btn" data-x="0">Cancel</button><button class="sx-btn primary" data-sd="go">Add</button></div>`;
  d.onchange = null; d.oninput = null; d.oncancel = null; d.ondragover = null; d.ondrop = null;
  d.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close(); if (b.dataset.sd !== 'go') return;
    const name = $('#sd-name').value.trim(); if (!name) return; b.disabled = true;
    try { await api('POST', '/api/subjects', { name, kind: $('#sd-kind').value, note: $('#sd-desc').value.trim() || undefined }); await sync(); d.close(); renderShow(); } catch (err) { b.disabled = false; showError(err); } };
  d.showModal(); $('#sd-name').focus();
}
function newLookDialog(group) { // a character's named look: photos and notes, and a four-view sheet if asked
  const d = $('#dlg'); d.className = 'wide sx-dlg'; const files = [], groups = castGroups().people.map(([g]) => g);
  const draw = () => { const keep = {}; $$('#dlg-in [id^="nl-"]').forEach((x) => { keep[x.id] = x.type === 'checkbox' ? x.checked : x.value; });
    $('#dlg-in').innerHTML = `<div class="sx-dh"><div><h2>${group ? 'New look · ' + esc(group) : 'New character'}</h2><p class="mini">A look is one version of a character, for example “age 20, club” or “mid-20s”. Board character slots hold a look; the outfit is written on each board.</p></div><span class="sx-pill mono">~$0.04 / sheet</span></div>
    <div class="sx-dgrid"><div class="sx-form"><div class="two"><label>Character<input type="text" id="nl-group" list="nl-groups" value="${esc(group || '')}" placeholder="e.g. Nene"><datalist id="nl-groups">${groups.map((g) => `<option value="${esc(g)}">`).join('')}</datalist></label><label>Look name<input type="text" id="nl-look" placeholder="e.g. age 20, club"></label></div>
      <div class="sx-photos"><span class="sx-drop" data-nl="files">${ic('upload')} Add 1 to 3 natural photos, or describe the person below <span class="sx-mini">Browse</span></span>
        ${files.length ? `<span class="thumbs">${files.map((f, i) => `<span class="th"><img src="${URL.createObjectURL(f)}" alt=""><button class="x" data-nl="rm" data-i="${i}" title="Remove">×</button></span>`).join('')}</span>` : ''}
        <p class="sx-warn">${ic('warn')} Faces copy a photo's finish. A natural, unretouched photo gives more natural faces than a retouched or filtered one.</p></div>
      <label>Voice <span class="mini">accent, where they are from, age; added to every clip they speak in</span><input type="text" id="nl-voice" placeholder="e.g. young woman from Atlanta, quick and confident"></label>
      <label>Default outfit and notes<textarea id="nl-note" rows="3" placeholder="e.g. 20-year-old Black woman, natural skin texture, cropped 90s leather club jacket, gold hoop earrings."></textarea></label></div>
      <aside class="sx-postbox"><div class="hd"><b>4-view character sheet</b><span class="mono">~$0.04</span></div><div class="pv four">${['Front', '3/4', 'Side', 'Full body'].map((x) => `<span><i>${ic('person')}</i><em class="mono">${x}</em></span>`).join('')}</div>
        <label class="chk"><input type="checkbox" id="nl-sheet" ${S.config.stills ? 'checked' : 'disabled'}> Make the sheet with Nano Banana after saving</label></aside></div>
    <div id="nl-msg"></div><div class="sx-df"><span class="mini">The sheet keeps the face from the photos; without photos it is drawn from the notes.</span><span class="grow"></span><button class="sx-btn" data-x="0">Cancel</button><button class="sx-btn primary" data-nl="go">Save look to cast</button></div>`;
    Object.entries(keep).forEach(([k, v]) => { const x = $('#' + k); if (x) { if (x.type === 'checkbox') x.checked = v; else x.value = v; } }); label(); };
  const label = () => { const b = $('[data-nl="go"]'); if (b) b.textContent = 'Save look to cast' + ($('#nl-sheet') && $('#nl-sheet').checked ? ' · $0.04' : ''); };
  const add = (fs) => { for (const f of fs) if (/^image\//.test(f.type) && files.length < 3) files.push(f); draw(); };
  d.onchange = (e) => { if (e.target.id === 'nl-sheet') label(); }; d.oninput = null; d.oncancel = null;
  d.ondragover = (e) => { if (e.target.closest('.sx-drop')) e.preventDefault(); };
  d.ondrop = (e) => { if (!e.target.closest('.sx-drop') || !e.dataTransfer.files.length) return; e.preventDefault(); add([...e.dataTransfer.files]); };
  d.onclick = async (e) => { const b = e.target.closest('button,[data-nl]'); if (!b) return; if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.nl === 'files') return chooseFiles(IMG, true, add);
    if (b.dataset.nl === 'rm') { files.splice(+b.dataset.i, 1); return draw(); }
    if (b.dataset.nl !== 'go') return;
    const g = $('#nl-group').value.trim(), ln = $('#nl-look').value.trim(); if (!g) { $('#nl-msg').innerHTML = '<div class="issues bad">Name the character.</div>'; return; }
    b.disabled = true; b.textContent = 'Saving…';
    try { const r = await api('POST', '/api/subjects', { name: ln ? `${g} · ${ln}` : g, kind: 'person', group: g, note: $('#nl-note').value.trim() || undefined }); const sheet = $('#nl-sheet').checked, voice = $('#nl-voice').value.trim();
      if (voice) await api('PATCH', '/api/subjects/' + r.id, { voice });
      for (const f of files) await uploadFile(f, { subject: r.id });
      await sync(); d.close(); SX.showTab = 'cast'; if (location.hash !== '#/show/cast') location.hash = '#/show/cast'; else renderShow(); if (sheet) makeSheet(r.id); }
    catch (err) { b.disabled = false; label(); $('#nl-msg').innerHTML = `<div class="issues bad">${esc(err.message)}</div>`; } };
  draw(); d.showModal(); $(group ? '#nl-look' : '#nl-group').focus();
}
function voicesDialog(sids) { // how each speaker sounds, written once and added to every clip they speak in
  if (!sids.length) return; const d = $('#dlg'); d.className = 'sx-dlg';
  $('#dlg-in').innerHTML = `<div class="sx-dh"><div><h2>Voices</h2><p class="mini">Accent, where they are from, age. The same words go into every clip they speak in, so they sound the same from board to board.</p></div></div>
    <div class="sx-form">${sids.map((id) => `<label>${esc(subj(id).name)}<input type="text" data-vo="${id}" value="${esc(subj(id).voice || '')}" placeholder="e.g. young woman from Atlanta, Atlanta accent, quick and confident"></label>`).join('')}</div>
    <div class="sx-df"><span class="grow"></span><button class="sx-btn" data-x="0">Cancel</button><button class="sx-btn primary" data-vx="save">Save</button></div>`;
  d.onchange = null; d.oninput = null; d.oncancel = null; d.ondragover = null; d.ondrop = null;
  d.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) return d.close(); if (b.dataset.vx !== 'save') return; b.disabled = true;
    try { for (const inp of $$('#dlg [data-vo]')) { const v = inp.value.trim(); if (v !== (subj(inp.dataset.vo).voice || '')) { await api('PATCH', '/api/subjects/' + inp.dataset.vo, { voice: v }); subj(inp.dataset.vo).voice = v; } } d.close(); if (SX.view === 'ep') epBoards(SX.ep).forEach(refreshBoard); toast('Voices saved.'); }
    catch (err) { b.disabled = false; showError(err); } };
  d.showModal(); const f = $('#dlg [data-vo]'); if (f) f.focus();
}
async function makeSheet(id) {
  SX.busy[id] = true; if (SX.view === 'show') renderShow();
  try { const r = await api('POST', `/api/subjects/${id}/sheet`, {}); S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); await sync(); }
  catch (e) { showError(e); } finally { delete SX.busy[id]; if (SX.view === 'show') renderShow(); }
}

// ---------- Episode studio ----------
const isVO = (d) => /V\.?\s?O\.?|voice/i.test(d.how || '');
const dlgText = (list) => list.map((x) => `${x.who}${x.how ? ' (' + x.how + ')' : ''}: ${x.line}`).join('\n');
const dlgParse = (text) => String(text || '').split('\n').map((l) => /^\s*([^:(]{1,40}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/.exec(l)).filter(Boolean).map((m) => ({ who: m[1].trim().toUpperCase(), how: (m[2] || '').trim(), line: m[3].trim() }));
function curBoard(n) { const bs = epBoards(n); return bs.find((s) => s.id === SX.cur[n]) || bs[0] || null; }
function pickBoard(id) { SX.cur[SX.ep] = id; store.set('sxBoard', JSON.stringify(SX.cur)); }
function shotHtml(s, p, i) {
  const url = upl(p.still), busy = BD.busy[p.id], dl = (p.dialogue || []).filter((d) => !isVO(d)), vo = (p.dialogue || []).filter(isVO);
  const sec = (k, label, val, ph, rows) => `<details class="sf" ${val || k === 'action' ? 'open' : ''}><summary>${label}${val ? '' : ' <span class="dim">· empty</span>'}</summary><textarea data-pf="${k}" rows="${rows}" placeholder="${ph}">${esc(val)}</textarea></details>`;
  return `<div class="sh ${p.approved ? 'ok' : p.still ? 'look' : 'none'}" data-pid="${p.id}"><div class="sh-h"><i class="fr-in" title="Wire a picture step here to make it this shot's still"></i><span>Shot ${i + 1} <span class="mono cyan">${p.seconds}s</span></span><span class="mono dim" title="${esc(p.size || '')}">${esc(SIZE_ABBR[p.size] || '')}</span>${p.still ? `<i class="fr-out" data-sid="${s.id}" data-pid="${p.id}" title="Drag out to use this still on the canvas"></i>` : ''}</div>
    <div class="sh-b"><div class="pic" draggable="true" data-drop="shot" data-sid="${s.id}" data-pid="${p.id}" data-sx="edit" title="Click for all of this shot's settings; drop a picture or a script line here">${url ? `<img src="${url}" alt="">` : `<span class="ph">${ic('img')}<small>Drop a still, or draw one</small></span>`}<span class="tc mono">0–${p.seconds}s</span>${busy ? '<span class="spin">Drawing…</span>' : ''}</div>
    <div class="sh-f">${sec('action', "What's happening", p.action || '', 'What the camera sees', 3)}${sec('dlg', 'Dialogue', dlgText(dl), 'WHO (delivery): the line, one per row', 2)}${sec('vo', 'VO', dlgText(vo), 'WHO: the voice-over line', 2)}</div></div>
    <div class="sh-a">${p.approved ? `<span class="okk">${ic('check')} Approved</span>` : p.still ? '<span class="dim">Not approved</span>' : '<span class="dim">No still</span>'}<span class="grow"></span>
      <button class="sx-mini" data-sx="draw" ${busy || !S.config.stills ? 'disabled' : ''} title="Draw this shot from the board's set and characters and the shot before it">${p.still ? 'Redraw' : 'Draw'} · $0.04</button>${p.still ? `<button class="sx-mini ${p.approved ? 'on' : 'pri'}" data-sx="approve">${p.approved ? 'Unapprove' : 'Approve'}</button>` : ''}</div></div>`;
}
function boardHtml(s, k) { // one board, drawn as a frame on the episode canvas: references → shots → MAGI-2 clip
  const ps = s.panels || [], r = R(s), [st, stl] = boardStatus(s), secs = SH.panelSeconds(s), subs = S.project.subjects;
  const setImg = s.setMedia || (s.setSid && SH.firstImage(S.project, s.setSid)), setName = s.setSid && subs[s.setSid] ? subs[s.setSid].name : s.setMedia ? 'A picture' : '';
  const slots = ps.slice(0, 6).map((p, i) => shotHtml(s, p, i)).concat(Array.from({ length: Math.max(0, 6 - ps.length) }, (_, i) => `<div class="sh empty" data-drop="empty" data-sid="${s.id}" data-sx="addshot" title="Click to add a shot, or drop a picture or a script line here"><div class="sh-h"><span>Shot ${ps.length + i + 1}</span><span class="dim">Optional</span></div><span class="in">${ic('img')}<b>Drop a still or a script line</b><small>or click to add a shot</small></span></div>`));
  const chars = [0, 1, 2].map((i) => { const c = (s.chars || [])[i], u = c && subs[c.sid], img = u && SH.firstImage(S.project, c.sid);
    return u ? `<div class="cs" data-drop="char" data-sid="${s.id}" data-ci="${i}"><span class="pic">${img ? `<img src="${upl(img)}" alt="">` : `<span class="ph">${ic('person')}</span>`}</span><span class="who"><b>${esc(u.name)}</b><input type="text" data-bf="outfit" data-ci="${i}" value="${esc(c.outfit || '')}" placeholder="Outfit on this board"></span><button class="x" data-sx="rmchar" data-ci="${i}" title="Empty this slot">×</button></div>`
      : `<div class="cs empty" data-drop="char" data-sid="${s.id}" data-ci="${i}">${ic('person')}<span>Character ${i + 1}<small>drop a look from the cast</small></span></div>`; }).join('');
  const takes = s.takes.slice().reverse().slice(0, 4).map((t) => { const n = s.takes.indexOf(t) + 1, busy = ACTIVE.includes(t.status), on = s.chosen === t.id;
    return `<div class="tk ${on ? 'on' : ''}" data-take="${t.id}"><span class="tv" data-sx="play" title="Play this board in the player">${t.video ? `<video src="/files/videos/${esc(t.video)}#t=0.5" preload="metadata" muted playsinline></video>` : `<span class="ph">${busy ? 'Making…' : t.status === 'failed' ? 'Failed' : esc(t.status)}</span>`}</span>
      <span class="tm"><b>Take ${n}</b>${reviewBadge(t).replace('data-act="reviewshow"', 'data-sx="reviewshow"').replace('data-act="review"', 'data-sx="review"')}<button class="sx-mini ${on ? 'on' : ''}" data-sx="choose" ${t.video ? '' : 'disabled'} title="${t.video ? 'Use this take in the episode' : esc(t.error || t.status)}">${on ? 'In the episode ✓' : 'Use this take'}</button></span></div>`; }).join('');
  const ck = (() => { try { return SH.checklist(s, S.project).items; } catch (e) { return []; } })(), mute = [...new Set(ck.filter((it) => it.state === 'todo' && it.fix && it.fix.type === 'voice').flatMap((it) => it.fix.sids || []))];
  const warn = r.errors[0] || r.warnings[0], more = r.errors.concat(r.warnings), ok = !r.errors.length, pics = s.sendMode === 'first' ? 1 : SH.boardItems(s, S.project).length;
  return `<section class="bx" data-board="${s.id}"><div class="bx-h" title="Drag here to move this board"><span class="bx-n">Board ${k + 1} ·</span><input class="bx-name" data-bf="name" value="${esc(s.name || '')}" placeholder="Name this board"><span class="mono dim">${secs}s · ${ps.length}/6 shots</span><span class="sx-pill ${st}">${stl}</span><span class="grow"></span>
      ${warn ? `<span class="sx-pill warn" title="${esc(more.join('\n'))}">${ic('warn')} ${esc(short(warn, 60))}${more.length > 1 ? ` (+${more.length - 1})` : ''}</span>` : ''}
      <button class="sx-icon sm" data-sx="up" title="Move this board earlier">${ic('up')}</button><button class="sx-icon sm" data-sx="down" title="Move this board later">${ic('down')}</button><button class="sx-icon sm" data-sx="play" title="Play this board below">${ic('play')}</button><button class="sx-icon sm ${SX.sure === s.id ? 'danger' : ''}" data-sx="delboard" title="${SX.sure === s.id ? 'Click again to delete this board' : 'Delete this board'}">${ic('trash')}</button></div>
    <div class="bx-grid">
      <div class="bx-refs"><div class="lbl">References <span class="mono dim">3 cast · 1 set</span></div>
        <div class="cs set ${setImg || setName ? '' : 'empty'}" data-drop="set" data-sid="${s.id}">${setImg || setName ? `<span class="pic">${setImg ? `<img src="${upl(setImg)}" alt="">` : `<span class="ph">${ic('img')}</span>`}</span><span class="who"><b>Set</b><small>${esc(setName)}</small></span><button class="x" data-sx="rmset" title="Empty this slot">×</button>` : `${ic('img')}<span>Set<small>drop a place or a picture</small></span>`}</div>
        ${chars}
        <div class="bp"><input type="text" data-bf="bset" value="${esc(s.bset || '')}" placeholder="Set: the room, its fixed furniture, where the camera stays"><input type="text" data-bf="blight" value="${esc(s.blight || '')}" placeholder="Time and light"><input type="text" data-bf="bsound" value="${esc(s.bsound || '')}" placeholder="Sound: ambient, no music"></div>
        <span class="vo ${s.vo ? 'on' : ''}" data-drop="vo" data-sid="${s.id}" title="Drop a voice-over recording here. It plays over this board in the player and the export; it is not sent to the video model.">${s.vo ? `♪ ${esc(short(med(s.vo).name, 24))} <button class="x" data-sx="rmvo">×</button>` : '♪ Drop voice-over audio'}</span></div>
      <div class="bx-link"><i></i></div>
      <div class="bx-slots">${slots.join('')}</div>
      <div class="bx-link"><i></i></div>
      <div class="bx-clip"><div class="ch">${ic('film')}<b>MAGI-2 clip</b><span class="grow"></span><span class="mono">${secs}s</span></div>
        <div class="gate ${ok ? 'ok' : ''}">${ok ? `${ic('check')} Storyboard approved and checklist done` : `${ic('warn')}<span>${r.errors.map((x) => `<span class="gl">${esc(x.replace(/^Checklist: /, ''))}</span>`).join('')}<span class="row">${r.errors.some((x) => /^Checklist:.*camera/i.test(x)) ? '<button class="sx-mini" data-sx="camera">Set the camera</button>' : ''}${mute.length ? `<button class="sx-mini" data-sx="voices" data-sids="${mute.join(',')}">Add ${mute.length === 1 ? 'the voice' : 'voices'}</button>` : ''}</span></span>`}</div>
        <label class="mini">Sends<select data-bf="sendMode" title="How the board is sent to the video model"><option value="refs" ${s.sendMode !== 'first' ? 'selected' : ''}>All its pictures (${s.sendMode === 'first' ? 'set, cast, shots' : plural(pics, 'picture')})</option><option value="first" ${s.sendMode === 'first' ? 'selected' : ''}>Shot 1's still as the first frame</option></select></label>
        <button class="sx-btn primary" data-sx="gen" ${ok ? '' : `disabled title="${esc(r.errors[0])}"`}>Generate · ${money(costOf(s))}</button>
        <div class="tks">${takes || '<p class="mini">No takes yet. A clip is made only from an approved storyboard.</p>'}</div></div>
    </div></section>`;
}
function libHtml() {
  const p = S.project, n = SX.ep, e = epInfo(n), tab = SX.libTab || 'images';
  let body = '';
  if (tab === 'images') {
    const lib = (p.library || []).filter((id) => med(id) && med(id).kind === 'image').slice().reverse();
    const stills = epBoards(n).flatMap((s) => (s.panels || []).flatMap((x) => x.stills || [])).filter((id, i, a) => a.indexOf(id) === i && med(id));
    const cast = Object.keys(p.subjects).flatMap((id) => subjMedia(id).filter((m) => med(m.id).kind === 'image').map((m) => m.id)).filter((id, i, a) => a.indexOf(id) === i);
    const grid = (ids, del) => `<div class="lb-grid">${ids.map((id) => `<span class="lb-img" draggable="true" data-media="${id}" title="${esc(med(id).name || '')}"><img src="${upl(id)}" alt="" loading="lazy"><em>${esc(short(med(id).name || '', 26))}</em>${del ? `<button class="x" data-sx="rmlib" data-mid="${id}" title="Remove from the library">×</button>` : ''}</span>`).join('') || '<p class="mini">None yet.</p>'}</div>`;
    body = `<p class="mini">Drag any picture into a shot or the set slot.</p><h4>Library</h4>${grid(lib, true)}<h4>Stills in this episode</h4>${grid(stills)}<h4>Cast and sets</h4>${grid(cast)}`;
  } else if (tab === 'script') {
    const lines = scriptLines(e.script);
    body = `<div class="row"><button class="sx-mini" data-sx="editscript">${e.script ? 'Edit script' : 'Add the script'}</button>${e.script && !epBoards(n).length ? `<button class="sx-btn primary small" data-sx="draft" ${SX.drafting ? 'disabled' : ''}>${SX.drafting ? 'Drafting boards…' : 'Draft boards from script'}</button>` : ''}</div>
      <p class="mini">Drag a line onto a shot: dialogue goes into its lines, anything else into what is happening.</p>
      <div class="lb-script">${lines.map((l) => l.text ? `<div class="ln ${l.who ? 'say' : l.head ? 'head' : ''}" draggable="true" data-line="${esc(JSON.stringify(l))}">${l.who ? `<b>${esc(l.who)}${l.how ? ' (' + esc(l.how) + ')' : ''}</b>` : ''}${esc(l.text)}</div>` : '').join('') || '<p class="mini">No script yet.</p>'}</div>`;
  } else {
    const vo = scriptLines(e.script).filter((l) => l.who && /V\.?O\.?/i.test(l.how || ''));
    const audio = (p.library || []).filter((id) => med(id) && med(id).kind === 'audio');
    body = `<p class="mini">Voice-over lines are spoken in the clip when you drop them onto a shot. A recording dropped on a board plays over it in the player and the export.</p>
      <h4>Voice-over lines</h4><div class="lb-script">${vo.map((l) => `<div class="ln say" draggable="true" data-line="${esc(JSON.stringify(l))}"><b>${esc(l.who)} (${esc(l.how)})</b>${esc(l.text)}</div>`).join('') || '<p class="mini">No V.O. lines in the script.</p>'}</div>
      <h4>Recordings</h4>${audio.map((id) => `<div class="lb-audio" draggable="true" data-audio="${id}">♪ ${esc(med(id).name)}${med(id).duration ? ' · ' + med(id).duration + ' s' : ''}<button class="x" data-sx="rmlib" data-mid="${id}">×</button></div>`).join('') || '<p class="mini">None yet.</p>'}
      <button class="sx-mini" data-sx="audioup">Upload a recording (WAV or MP3)</button>`;
  }
  return `<div class="rail-h"><span class="cap">Library</span></div>
    <div class="lb-gen"><b>Generate with Nano Banana</b><textarea id="lb-prompt" rows="3" placeholder="e.g. Close-up of folded yellow paper beside a pistol in a drawer, 90s film"></textarea><label class="mini"><input type="checkbox" id="lb-board" ${SX.focus ? 'checked' : ''}> Use this board's set and cast</label>
      <div class="row nw"><button class="sx-mini" data-sx="libup" title="Upload pictures to the library">${ic('upload')} Upload</button><span class="grow"></span><button class="sx-mini pri" data-sx="libgen" ${S.config.stills && !SX.busy.lib ? '' : 'disabled'}>${ic('spark')} ${SX.busy.lib ? 'Making…' : 'Generate · $0.04'}</button></div></div>
    <nav class="sx-seg lb-tabs">${[['images', 'Images'], ['script', 'Script'], ['vo', 'Voice-over']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-libtab="${k}">${l}</button>`).join('')}</nav><div class="lb-body">${body}</div>`;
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
  const p = S.project, { people, things } = castGroups(), n = people.reduce((k, [, ids]) => k + ids.length, 0);
  const item = (id) => { const u = subj(id), img = SH.firstImage(p, id), ln = lookName(u); return `<div class="ct" draggable="true" data-subj="${id}" title="Drag onto a character or set slot">${img ? `<img src="${upl(img)}" alt="">` : `<span class="ph">${ic((u.kind || 'person') === 'person' ? 'person' : 'img')}</span>`}<span class="t"><b>${esc((u.kind || 'person') === 'person' ? groupOf(u) + (ln ? ' · ' + ln : '') : u.name)}</b><small>${esc(short(noteOf(u), 60)) || plural(subjMedia(id).length, 'file')}</small></span></div>`; };
  return `<div class="rail-h"><span class="cap">Cast (show-wide)</span><span class="mono dim">${plural(n, 'look')}</span></div>${people.flatMap(([, ids]) => ids).map(item).join('') || '<p class="mini">No characters yet.</p>'}
    <div class="rail-h"><span class="cap">Sets and props</span></div>${things.map(item).join('') || '<p class="mini">None yet.</p>'}<button class="sx-mini" data-go="#/show/cast">Manage the cast</button>`;
}
function cvFramesHtml() { return epBoards(SX.ep).map((s, k) => { const xy = (cvC().frames || {})[s.id]; return `<div class="cv-frame ${SX.shown === s.id ? 'cur' : ''}" data-frame="${s.id}" style="left:${xy ? xy[0] : 0}px;top:${xy ? xy[1] : k * 1100}px">${boardHtml(s, k)}</div>`; }).join(''); }
function cvEpChrome() { // the board strip and the episode's notes, floating over the canvas
  const n = SX.ep, e = epInfo(n), bs = epBoards(n), old = bs.filter((s) => !s.board), lost = (SX.lost || {})[n] || [];
  return `<div class="cv-ep">${bs.length ? `<div class="bx-tabs"><span class="lbl">Boards</span>${bs.map((s, i) => `<button class="${boardStatus(s)[0]} ${SX.shown === s.id ? 'on' : ''}" data-jump="${s.id}" title="${esc(s.name || '')} · ${boardStatus(s)[1]}"><i></i>${i + 1}</button>`).join('')}<button class="add" data-sx="addboard" title="Add a board">${ic('plus')}</button></div>` : ''}
    ${old.length ? `<div class="bx-old">${ic('warn')} ${plural(old.length, 'scene')} here ${old.length === 1 ? 'was' : 'were'} made before boards. <button class="sx-btn small" data-sx="boardify">Turn ${old.length === 1 ? 'it' : 'them'} into boards</button></div>` : ''}
    ${lost.length ? `<details class="bx-lost"><summary><b>${plural(lost.length, 'line')} from the script ${lost.length === 1 ? 'is' : 'are'} not in any board.</b> <button class="linkbtn" data-sx="lostok">Dismiss</button></summary><ul>${lost.map((y) => `<li>“${esc(y)}”</li>`).join('')}</ul></details>` : ''}</div>
    ${!bs.length ? `<div class="cv-ep bx-empty"><h3>No boards yet</h3>${e.script ? `<p>This episode has a script. Draft its boards: each becomes a frame here with its shots, set, characters and outfits filled in, wired into a MAGI-2 clip. Nothing is generated.</p><button class="sx-btn primary" data-sx="draft" ${SX.drafting ? 'disabled' : ''}>${SX.drafting ? 'Drafting boards… about a minute' : 'Draft boards from script'}</button>` : '<p>Add the script from the Script tab on the left, or start a board by hand.</p>'}<button class="sx-btn" data-sx="addboard">${ic('plus')} Start a board by hand</button></div>` : ''}`;
}
function cvToShot(sid, pid, media) { const s = scene(sid), p = panelOf(sid, pid); if (s && p) putPicture(s, p, media).then(() => toast("That picture is now the shot's still. Approve it when it is right.")).catch(showError); }
function showBoard(id, smooth) { // bring a board's frame into view, leaving the player alone
  pickBoard(id); SX.shown = id; $$('#cv-world .cv-frame').forEach((x) => x.classList.toggle('cur', x.dataset.frame === id)); $$('#sx .bx-tabs [data-jump]').forEach((x) => x.classList.toggle('on', x.dataset.jump === id));
  if (typeof cvFocusFrame === 'function') cvFocusFrame(id, smooth !== false);
  $$('#pl-marks span').forEach((x) => x.classList.toggle('on', x.dataset.sid === id));
}
function renderStudio(full) {
  if (SX.view !== 'ep') return; const n = SX.ep, e = epInfo(n), x = epStats(n), bs = x.bs, p = S.project; store.set('sxLastEp', String(n)); store.set('sxLastAt', String(Date.now()));
  const cur = curBoard(n), first = SX.mounted !== n, keepL = $('#sx-lib .lb-body') && $('#sx-lib .lb-body').scrollTop;
  SX.shown = cur && cur.id; SX.mounted = n;
  sxEl().innerHTML = topBar(`${backBtn('#/show')}<span class="sx-ttl">${esc(p.name)}</span><span class="mono cyan">${esc(e.code)}</span>${e.title ? `<span class="sx-ttl sm">“${esc(e.title)}”</span>` : ''}
      <span class="sx-chip mono"><span>${fmt(x.secs)} of ${fmt(p.episodeLength || 150)}</span><i></i><span class="ok">${x.readyBoards}/${bs.length} boards ready</span></span>`,
    `<button class="sx-btn small ${SH.hasCamera(p) ? 'on' : ''}" data-sx="camera" title="One camera, lens and color grade for every clip and still, so the shots cut together">${SH.hasCamera(p) ? 'Camera ✓' : 'Camera'}</button><button class="sx-btn small" data-sx="animatic" ${bs.some((s) => (s.panels || []).length) ? '' : 'disabled'}>${ic('film')} Animatic</button><button class="sx-btn small" data-sx="export">Export</button>
      <button class="sx-btn primary small" data-sx="genall" ${x.ready.length ? '' : 'disabled title="No board is ready yet: every shot needs an approved still"'}>Generate ${x.ready.length} ready · ${money(x.ready.reduce((k, s) => k + costOf(s), 0))}</button>`) + `<div class="sx-studio ${SX.libOff ? 'nolib' : ''} ${SX.castOff ? 'nocast' : ''}">
    <aside class="sx-lib" id="sx-lib">${libHtml()}</aside>
    <main class="sx-center cv" id="cv"></main>
    <aside class="sx-cast">${castHtml()}</aside>
    <button class="sx-rail l" data-sx="libtoggle" title="${SX.libOff ? 'Show' : 'Hide'} the library">${SX.libOff ? '›' : '‹'}</button><button class="sx-rail r" data-sx="casttoggle" title="${SX.castOff ? 'Show' : 'Hide'} the cast">${SX.castOff ? '‹' : '›'}</button>
    <footer class="sx-player" id="sx-player">${playerHtml()}</footer></div>`;
  if (keepL && $('#sx-lib .lb-body')) $('#sx-lib .lb-body').scrollTop = keepL;
  CV.ep = n; cvMount();
  if (first && cur) requestAnimationFrame(() => showBoard(cur.id, false)); // opening an episode shows the board you were on
  SX.sigs = {}; bs.forEach((s) => { SX.sigs[s.id] = boardSig(s); }); plLoad();
}
const boardSig = (s) => JSON.stringify([s.takes.map((t) => [t.id, t.status, t.video, t.review && t.review.status, t.review && t.review.score]), s.chosen]);
function refreshBoard(s) { // one board, without touching the rest of the page
  const tab = $(`#sx .bx-tabs [data-jump="${s.id}"]`); if (tab) tab.className = boardStatus(s)[0] + (SX.shown === s.id ? ' on' : '');
  SX.sigs[s.id] = boardSig(s);
  const el = $(`#sx [data-board="${s.id}"]`); if (!el) return plLoad();
  const a = document.activeElement; if (a && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  el.outerHTML = boardHtml(s, epBoards(SX.ep).indexOf(s)); plLoad(); if (typeof cvMini === 'function') cvMini();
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
  const d = $('#dlg'); d.className = 'wide sx-dlg'; const i = s.panels.indexOf(p);
  const draw = () => { $('#dlg-in').innerHTML = `<div class="sx-dh"><div><h2>${esc(s.name || 'Board')} · shot ${i + 1}</h2></div></div><div class="sx-shotedit"><div class="pic">${upl(p.still) ? `<img src="${upl(p.still)}" alt="">` : '<span class="ph">No picture yet</span>'}</div><div class="sx-form">
      <div class="four"><label>Seconds<input type="number" min="0.5" max="15" step="0.5" data-pe="seconds" value="${p.seconds}"></label><label>Shot size<select data-pe="size">${opt(SH.LOOK.size[1], p.size, 'Not set')}</select></label><label>Angle<select data-pe="angle">${opt(SH.LOOK.angle[1], p.angle, 'Not set')}</select></label><label>Movement<select data-pe="move">${opt(SH.LOOK.move[1], p.move, 'Not set')}</select></label></div>
      <label>What's happening<textarea data-pe="action" rows="4">${esc(p.action)}</textarea></label>
      <label>Dialogue <span class="mini">word for word; one line per row as WHO (delivery): line. Write (V.O.) for a voice-over.</span><textarea data-pe="dialogue" rows="4">${esc(dlgText(p.dialogue || []))}</textarea></label>
      <div class="two"><label>Sound effect<input type="text" data-pe="sound" value="${esc(p.sound)}"></label><label>On-screen text<input type="text" data-pe="onscreen" value="${esc(p.onscreen)}"></label></div></div></div>
      <div class="sx-df"><button class="sx-btn" data-pe="del">${SX.sure === p.id ? 'Click again to delete this shot' : 'Delete shot'}</button><button class="sx-btn" data-pe="canvas">Open on canvas</button><span class="grow"></span><button class="sx-btn primary" data-x="0">Done</button></div>`; };
  d.oninput = (e) => { const f = e.target.dataset.pe; if (!f) return; if (f === 'dialogue') p.dialogue = dlgParse(e.target.value); else p[f] = f === 'seconds' ? Math.max(0.5, Math.round((Number(e.target.value) || 0.5) * 2) / 2) : e.target.value; setBoard(s, { panels: s.panels, duration: SH.panelSeconds(s) }); };
  d.onchange = d.oninput; d.oncancel = () => refreshBoard(s); d.ondragover = null; d.ondrop = null;
  d.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) { d.close(); return refreshBoard(s); }
    if (b.dataset.pe === 'del') { if (SX.sure !== p.id) { SX.sure = p.id; return draw(); } SX.sure = null; s.panels.splice(s.panels.indexOf(p), 1); setBoard(s, { panels: s.panels, duration: SH.panelSeconds(s) }); d.close(); refreshBoard(s); }
    if (b.dataset.pe === 'canvas') { d.close(); await flush(); await cvOpenPanel(s.id, p.id); toast('Laid out how this still is made, to the right of the boards. Change a step and run it, then wire the picture back into the shot.'); } };
  draw(); d.showModal();
}

// ---------- the episode player: video where it exists, the storyboard where it does not ----------
const PL = { segs: [], total: 0, t: 0, playing: false, raf: 0, t0: 0, from: 0, cur: -1, big: false, mode: store.get('plMode') || 'video', vo: store.get('plVO') !== '0' };
function playerHtml() {
  return `<div class="pl-screen ${PL.big ? 'big' : ''}" id="pl-screen" title="Click to make it bigger"><video id="pl-video" playsinline></video><img id="pl-img" alt=""><div class="pl-cap" id="pl-cap"></div><audio id="pl-vo"></audio></div>
    <button class="pl-play" id="pl-play" title="Play the episode">${ic(PL.playing ? 'pause' : 'play')}</button><span class="mono pl-time" id="pl-time"></span>
    <div class="pl-mid"><div class="pl-track" id="pl-track"></div><div class="pl-marks" id="pl-marks"></div></div>
    <span class="sx-seg pl-mode"><button class="${PL.mode === 'video' ? 'on' : ''}" data-plmode="video" title="Video where a board has a take, its storyboard where it does not">Video</button><button class="${PL.mode === 'animatic' ? 'on' : ''}" data-plmode="animatic" title="Only the storyboard stills">Animatic</button><button class="${PL.vo ? 'on' : ''}" data-plvo="1" title="Play the voice-over recordings dropped on boards">VO track</button></span>`;
}
function plLoad() {
  let t = 0; PL.segs = epBoards(SX.ep).map((s) => { const v = PL.mode === 'video' && takeVideo(s), d = v ? Number(v.duration) || Number(s.duration) || 5 : Number(s.duration) || SH.panelSeconds(s) || 0; const seg = { s, start: t, dur: d, video: v && v.video, vo: PL.vo && s.vo && med(s.vo) && med(s.vo).file }; t += d; return seg; }).filter((x) => x.dur > 0);
  PL.total = t; const tr = $('#pl-track'); if (!tr) return;
  tr.innerHTML = PL.segs.map((g, i) => `<span style="flex:${g.dur} 1 0" class="${g.video ? 'v' : (g.s.panels || []).some((p) => p.still) ? 'a' : ''}" data-k="${i}" title="Board ${i + 1}: ${esc(g.s.name || '')} · ${Math.round(g.dur)} s · ${g.video ? 'video' : (g.s.panels || []).some((p) => p.still) ? 'storyboard stills' : 'nothing yet'}"></span>`).join('') + '<i id="pl-head"></i>';
  const w = (tr.getBoundingClientRect().width || 600), room = 86 / w; let last = -1;
  $('#pl-marks').innerHTML = PL.segs.map((g, i) => { const at = g.start / (PL.total || 1); if (last >= 0 && at - last < room) return ''; last = at; return `<span style="left:${100 * at}%" data-sid="${g.s.id}" class="${SX.shown === g.s.id ? 'on' : ''}">B${i + 1} · ${fmt(g.start)}</span>`; }).join('');
  plShow(PL.from || 0, true);
}
function plSeg(t) { let k = 0; for (let i = 0; i < PL.segs.length; i++) if (t >= PL.segs[i].start - 1e-6) k = i; return k; }
function plShow(t, force) {
  const k = plSeg(t), g = PL.segs[k], v = $('#pl-video'), img = $('#pl-img'), cap = $('#pl-cap'); if (!g || !v) { if ($('#pl-time')) $('#pl-time').textContent = 'Nothing to play yet'; return; }
  const off = t - g.start, vo = $('#pl-vo');
  if (k !== PL.cur || force) { PL.cur = k; if (g.video) { v.hidden = false; img.hidden = true; if (!v.src.endsWith(g.video)) v.src = '/files/videos/' + g.video; v.currentTime = Math.min(off, Math.max(0, g.dur - 0.05)); if (PL.playing) v.play().catch(() => {}); } else { v.pause(); v.hidden = true; img.hidden = false; }
    if (vo) { if (g.vo) { if (!vo.src.endsWith(g.vo)) vo.src = '/files/uploads/' + g.vo; vo.currentTime = off; if (PL.playing) vo.play().catch(() => {}); } else { vo.pause(); vo.removeAttribute('src'); } }
    $('#pl-screen').title = `Board ${k + 1}: ${g.s.name || ''}. Click to make it bigger`; }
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
function plPlay() { if (!PL.segs.length) return; if (PL.from >= PL.total - 0.05) PL.from = 0; PL.playing = true; PL.t0 = performance.now(); plShow(PL.from, true); const b = $('#pl-play'); if (b) b.innerHTML = ic('pause'); plTick(); }
function plStop() { const v = $('#pl-video'), g = PL.segs[PL.cur]; if (PL.playing && g) PL.from = g.video && v && !v.hidden ? g.start + v.currentTime : PL.from + (performance.now() - PL.t0) / 1000; PL.playing = false; cancelAnimationFrame(PL.raf); if (v) v.pause(); const vo = $('#pl-vo'); if (vo) vo.pause(); const b = $('#pl-play'); if (b) b.innerHTML = ic('play'); }
function plSeek(t, scroll) { const was = PL.playing; plStop(); PL.from = Math.max(0, Math.min(PL.total, t)); PL.cur = -1; plShow(PL.from, true); if (was) plPlay(); if (scroll) { const g = PL.segs[plSeg(PL.from)]; if (g && g.s.id !== SX.shown) showBoard(g.s.id); } }

// ---------- clicks ----------
sxEl().addEventListener('click', async (e) => {
  const go = e.target.closest('[data-go]'); if (go) { plStop(); location.hash = go.dataset.go; return; }
  const open = e.target.closest('[data-open]'); if (open) { try { open.disabled = true; await flush(); await api('POST', '/api/projects/open', { file: open.dataset.open }); sel = null; checked.clear(); await sync(); SX.showTab = 'episodes'; location.hash = '#/show/episodes'; } catch (err) { open.disabled = false; showError(err); } return; }
  const lt = e.target.closest('[data-libtab]'); if (lt) { SX.libTab = lt.dataset.libtab; $('#sx-lib').innerHTML = libHtml(); return; }
  const jump = e.target.closest('[data-jump]'); if (jump) { showBoard(jump.dataset.jump); return; }
  const fr = e.target.closest('.cv-frame'); if (fr && fr.dataset.frame !== SX.shown) { pickBoard(fr.dataset.frame); SX.shown = fr.dataset.frame; $$('#cv-world .cv-frame').forEach((x) => x.classList.toggle('cur', x === fr)); $$('#sx .bx-tabs [data-jump]').forEach((x) => x.classList.toggle('on', x.dataset.jump === SX.shown)); }
  const pm = e.target.closest('[data-plmode],[data-plvo]'); if (pm) { if (pm.dataset.plmode) { PL.mode = pm.dataset.plmode; store.set('plMode', PL.mode); } else { PL.vo = !PL.vo; store.set('plVO', PL.vo ? '1' : '0'); } const was = PL.playing; plStop(); $('#sx-player').innerHTML = playerHtml(); PL.cur = -1; plLoad(); if (was) plPlay(); return; }
  if (e.target.closest('#pl-play')) return PL.playing ? plStop() : plPlay();
  const tr = e.target.closest('#pl-track'); if (tr) { const r = tr.getBoundingClientRect(); return plSeek(PL.total * (e.clientX - r.left) / r.width, true); }
  if (e.target.closest('#pl-screen')) { PL.big = !PL.big; $('#pl-screen').classList.toggle('big', PL.big); return; }
  const b = e.target.closest('[data-sx]'); if (!b) return; const a = b.dataset.sx, bel = b.closest('[data-board]'), s = bel && scene(bel.dataset.board), pel = b.closest('[data-pid]'), p = s && pel && panelOf(s.id, pel.dataset.pid);
  const sure = SX.sure; if (a !== 'delboard') SX.sure = null;
  try {
    if (a === 'addshow') addShowDialog(b.dataset.from);
    else if (a === 'poster') makePoster();
    else if (a === 'posterup') chooseFiles(IMG, false, async (fs) => { try { await flush(); const r = await uploadFile(fs[0], { library: 1 }); S.project.media[r.id] = r.media; await api('PATCH', '/api/project', { poster: r.id }); S.project.poster = r.id; renderShow(); } catch (err) { showError(err); } });
    else if (a === 'addep') addEpisodeDialog(!!b.dataset.blank);
    else if (a === 'addchar' || a === 'newlook') newLookDialog(b.dataset.group || '');
    else if (a === 'addthing') addSubjectDialog('place');
    else if (a === 'photo' || a === 'sheet' || a === 'look' || a === 'details') { const id = b.closest('[data-id]').dataset.id, u = subj(id);
      if (a === 'photo') chooseFiles(IMG, true, async (fs) => { await addFilesTo(id, fs); renderShow(); });
      else if (a === 'sheet') makeSheet(id);
      else if (a === 'look') { await api('POST', '/api/subjects', { name: `${groupOf(u)} · new look`, kind: u.kind, group: groupOf(u) }); if (!u.group) await api('PATCH', '/api/subjects/' + id, { group: groupOf(u) }); await sync(); renderShow(); toast('Added a look. Rename it in Details, then add a photo or make a sheet.'); }
      else openLibrary(null, id); }
    // studio
    else if (a === 'draft') draftEpisode();
    else if (a === 'lostok') { delete SX.lost[SX.ep]; renderStudio(); }
    else if (a === 'addboard') { await flush(); const r = await api('POST', '/api/scenes', { board: true, episode: SX.ep, name: 'New board' }); await sync(); pickBoard(r.scene.id); renderStudio(); requestAnimationFrame(() => showBoard(r.scene.id)); }
    else if (a === 'boardify') { b.disabled = true; for (const x of epBoards(SX.ep).filter((y) => !y.board)) await api('POST', `/api/scenes/${x.id}/board`); await sync(); renderStudio(); toast('Turned them into boards. Check each one\'s characters, outfits and set.'); }
    else if (a === 'genall') { const ids = epBoards(SX.ep).filter((x) => boardStatus(x)[0] === 'ready').map((x) => x.id); preflight(ids, true); }
    else if (a === 'animatic') animatic(epBoards(SX.ep));
    else if (a === 'export') exportDialog();
    else if (a === 'camera') openCamera();
    else if (a === 'voices') voicesDialog(b.dataset.sids.split(',').filter((id) => subj(id)));
    else if (a === 'libtoggle' || a === 'casttoggle') { SX[a === 'libtoggle' ? 'libOff' : 'castOff'] = !SX[a === 'libtoggle' ? 'libOff' : 'castOff']; renderStudio(); }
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
    else if (a === 'up' || a === 'down') { const bs = epBoards(SX.ep), o = bs[bs.indexOf(s) + (a === 'up' ? -1 : 1)], fr = cvC().frames; if (o && fr[s.id] && fr[o.id]) { [fr[s.id], fr[o.id]] = [fr[o.id], fr[s.id]]; cvSave(true); } await flush(); await api('POST', `/api/scenes/${s.id}/move`, { dir: a === 'up' ? -1 : 1 }); await sync(); renderStudio(); requestAnimationFrame(() => showBoard(s.id)); }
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
sxEl().addEventListener('input', (e) => { // a shot's fields, typed on the board
  const t = e.target, f = t.dataset.pf; if (!f) return; const bel = t.closest('[data-board]'), pel = t.closest('[data-pid]'), s = bel && scene(bel.dataset.board), p = s && pel && panelOf(s.id, pel.dataset.pid); if (!p) return;
  if (f === 'action') p.action = t.value;
  else { const keep = (p.dialogue || []).filter((d) => (f === 'vo' ? !isVO(d) : isVO(d))), typed = dlgParse(t.value).map((d) => (f === 'vo' && !isVO(d) ? Object.assign(d, { how: d.how ? d.how + ', V.O.' : 'V.O.' }) : d)); p.dialogue = f === 'vo' ? keep.concat(typed) : typed.concat(keep); }
  setBoard(s, { panels: s.panels });
});
sxEl().addEventListener('change', (e) => {
  const t = e.target, sf = t.dataset.sf;
  if (sf === 'aspectRatio' || sf === 'episodeLength' || sf === 'boardFirst' || sf === 'checklistFirst') { const v = sf === 'boardFirst' || sf === 'checklistFirst' ? t.checked : sf === 'episodeLength' ? Number(t.value) : t.value; S.project[sf] = v; api('PATCH', '/api/project', { [sf]: v }).catch(showError); return; }
  const bel = t.closest('[data-board]'), s = bel && scene(bel.dataset.board); if (!s) return;
  if (t.dataset.bf === 'sendMode') { setBoard(s, { sendMode: t.value }); refreshBoard(s); }
  else if (t.dataset.bf) refreshBoard(s);
});

// ---------- drag and drop ----------
sxEl().addEventListener('dragstart', (e) => {
  const t = e.target.closest ? e.target.closest('[data-media],[data-subj],[data-line],[data-audio],.pic[data-pid]') : null; if (!t) return;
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
sxEl().addEventListener('dragover', (e) => { const z = e.target.closest('[data-drop]'); $$('#sx .drop-ok').forEach((x) => { if (x !== z) x.classList.remove('drop-ok'); }); if (z && accepts(z, SX.drag)) { e.preventDefault(); z.classList.add('drop-ok'); } 
  else if (!z && SX.drag && SX.drag.t !== 'line' && SX.drag.t !== 'audio' && e.target.closest('#cv') && !e.target.closest('.cv-frame,.cv-dock,.cv-panel,.cv-tr,.cv-bar,.cv-ep')) e.preventDefault(); });
sxEl().addEventListener('drop', async (e) => {
  const z = e.target.closest('[data-drop]'), d = SX.drag; SX.drag = null; $$('#sx .drop-ok').forEach((x) => x.classList.remove('drop-ok'));
  if (!z && d && e.target.closest('#cv') && !e.target.closest('.cv-frame') && (d.t === 'img' || d.t === 'subj' || (d.t === 'shot' && d.media))) { e.preventDefault(); const onto = e.target.closest('.cv-n'); try { await cvDropAt([d.t === 'subj' ? { sid: d.sid } : { media: d.media }], e.clientX, e.clientY, onto && node(onto.dataset.n)); } catch (err) { showError(err); } return; }
  if (!z || !accepts(z, d)) return; e.preventDefault();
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
