'use strict';
/* The canvas: a free-form workspace of steps wired together, next to the storyboard. Prompts and references feed
   Nano Banana steps; a prompt list makes one picture per line; a picture can be described back into words, compared
   with another, or put into a storyboard shot, whose approved still flows on as a reference for the next shot.
   A tool dock on the left (add, templates, find, cast and pictures), Run all and Tasks at the top right, and select,
   hand, note, undo, redo and zoom along the bottom. Saved with the project. */
const CV = { sel: new Set(), edge: null, drag: null, wire: null, saveT: 0, running: {}, errors: {}, prog: {}, menu: null, tool: 'select', hist: [], fut: [], clip: null, pastes: 0, tasks: [], panel: null, mouse: null, mini: store.get('cvMini') === '1', typing: null, dnd: null, help: false, tasksOpen: false };
const NT = {
  prompt: { name: 'Prompt', icon: 'text', out: 'text', ins: [], tip: 'Words for a picture step' },
  list: { name: 'Prompt list', icon: 'list', out: 'text', ins: [], tip: 'One prompt per line: a picture step makes a picture for each line' },
  ref: { name: 'Reference', icon: 'img', out: 'image', ins: [], tip: 'A cast photo, a place or an uploaded picture' },
  image: { name: 'Nano Banana', icon: 'spark', out: 'image', ins: [['prompt', 'text', 'Prompt'], ['refs', 'image', 'References']], tip: 'Makes a picture from prompts and references, about $0.04 each' },
  describe: { name: 'Describe image', icon: 'eye', out: 'text', ins: [['image', 'image', 'Image']], tip: 'Turns a picture back into words you can edit' },
  compare: { name: 'Compare', icon: 'compare', ins: [['a', 'image', 'A'], ['b', 'image', 'B']], tip: 'Two pictures on top of each other with a slider' },
  panel: { name: 'Storyboard shot', icon: 'film', out: 'image', ins: [['image', 'image', 'New still']], tip: "Puts a picture into a board's shot; its approved still flows on" },
  note: { name: 'Note', icon: 'note', ins: [], tip: 'A sticky note' },
};
const MULTI = { prompt: true, refs: true }, IMG_COST = 0.04, MAX_PICS = 12;
const CI = { // line icons for the canvas
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  img: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 3-3 4 4"/>', spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', compare: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M12 3v18"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>', note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', tmpl: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
  cursor: '<path d="M5 3l14 7-6 2-2 6z"/>', hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.4-1.6-6-4.3l-1.6-2.8a1.5 1.5 0 0 1 2.6-1.5L8 15"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>', play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>', dl: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  open: '<path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v6H4V6h6"/>', fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  tidy: '<rect x="3" y="4" width="6" height="6" rx="1"/><rect x="3" y="14" width="6" height="6" rx="1"/><rect x="15" y="9" width="6" height="6" rx="1"/><path d="M9 7h3v10H9M12 12h3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.5"/>', tasks: '<path d="M4 6h16M4 12h10M4 18h7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const ci = (k) => `<svg class="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[k] || ''}</svg>`;
const SHEET_TEXT = 'A character reference sheet on a plain light gray background: the same person four times, side by side, full body: front view, three-quarter view, side profile, back view. Even, soft studio light. Neutral standing pose. Same outfit in every view. No text or labels.';
const CV_TEMPLATES = [
  { id: 'shot', name: 'Shot still', tip: 'A set and a character reference and a prompt into a still for a board shot', build: (x, y) => { const s = cvNew('ref', x, y, {}, 'Set'), c = cvNew('ref', x, y + 400, {}, 'Character'), p = cvNew('prompt', x + 340, y, { text: '' }), i = cvNew('image', x + 720, y, {}), b = cvNew('panel', x + 1100, y, {}); cvLink(s, i, 'refs'); cvLink(c, i, 'refs'); cvLink(p, i, 'prompt'); cvLink(i, b, 'image'); } },
  { id: 'sheet', name: 'Character sheet', tip: 'A cast photo into a four-view reference sheet', build: (x, y) => { const r = cvNew('ref', x, y, {}), p = cvNew('prompt', x, y + 400, { text: SHEET_TEXT }), i = cvNew('image', x + 380, y, { aspect: '16:9' }, 'Sheet'); cvLink(r, i, 'refs'); cvLink(p, i, 'prompt'); } },
  { id: 'vars', name: 'Prompt variations', tip: 'Three prompts in a list, one picture for each, from the same reference', build: (x, y) => { const r = cvNew('ref', x, y, {}), l = cvNew('list', x, y + 400, { text: 'Close-up, she looks up from the letter\nMedium shot, she stands by the window\nWide shot, she sits on the edge of the bed' }), i = cvNew('image', x + 380, y, {}); cvLink(r, i, 'refs'); cvLink(l, i, 'prompt'); } },
  { id: 'edit', name: 'Edit a still', tip: 'Change one thing in a picture, then compare before and after', build: (x, y) => { const r = cvNew('ref', x, y, {}, 'Original'), p = cvNew('prompt', x, y + 400, { text: 'Change only this: \nKeep everything else exactly the same: the faces, the clothes, the set, the light and the framing.' }), i = cvNew('image', x + 380, y, {}, 'Edited'), c = cvNew('compare', x + 760, y, {}); cvLink(r, i, 'refs'); cvLink(p, i, 'prompt'); cvLink(r, c, 'a'); cvLink(i, c, 'b'); } },
  { id: 'redraw', name: 'Describe and redraw', tip: 'Read a picture into words, edit them, and draw it again', build: (x, y) => { const r = cvNew('ref', x, y, {}), d = cvNew('describe', x + 340, y, {}), i = cvNew('image', x + 700, y, {}); cvLink(r, d, 'image'); cvLink(d, i, 'prompt'); } },
];
const cvC = () => { // the episode's canvas in the studio, or the older shared workspace in Classic
  const p = S.project; if (CV.ep) { const cs = p.canvases || (p.canvases = {}); const c = cs[CV.ep] || (cs[CV.ep] = { nodes: [], edges: [], view: { x: 0, y: 0, z: 0.7 }, frames: {} }); if (!c.frames) c.frames = {}; return c; }
  if (!p.canvas) p.canvas = { nodes: [], edges: [], view: { x: 0, y: 0, z: 1 } }; return p.canvas; };
const node = (id) => cvC().nodes.find((n) => n.id === id);
const nid = (k) => k + Math.random().toString(16).slice(2, 10);
const ins = (n, port) => cvC().edges.filter((e) => e.b === n.id && e.bp === port).map((e) => node(e.a)).filter(Boolean);
const firstImage = (sid) => { const m = subjMedia(sid).find((x) => med(x.id) && med(x.id).kind === 'image'); return m ? m.id : null; };
const imgUrl = (id) => { const m = id && med(id); return m && m.file ? '/files/uploads/' + esc(m.file) : null; };
const linesOf = (n) => String(n.data.text || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, MAX_PICS);
const cvOn = () => { const el = $('#cv'); return !!el && el.offsetParent !== null; };
function outOf(n) { // what a step gives to the next one
  if (n.type === 'prompt' || n.type === 'describe' || n.type === 'list') return n.data.text || '';
  if (n.type === 'ref') return n.data.media || (n.data.sid && subj(n.data.sid) ? firstImage(n.data.sid) : null);
  if (n.type === 'image') return n.data.image || null;
  if (n.type === 'panel') { const p = panelOf(n.data.sid, n.data.pid); return (p && p.still) || null; }
  return null;
}
function labelOf(n) { // how a picture is introduced to the image model
  if (n.type === 'ref') { const u = n.data.sid && subj(n.data.sid); return [(u ? u.name : n.title || 'Reference'), n.data.use].filter(Boolean).join('. '); }
  if (n.type === 'panel') { const s = scene(n.data.sid), p = panelOf(n.data.sid, n.data.pid); return `The storyboard frame for ${s ? s.name : 'a scene'}, shot ${s && p ? s.panels.indexOf(p) + 1 : ''}. Match its set, light, wardrobe and faces.`; }
  return (n.title || 'An earlier picture') + '. Use it as a visual reference.';
}
const picsOf = (n) => { const l = ins(n, 'prompt').find((s) => s.type === 'list'); return (l ? Math.max(1, linesOf(l).length) : 1) * (Number(n.data.n) || 1); };

// ---------- saving and undo ----------
const cvSnap = () => JSON.stringify({ nodes: cvC().nodes, edges: cvC().edges, frames: cvC().frames || null });
function cvMark(before) { const s = before || cvSnap(); if (CV.hist[CV.hist.length - 1] !== s) CV.hist.push(s); if (CV.hist.length > 60) CV.hist.shift(); CV.fut = []; }
function cvRestore(s) { const o = JSON.parse(s), c = cvC(); c.nodes = o.nodes; c.edges = o.edges; if (o.frames) c.frames = o.frames; CV.sel = new Set([...CV.sel].filter((id) => node(id))); CV.edge = null; cvMount(); cvSave(); }
function cvUndo() { if (!CV.hist.length) return toast('Nothing to undo.'); CV.fut.push(cvSnap()); cvRestore(CV.hist.pop()); }
function cvRedo() { if (!CV.fut.length) return toast('Nothing to redo.'); CV.hist.push(cvSnap()); cvRestore(CV.fut.pop()); }
const cvHeld = () => [...new Set(CV.hist.concat(CV.fut).join(' ').match(/m_[A-Za-z0-9]+/g) || [])].slice(0, 300); // pictures an undo could bring back are kept
function cvSave(now) { clearTimeout(CV.saveT); const ep = CV.ep, c = cvC(), go = () => { const body = Object.assign({}, c, { held: cvHeld() }); return api('PATCH', '/api/project', ep ? { canvases: { [ep]: body } } : { canvas: body }).catch(showError); }; if (now) return go(); CV.saveT = setTimeout(go, 600); }

// ---------- building ----------
function cvNew(type, x, y, data, title) { const n = { id: nid('n_'), type, x: Math.round(x), y: Math.round(y), title: title || '', data: Object.assign(type === 'note' ? { text: '', w: 240, h: 140 } : {}, data || {}) }; cvC().nodes.push(n); return n; }
function cvLink(a, b, port) { const c = cvC(); if (!MULTI[port]) c.edges = c.edges.filter((x) => !(x.b === b.id && x.bp === port)); if (!c.edges.some((x) => x.a === a.id && x.b === b.id && x.bp === port)) c.edges.push({ id: nid('e_'), a: a.id, b: b.id, bp: port }); }
function cvAdd(type, x, y, data, title) { cvMark(); const n = cvNew(type, x, y, data, title); CV.sel = new Set([n.id]); CV.edge = null; cvMount(); cvSave(); return n; }
function cvCenter() { // the middle of the view, moved along until it does not sit on another step
  const cv = $('#cv').getBoundingClientRect(), v = cvC().view; let x = (cv.width / 2 - v.x) / v.z - 140, y = (cv.height / 2 - v.y) / v.z - 120;
  for (let k = 0; k < 40 && cvC().nodes.some((n) => Math.abs(n.x - x) < 300 && Math.abs(n.y - y) < 220); k++) { x += 320; if (k % 3 === 2) { x -= 960; y += 260; } }
  return [x, y];
}
function cvTemplate(id) {
  const t = CV_TEMPLATES.find((x) => x.id === id); if (!t) return; cvMark(); const before = new Set(cvC().nodes.map((n) => n.id));
  const c = cvC(), v = c.view, cvr = $('#cv').getBoundingClientRect(), x0 = CV.ep ? cvRight() + 200 : c.nodes.length ? Math.max(...c.nodes.map((n) => n.x)) + 420 : 0, y0 = CV.ep ? Math.round((cvr.height / 2 - v.y) / v.z - 200) : c.nodes.length ? Math.min(...c.nodes.map((n) => n.y)) : 0;
  t.build(x0, y0); CV.sel = new Set(c.nodes.filter((n) => !before.has(n.id)).map((n) => n.id)); CV.panel = null; cvMount(); requestAnimationFrame(() => cvFit([...CV.sel])); cvSave();
  toast(`Added "${t.name}". Fill in its references and prompt, then run it.`);
}

// ---------- drawing ----------
const pt = (kind, dir, port) => `<i class="pt ${dir} k-${kind}" ${dir === 'in' ? `data-port="${port}"` : 'data-out="1"'}></i>`;
const imgBox = (url, extra, style) => `<div class="cv-img ${extra || ''}" ${style ? `style="${style}"` : ''}>${url ? `<img src="${url}" alt="" draggable="false"><span class="cv-acts"><a href="${url}" target="_blank" rel="noopener" title="Open full size">${ci('open')}</a><a href="${url}" download title="Download">${ci('dl')}</a></span>` : ''}`;
function bodyHtml(n) {
  const d = n.data, run = CV.running[n.id], err = CV.errors[n.id], e = err ? `<div class="cv-err">${esc(err)}</div>` : '', ar = (d.aspect || S.project.aspectRatio || '9:16').replace(':', '/');
  if (n.type === 'prompt') return `<textarea data-f="text" rows="6" placeholder="Describe the picture: who, what they wear and do, where, the light, the framing.">${esc(d.text || '')}</textarea><div class="cv-foot"><span>${(d.text || '').length} characters</span></div>`;
  if (n.type === 'list') { const k = linesOf(n).length; return `<textarea data-f="text" rows="6" placeholder="One prompt per line. A picture step wired to this makes one picture for each line.">${esc(d.text || '')}</textarea><div class="cv-foot"><span>${k} ${k === 1 ? 'prompt' : 'prompts'}${k >= MAX_PICS ? ' (the most)' : ''}</span></div>`; }
  if (n.type === 'note') return `<textarea data-f="text" style="width:${d.w || 240}px;height:${d.h || 140}px" placeholder="A note">${esc(d.text || '')}</textarea>`;
  if (n.type === 'ref') {
    const list = Object.keys(S.project.subjects).filter((id) => subj(id).named && firstImage(id)).sort((a, b) => subj(a).name.localeCompare(subj(b).name)), url = imgUrl(outOf(n));
    return `<select data-f="sid"><option value="">${d.media ? 'An uploaded picture' : 'Choose from the cast…'}</option>${list.map((id) => `<option value="${id}" ${d.sid === id ? 'selected' : ''}>${esc(subj(id).name)}</option>`).join('')}</select>
      ${imgBox(url, 'sm')}${url ? '' : '<span class="ph">Choose from the cast, upload, or drop a picture here</span>'}</div>
      <div class="cv-foot"><input type="text" data-f="use" value="${esc(d.use || '')}" placeholder="What to use from it, e.g. keep the face only"><button class="cv-link" data-cv="upload">${url ? 'Replace' : 'Upload'}</button></div>`;
  }
  if (n.type === 'image') {
    const url = imgUrl(d.image), hist = d.history || [], m = d.image && med(d.image), k = picsOf(n);
    return `<div class="cv-model">${ci('spark')}<span>${esc(S.config.stillModel || 'Nano Banana')}</span></div>
      ${imgBox(url, run ? 'busy' : '', `aspect-ratio:${ar}`)}${url ? '' : `<span class="ph">${run ? '' : 'Run to make a picture'}</span>`}${run ? `<span class="spin">Drawing${CV.prog[n.id] ? ' ' + CV.prog[n.id] : '…'}</span>` : ''}</div>
      ${hist.length > 1 ? `<div class="cv-hist">${hist.slice().reverse().map((id) => `<button data-cv="hist" data-mid="${id}" class="${id === d.image ? 'on' : ''}" title="Use this one"><img src="${imgUrl(id)}" alt=""></button>`).join('')}</div>` : ''}
      <div class="cv-opts"><label>Shape<select data-f="aspect"><option value="">${esc(S.project.aspectRatio)} (show)</option>${['9:16', '3:4', '1:1', '4:3', '16:9', '21:9'].filter((x) => x !== S.project.aspectRatio).map((x) => `<option ${d.aspect === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>Pictures<select data-f="n">${[1, 2, 3, 4].map((x) => `<option value="${x}" ${Number(d.n || 1) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
      <button class="cv-run" data-cv="run" ${run || !S.config.stills ? 'disabled' : ''}>${ci('play')} ${run ? 'Running…' : `Run model · ${k > 1 ? k + ' × ' : ''}${money(IMG_COST)}`}</button>${m && m.cost ? `<div class="cv-foot"><span>Last picture ${money(m.cost)}</span></div>` : ''}${e}`;
  }
  if (n.type === 'describe') return `<textarea data-f="text" rows="6" placeholder="Run to describe the wired picture in words.">${esc(d.text || '')}</textarea><button class="cv-run" data-cv="run" ${run ? 'disabled' : ''}>${ci('play')} ${run ? 'Describing…' : 'Describe'}</button>${e}`;
  if (n.type === 'compare') {
    const a = ins(n, 'a')[0], b = ins(n, 'b')[0], ua = a && imgUrl(outOf(a)), ub = b && imgUrl(outOf(b)), pos = d.pos == null ? 50 : d.pos;
    return `<div class="cv-cmp" style="aspect-ratio:${ar}">${ua ? `<img src="${ua}" alt="" draggable="false">` : ''}${ub ? `<img class="b" src="${ub}" alt="" draggable="false" style="clip-path:inset(0 0 0 ${pos}%)">` : ''}${ua || ub ? `<i class="ln" style="left:${pos}%"></i>` : '<span class="ph">Wire two pictures into A and B</span>'}<span class="ta">A</span><span class="tb">B</span></div>
      <input type="range" data-f="pos" min="0" max="100" value="${pos}" aria-label="Compare">`;
  }
  if (n.type === 'panel') {
    const withPanels = S.project.scenes.filter((s) => (s.panels || []).length), s = scene(d.sid), p = panelOf(d.sid, d.pid), url = p && imgUrl(p.still), src = ins(n, 'image')[0], srcImg = src && outOf(src);
    return `<select data-f="sid"><option value="">Choose a board…</option>${withPanels.map((x) => `<option value="${x.id}" ${x.id === d.sid ? 'selected' : ''}>${esc(x.name || 'Untitled board')}</option>`).join('')}</select>
      ${s ? `<select data-f="pid">${s.panels.map((q, i) => `<option value="${q.id}" ${q.id === d.pid ? 'selected' : ''}>Shot ${i + 1}${q.approved ? ' ✓' : ''} · ${esc(short(q.action, 40))}</option>`).join('')}</select>` : ''}
      ${p ? `${imgBox(url, `${p.approved ? 'ok' : ''} ${run ? 'busy' : ''}`, `aspect-ratio:${(S.project.aspectRatio || '9:16').replace(':', '/')}`)}${url ? '' : '<span class="ph">No still yet</span>'}${p.approved ? '<span class="tick">✓ Approved</span>' : ''}</div>
      <div class="cv-foot"><span>${esc(short(p.action, 120))}</span></div>
      <div class="cv-row"><button class="cv-btn pri" data-cv="adopt" ${srcImg && srcImg !== p.still && !run ? '' : 'disabled'} title="Puts the wired picture into the storyboard as this shot's still">Use wired picture</button>${p.still ? `<button class="cv-btn ${p.approved ? 'on' : ''}" data-cv="approve">${p.approved ? 'Approved ✓' : 'Approve'}</button>` : ''}</div>` : '<div class="cv-foot"><span>Only boards with shots are listed.</span></div>'}${e}`;
  }
  return '';
}
function nodeHtml(n) {
  const t = NT[n.type], sel = CV.sel.has(n.id);
  return `<div class="cv-n t-${n.type} ${sel ? 'sel' : ''} ${CV.running[n.id] ? 'running' : ''}" data-n="${n.id}" style="left:${n.x}px;top:${n.y}px">
    <div class="cv-h"><span class="ico">${ci(t.icon)}</span><b title="Double-click to rename">${esc(n.title || t.name)}</b><span class="grow"></span><button class="cv-more" data-cv="more" title="More">${ci('more')}</button></div>
    ${t.ins.map(([port, kind, label]) => `<div class="cv-in">${pt(kind, 'in', port)}<span>${label}${MULTI[port] ? ` <em>${ins(n, port).length}</em>` : ''}</span></div>`).join('')}
    <div class="cv-b">${bodyHtml(n)}</div>
    ${t.out ? `<div class="cv-out"><span>${t.out === 'text' ? 'Text' : 'Picture'}</span>${pt(t.out, 'out')}</div>` : ''}</div>`;
}
function panelHtml() {
  const k = CV.panel; if (!k) return '';
  const head = (title) => `<div class="cv-ph"><b>${title}</b><button class="cv-ib" data-cv="panelx" title="Close">${ci('x')}</button></div>`;
  if (k === 'add') return head('Add a step') + `<div class="cv-pl">${Object.entries(NT).map(([t, d]) => `<button data-add="${t}"><span class="ico">${ci(d.icon)}</span><span><b>${d.name}</b><small>${d.tip}</small></span></button>`).join('')}</div><p class="cv-tip">Or press Tab on the canvas, double-click the background, or drag a wire into empty space.</p>`;
  if (k === 'templates') return head('Templates') + `<div class="cv-pl">${CV_TEMPLATES.map((t) => `<button data-cv="tmpl" data-t="${t.id}"><span class="ico">${ci('tmpl')}</span><span><b>${t.name}</b><small>${t.tip}</small></span></button>`).join('')}</div>`;
  if (k === 'find') { const q = (CV.findQ || '').toLowerCase(), hits = cvC().nodes.filter((n) => !q || [n.title, NT[n.type].name, n.data.text].join(' ').toLowerCase().includes(q)).slice(0, 60);
    return head('Find a step') + `<input type="search" id="cv-find" value="${esc(CV.findQ || '')}" placeholder="Search names and text" autocomplete="off"><div class="cv-pl">${hits.map((n) => `<button data-cv="goto" data-id="${n.id}"><span class="ico">${ci(NT[n.type].icon)}</span><span><b>${esc(n.title || NT[n.type].name)}</b><small>${esc(short(n.data.text || (n.type === 'ref' && n.data.sid && subj(n.data.sid) ? subj(n.data.sid).name : ''), 70))}</small></span></button>`).join('') || '<p class="cv-tip">No steps match.</p>'}</div>`; }
  if (k === 'media') { const tab = CV.mediaTab || 'cast', p = S.project;
    const cast = Object.keys(p.subjects).filter((id) => subj(id).named && firstImage(id)).sort((a, b) => subj(a).name.localeCompare(subj(b).name));
    const pics = [...new Set((p.library || []).slice().reverse().concat(p.scenes.flatMap((s) => (s.panels || []).map((x) => x.still))).filter((id) => id && med(id) && med(id).kind === 'image' && med(id).file))].slice(0, 80);
    return head('Cast and pictures') + `<div class="cv-seg"><button class="${tab === 'cast' ? 'on' : ''}" data-cv="mtab" data-t="cast">Cast</button><button class="${tab === 'pics' ? 'on' : ''}" data-cv="mtab" data-t="pics">Pictures</button></div><p class="cv-tip">Drag onto the canvas to add a reference, or onto a picture step to wire it in.</p>
      <div class="cv-mgrid">${tab === 'cast' ? cast.map((id) => `<span draggable="true" data-dsid="${id}" title="${esc(subj(id).name)}"><img src="${imgUrl(firstImage(id))}" alt=""><em>${esc(short(subj(id).name, 22))}</em></span>`).join('') : pics.map((id) => `<span draggable="true" data-dmid="${id}" title="${esc(med(id).name || '')}"><img src="${imgUrl(id)}" alt="" loading="lazy"><em>${esc(short(med(id).name || '', 22))}</em></span>`).join('')}</div>`; }
  return '';
}
function tasksHtml() {
  const list = CV.tasks.slice().reverse().slice(0, 12), busy = CV.tasks.filter((t) => t.status === 'running').length;
  return `<button class="cv-chip" data-cv="tasks">${ci('tasks')} Tasks${busy ? ` <em>${busy}</em>` : ''}</button>${CV.tasksOpen ? `<div class="cv-tasks">${list.map((t) => `<button data-cv="goto" data-id="${t.node}"><i class="${t.status}"></i><span><b>${esc(t.name)}</b><small>${t.status === 'running' ? 'Running' + (CV.prog[t.node] ? ' ' + CV.prog[t.node] : '…') : t.status === 'failed' ? esc(short(t.error || 'Failed', 60)) : `Done${t.cost >= 0.005 ? ' · ' + money(t.cost) : t.cost ? ' · under a cent' : ''}`}</small></span></button>`).join('') || '<p class="cv-tip">Nothing has run yet in this session.</p>'}</div>` : ''}`;
}
function runAllCost() { const steps = cvOrder(); return { steps, pics: steps.filter((n) => n.type === 'image').reduce((k, n) => k + picsOf(n), 0), desc: steps.filter((n) => n.type === 'describe').length }; }
function chromeHtml() {
  const r = runAllCost();
  return `<nav class="cv-dock">${[['add', 'plus', 'Add a step (Tab)'], ['templates', 'tmpl', 'Templates'], ['find', 'search', 'Find a step'], ['media', 'people', 'Cast and pictures']].filter((x) => !CV.ep || x[0] !== 'media').map(([k, i, t]) => `<button class="${CV.panel === k ? 'on' : ''}" data-cv="panel" data-k="${k}" title="${t}">${ci(i)}</button>`).join('')}<span class="grow"></span><button class="${CV.help ? 'on' : ''}" data-cv="help" title="Shortcuts">${ci('help')}</button></nav>
    <aside class="cv-panel" id="cv-panel" ${CV.panel ? '' : 'hidden'}>${panelHtml()}</aside>
    <div class="cv-tr" id="cv-tr">${tasksHtml()}<button class="cv-chip pri" data-cv="runall" ${r.steps.length && !Object.keys(CV.running).length ? '' : 'disabled'} title="Runs every picture and describe step, in wiring order, after you confirm">${ci('play')} Run all${r.pics ? ' · ' + money(r.pics * IMG_COST) : ''}</button></div>
    <div class="cv-bar"><button class="${CV.tool === 'select' ? 'on' : ''}" data-cv="tool" data-t="select" title="Select (V)">${ci('cursor')}</button><button class="${CV.tool === 'hand' ? 'on' : ''}" data-cv="tool" data-t="hand" title="Pan (H)">${ci('hand')}</button><button data-add="note" title="Add a note">${ci('note')}</button><i></i>
      <button data-cv="undo" ${CV.hist.length ? '' : 'disabled'} title="Undo (Ctrl+Z)">${ci('undo')}</button><button data-cv="redo" ${CV.fut.length ? '' : 'disabled'} title="Redo (Ctrl+Shift+Z)">${ci('redo')}</button><i></i>
      <button data-cv="zout" title="Zoom out">−</button><button class="pct" data-cv="z100" id="cv-zoom" title="Back to 100%"></button><button data-cv="zin" title="Zoom in">+</button><button data-cv="fit" title="Fit (F)">${ci('fit')}</button><button data-cv="tidy" title="Tidy: line the steps up in columns by wiring order (the selected ones, or all)">${ci('tidy')}</button><button class="${CV.mini ? 'on' : ''}" data-cv="mini" title="Minimap">${ci('map')}</button></div>
    ${CV.ep && typeof cvEpChrome === 'function' ? cvEpChrome() : ''}
    <canvas class="cv-minimap" id="cv-minimap" width="200" height="130" ${CV.mini ? '' : 'hidden'}></canvas>
    ${CV.help ? `<div class="cv-help"><b>Shortcuts</b><p><kbd>Tab</kbd> add a step · <kbd>F</kbd> fit · <kbd>T</kbd> tidy · <kbd>V</kbd> select · <kbd>H</kbd> pan</p><p><kbd>Ctrl</kbd>+<kbd>Z</kbd> undo · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> redo</p><p><kbd>Ctrl</kbd>+<kbd>C</kbd> / <kbd>X</kbd> / <kbd>V</kbd> / <kbd>D</kbd> copy, cut, paste, duplicate · <kbd>Delete</kbd> remove</p><p>Shift-click to select several; Shift-drag the background to box-select. Drag a step's header to move it.</p><p>Drag from a right-hand dot to a left-hand dot to wire two steps; drop a wire on empty space for steps that take it. Double-click a wire to remove it.</p><p>Scroll to pan, Ctrl+scroll or pinch to zoom.</p></div>` : ''}`;
}
function cvMount() {
  const el = $('#cv'); if (!el) return; const key = CV.ep ? 'ep' + CV.ep : 'ws';
  if (CV.key !== key) { CV.key = key; CV.hist = []; CV.fut = []; CV.sel = new Set(); CV.edge = null; CV.panel = null; } // undo is per canvas
  const c = cvC(), frames = CV.ep && typeof cvFramesHtml === 'function' ? cvFramesHtml() : '';
  el.classList.toggle('hand', CV.tool === 'hand');
  el.innerHTML = `<div class="cv-world" id="cv-world">${frames}<svg class="cv-wires" id="cv-wires"></svg>${c.nodes.map(nodeHtml).join('')}</div><div class="cv-marquee" id="cv-marquee" hidden></div>${chromeHtml()}`;
  cvView(); if (CV.ep) cvPlaceFrames(); requestAnimationFrame(() => { cvWires(); cvMini(); });
  if (!c.nodes.length && !CV.ep) cvStarter();
}
function cvPlaceFrames() { // a board with no saved place goes under the one before it
  const c = cvC(); let y = 0, moved = false;
  $$('#cv-world .cv-frame').forEach((el) => { const id = el.dataset.frame; let xy = c.frames[id]; if (!xy) { xy = c.frames[id] = [0, y]; moved = true; el.style.left = xy[0] + 'px'; el.style.top = xy[1] + 'px'; } y = Math.max(y, xy[1] + el.offsetHeight + 80); });
  if (moved) cvSave();
}
const frameBoxes = () => $$('#cv-world .cv-frame').map((el) => { const xy = cvC().frames[el.dataset.frame] || [0, 0]; return [xy[0], xy[1], el.offsetWidth, el.offsetHeight]; });
function cvRight() { const b = cvC().nodes.map(boxOf).concat(frameBoxes()); return b.length ? Math.max(...b.map((x) => x[0] + x[2])) : 0; }
function cvFocusFrame(id, smooth) { const el = $(`#cv-world .cv-frame[data-frame="${id}"]`), xy = cvC().frames[id]; if (!el || !xy) return; const cv = $('#cv').getBoundingClientRect(), v = cvC().view;
  const z = Math.max(0.25, Math.min(1, (cv.width - 140) / el.offsetWidth, (cv.height - 120) / el.offsetHeight)); v.z = Math.round(z * 100) / 100; v.x = Math.round(70 + (cv.width - 70 - el.offsetWidth * v.z) / 2 - xy[0] * v.z); v.y = Math.round(Math.max(70, (cv.height - el.offsetHeight * v.z) / 2) - xy[1] * v.z);
  const w = $('#cv-world'); if (smooth && w) { w.classList.add('glide'); setTimeout(() => w.classList.remove('glide'), 320); } cvView(); cvWires(); cvSave(); }
function cvChrome() { // the dock, panels and bars, without touching the steps
  const el = $('#cv'); if (!el) return; const keep = $('#cv-find') && document.activeElement === $('#cv-find');
  el.querySelectorAll('.cv-dock,.cv-panel,.cv-tr,.cv-bar,.cv-minimap,.cv-help,.cv-ep').forEach((x) => x.remove()); el.insertAdjacentHTML('beforeend', chromeHtml()); cvView(); cvMini();
  if (keep) { const f = $('#cv-find'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
}
function cvView() { const v = cvC().view, w = $('#cv-world'); if (!w) return; w.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`; const cv = $('#cv'); if (cv) cv.style.backgroundPosition = `${v.x}px ${v.y}px`, cv.style.backgroundSize = `${22 * v.z}px ${22 * v.z}px`; const z = $('#cv-zoom'); if (z) z.textContent = Math.round(v.z * 100) + '%'; cvMini(); }
function portXY(el) { const cv = $('#cv').getBoundingClientRect(), r = el.getBoundingClientRect(), v = cvC().view; return [(r.left + r.width / 2 - cv.left - v.x) / v.z, (r.top + r.height / 2 - cv.top - v.y) / v.z]; }
const curve = (a, b) => { const dx = Math.max(50, Math.abs(b[0] - a[0]) / 2); return `M${a[0]},${a[1]} C${a[0] + dx},${a[1]} ${b[0] - dx},${b[1]} ${b[0]},${b[1]}`; };
function cvWires() {
  const svg = $('#cv-wires'); if (!svg) return; let h = '';
  for (const e of cvC().edges) {
    const a = $(`#cv-world .cv-n[data-n="${e.a}"] .pt.out`), b = $(`#cv-world .cv-n[data-n="${e.b}"] .pt.in[data-port="${e.bp}"]`); if (!a || !b) continue;
    const d = curve(portXY(a), portXY(b)), kind = NT[node(e.a).type].out, on = CV.edge === e.id || CV.sel.has(e.a) || CV.sel.has(e.b);
    h += `<path class="hit" d="${d}" data-e="${e.id}"/><path class="w k-${kind} ${on ? 'on' : ''} ${CV.edge === e.id ? 'pick' : ''}" d="${d}"/>`;
  }
  if (CV.wire && CV.wire.to) h += `<path class="w temp k-${CV.wire.kind}" d="${curve(CV.wire.from, CV.wire.to)}"/>`;
  svg.innerHTML = h;
}
function cvRedraw(n) { const el = $(`#cv-world .cv-n[data-n="${n.id}"]`); if (!el) return cvMount(); const a = document.activeElement; if (a && el.contains(a) && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)) return; el.outerHTML = nodeHtml(n); cvWires(); }
function cvSelRender() { $$('#cv-world .cv-n').forEach((x) => x.classList.toggle('sel', CV.sel.has(x.dataset.n))); cvWires(); cvMini(); }
function cvStarter() { // a first chain so the canvas is not blank
  const [x, y] = cvCenter(), a = cvNew('prompt', x - 320, y - 40, { text: '' }), b = cvNew('image', x + 40, y - 120, {}); cvLink(a, b, 'prompt'); cvMount(); cvSave();
}
function boxOf(n) { const el = $(`#cv-world .cv-n[data-n="${n.id}"]`); return [n.x, n.y, el ? el.offsetWidth : 280, el ? el.offsetHeight : 200]; }
function cvFit(only) {
  const c = cvC(), boxes = (only && only.length ? only.map(node).filter(Boolean) : c.nodes).map(boxOf).concat(only && only.length ? [] : frameBoxes()); if (!boxes.length) return; const cv = $('#cv').getBoundingClientRect();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  boxes.forEach(([x, y, w, h]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); });
  const z = Math.max(0.15, Math.min(1.1, Math.min((cv.width - 160) / (x1 - x0), (cv.height - 160) / (y1 - y0))));
  c.view = { x: Math.round(40 + (cv.width - 40 - (x1 - x0) * z) / 2 - x0 * z), y: Math.round((cv.height - (y1 - y0) * z) / 2 - y0 * z), z: Math.round(z * 100) / 100 }; cvView(); cvWires(); cvSave();
}
function cvFocus(id) { const n = node(id); if (!n) return; const cv = $('#cv').getBoundingClientRect(), v = cvC().view, [, , w, h] = boxOf(n); v.x = Math.round(cv.width / 2 - (n.x + w / 2) * v.z); v.y = Math.round(cv.height / 2 - (n.y + h / 2) * v.z); CV.sel = new Set([id]); cvView(); cvSelRender(); cvSave(); }
function cvZoom(f, sx, sy) { const v = cvC().view, cv = $('#cv').getBoundingClientRect(); sx = sx == null ? cv.width / 2 : sx; sy = sy == null ? cv.height / 2 : sy; const z = Math.max(0.15, Math.min(2.5, v.z * f)), wx = (sx - v.x) / v.z, wy = (sy - v.y) / v.z; v.x = sx - wx * z; v.y = sy - wy * z; v.z = Math.round(z * 100) / 100; cvView(); cvWires(); cvSave(); }
function cvMini() {
  const m = $('#cv-minimap'); if (!m || !CV.mini) return; cancelAnimationFrame(CV.miniRaf);
  CV.miniRaf = requestAnimationFrame(() => {
    const g = m.getContext('2d'), c = cvC(), v = c.view, cv = $('#cv').getBoundingClientRect(), view = [-v.x / v.z, -v.y / v.z, cv.width / v.z, cv.height / v.z];
    const boxes = c.nodes.map(boxOf), fb = frameBoxes(), all = boxes.concat(fb, [view]); let x0 = Math.min(...all.map((b) => b[0])), y0 = Math.min(...all.map((b) => b[1])), x1 = Math.max(...all.map((b) => b[0] + b[2])), y1 = Math.max(...all.map((b) => b[1] + b[3]));
    const pad = 40; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; const s = Math.min(m.width / (x1 - x0), m.height / (y1 - y0)), ox = (m.width - (x1 - x0) * s) / 2, oy = (m.height - (y1 - y0) * s) / 2;
    CV.miniMap = { x0, y0, s, ox, oy };
    g.clearRect(0, 0, m.width, m.height);
    fb.forEach((b) => { g.fillStyle = '#2b3550'; g.fillRect(ox + (b[0] - x0) * s, oy + (b[1] - y0) * s, Math.max(2, b[2] * s), Math.max(2, b[3] * s)); });
    c.nodes.forEach((n, i) => { const b = boxes[i]; g.fillStyle = CV.sel.has(n.id) ? '#b4c5ff' : n.type === 'image' ? '#5a6ea8' : '#4a4d57'; g.fillRect(ox + (b[0] - x0) * s, oy + (b[1] - y0) * s, Math.max(2, b[2] * s), Math.max(2, b[3] * s)); });
    g.strokeStyle = '#89ceff'; g.lineWidth = 1.5; g.strokeRect(ox + (view[0] - x0) * s, oy + (view[1] - y0) * s, view[2] * s, view[3] * s);
  });
}
function cvTidy() { // each wired group on its own, side by side; inside a group, columns by wiring depth
  const c = cvC(), list = (CV.sel.size > 1 ? c.nodes.filter((n) => CV.sel.has(n.id)) : c.nodes); if (!list.length) return; cvMark();
  const ids = new Set(list.map((n) => n.id)), edges = c.edges.filter((e) => ids.has(e.a) && ids.has(e.b)), group = {};
  const find = (k) => (group[k] === k ? k : (group[k] = find(group[k]))); list.forEach((n) => { group[n.id] = n.id; }); edges.forEach((e) => { group[find(e.a)] = find(e.b); });
  const groups = {}; list.forEach((n) => { (groups[find(n.id)] = groups[find(n.id)] || []).push(n); });
  const depth = {}, d = (n, path) => { if (depth[n.id] != null) return depth[n.id]; if (path.has(n.id)) return 0; path.add(n.id); let k = 0; edges.filter((e) => e.b === n.id).forEach((e) => { k = Math.max(k, d(node(e.a), path) + 1); }); path.delete(n.id); return (depth[n.id] = k); };
  list.forEach((n) => d(n, new Set()));
  const y0 = Math.min(...list.map((n) => n.y)); let x = Math.min(...list.map((n) => n.x));
  Object.values(groups).sort((a, b) => Math.min(...a.map((n) => n.y)) - Math.min(...b.map((n) => n.y)) || Math.min(...a.map((n) => n.x)) - Math.min(...b.map((n) => n.x))).forEach((g) => {
    const cols = {}; g.forEach((n) => { (cols[depth[n.id]] = cols[depth[n.id]] || []).push(n); });
    Object.keys(cols).map(Number).sort((a, b) => a - b).forEach((k) => { let y = y0, w = 0; cols[k].sort((a, b) => a.y - b.y || a.x - b.x).forEach((n) => { const [, , bw, bh] = boxOf(n); n.x = x; n.y = y; y += bh + 40; w = Math.max(w, bw); }); x += w + 110; });
    x += 140; });
  cvMount(); requestAnimationFrame(() => cvFit(list.map((n) => n.id))); cvSave();
}
function cvDelete() {
  const c = cvC(); if (!CV.sel.size && !CV.edge) return; cvMark();
  if (CV.edge) c.edges = c.edges.filter((e) => e.id !== CV.edge);
  if (CV.sel.size) { c.nodes = c.nodes.filter((n) => !CV.sel.has(n.id)); c.edges = c.edges.filter((e) => !CV.sel.has(e.a) && !CV.sel.has(e.b)); }
  CV.sel = new Set(); CV.edge = null; cvMount(); cvSave();
}
function cvCopy(cut) {
  const c = cvC(), ids = CV.sel; if (!ids.size) return;
  CV.clip = { nodes: c.nodes.filter((n) => ids.has(n.id)).map((n) => JSON.parse(JSON.stringify(n))), edges: c.edges.filter((e) => ids.has(e.a) && ids.has(e.b)).map((e) => Object.assign({}, e)) }; CV.pastes = 0;
  if (cut) cvDelete(); else toast(`Copied ${plural(CV.clip.nodes.length, 'step')}.`);
}
function cvPaste(clip) {
  clip = clip || CV.clip; if (!clip || !clip.nodes.length) return; cvMark(); CV.pastes++; const map = {}, off = 40 * CV.pastes, c = cvC();
  clip.nodes.forEach((n) => { const m = JSON.parse(JSON.stringify(n)); m.id = nid('n_'); map[n.id] = m.id; m.x += off; m.y += off; c.nodes.push(m); });
  clip.edges.forEach((e) => c.edges.push({ id: nid('e_'), a: map[e.a], b: map[e.b], bp: e.bp }));
  CV.sel = new Set(Object.values(map)); CV.edge = null; cvMount(); cvSave();
}
function cvDuplicate() { const c = cvC(), ids = CV.sel; if (!ids.size) return; const clip = { nodes: c.nodes.filter((n) => ids.has(n.id)), edges: c.edges.filter((e) => ids.has(e.a) && ids.has(e.b)) }; const keep = CV.pastes; CV.pastes = 0; cvPaste(clip); CV.pastes = keep; }

// ---------- menus: add a step here, or a step that takes this wire ----------
function cvMenu(sx, sy, opts) {
  cvMenuClose(); const cv = $('#cv'), r = cv.getBoundingClientRect(), v = cvC().view; opts = opts || {};
  const wx = (sx - r.left - v.x) / v.z, wy = (sy - r.top - v.y) / v.z;
  const types = Object.keys(NT).filter((t) => !opts.wire || NT[t].ins.some((x) => x[1] === opts.wire.kind));
  const m = document.createElement('div'); m.className = 'cv-menu'; m.style.left = Math.min(sx - r.left, r.width - 250) + 'px'; m.style.top = Math.min(sy - r.top, r.height - 330) + 'px';
  m.innerHTML = `<input type="search" placeholder="${opts.wire ? 'Steps that take this ' + (opts.wire.kind === 'text' ? 'text' : 'picture') : 'Add a step'}" autocomplete="off"><div class="cv-ml">${types.map((t) => `<button data-madd="${t}">${ci(NT[t].icon)}<span>${NT[t].name}</span></button>`).join('')}</div>`;
  cv.appendChild(m); CV.menu = { el: m, at: [wx, wy], wire: opts.wire }; const q = m.querySelector('input'); q.focus();
  q.oninput = () => { const s = q.value.toLowerCase(); m.querySelectorAll('[data-madd]').forEach((b) => { b.hidden = !NT[b.dataset.madd].name.toLowerCase().includes(s); }); };
  q.onkeydown = (e) => { if (e.key === 'Enter') { const b = [...m.querySelectorAll('[data-madd]')].find((x) => !x.hidden); if (b) b.click(); } if (e.key === 'Escape') cvMenuClose(); e.stopPropagation(); };
}
function cvMenuClose() { if (CV.menu) { CV.menu.el.remove(); CV.menu = null; } }
function cvMenuPick(type) {
  const M = CV.menu; if (!M) return; cvMenuClose(); cvMark(); const n = cvNew(type, M.at[0], M.at[1] - 40, {});
  if (M.wire) { const a = node(M.wire.a), port = NT[type].ins.find((x) => x[1] === M.wire.kind); if (a && port) cvLink(a, n, port[0]); }
  CV.sel = new Set([n.id]); cvMount(); cvSave();
}
function cvNodeMenu(n, btn) {
  cvMenuClose(); const cv = $('#cv'), r = cv.getBoundingClientRect(), b = btn.getBoundingClientRect(), m = document.createElement('div'); m.className = 'cv-menu small';
  m.style.left = Math.min(b.right - r.left - 170, r.width - 180) + 'px'; m.style.top = (b.bottom - r.top + 4) + 'px';
  m.innerHTML = `<div class="cv-ml">${n.type === 'image' || n.type === 'describe' ? `<button data-nact="run" data-id="${n.id}">${ci('play')}<span>Run</span></button>` : ''}<button data-nact="rename" data-id="${n.id}">${ci('text')}<span>Rename</span></button><button data-nact="dup" data-id="${n.id}">${ci('tmpl')}<span>Duplicate</span><kbd>Ctrl D</kbd></button><button data-nact="del" data-id="${n.id}">${ci('x')}<span>Delete</span><kbd>Del</kbd></button></div>`;
  cv.appendChild(m); CV.menu = { el: m };
}
function cvRename(n) {
  const b = $(`#cv-world .cv-n[data-n="${n.id}"] .cv-h b`); if (!b) return; const inp = document.createElement('input'); inp.className = 'cv-rename'; inp.value = n.title || NT[n.type].name; b.replaceWith(inp); inp.focus(); inp.select();
  const done = (ok) => { if (inp._done) return; inp._done = true; const v = inp.value.trim(); if (ok && v !== (n.title || NT[n.type].name)) { cvMark(); n.title = v === NT[n.type].name ? '' : v.slice(0, 80); cvSave(); } cvRedraw(n); };
  inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); }; inp.onblur = () => done(true);
}

// ---------- running steps ----------
function cvOrder() { // picture and describe steps, each after the steps it takes from
  const c = cvC(), seen = new Set(), out = [], visit = (n, path) => { if (seen.has(n.id) || path.has(n.id)) return; path.add(n.id); c.edges.filter((e) => e.b === n.id).forEach((e) => { const a = node(e.a); if (a) visit(a, path); }); path.delete(n.id); seen.add(n.id); out.push(n); };
  c.nodes.forEach((n) => visit(n, new Set())); return out.filter((n) => n.type === 'image' || n.type === 'describe');
}
function cvTask(n) { const t = { id: nid('t_'), node: n.id, name: n.title || NT[n.type].name, status: 'running', cost: 0, at: Date.now() }; CV.tasks.push(t); if (CV.tasks.length > 40) CV.tasks.shift(); return t; }
async function cvRun(n, seen) {
  seen = seen || new Set(); if (seen.has(n.id)) throw new Error('These steps are wired in a loop.'); seen.add(n.id);
  if (CV.running[n.id]) return; CV.running[n.id] = true; delete CV.errors[n.id]; const tk = cvTask(n); cvRedraw(n); cvChrome();
  try {
    await flush();
    if (n.type === 'image') {
      const texts = [], lists = []; for (const s of ins(n, 'prompt')) { if (s.type === 'describe' && !s.data.text) await cvRun(s, seen); if (s.type === 'list') lists.push(linesOf(s)); else texts.push(outOf(s)); }
      const images = []; for (const s of ins(n, 'refs')) { if (s.type === 'image' && !s.data.image) await cvRun(s, seen); const id = outOf(s); if (id) images.push({ media: id, label: labelOf(s) }); }
      const lines = lists.length && lists[0].length ? lists[0] : [''], reps = Number(n.data.n) || 1, total = lines.length * reps; if (total > MAX_PICS) throw new Error(`That is ${total} pictures in one run; the most is ${MAX_PICS}. Shorten the list or lower Pictures.`);
      const made = []; let k = 0;
      for (const line of lines) for (let j = 0; j < reps; j++) {
        CV.prog[n.id] = total > 1 ? `${++k} of ${total}` : ''; cvRedraw(n); cvChrome();
        const r = await api('POST', '/api/canvas/image', { prompt: texts.concat(line).filter(Boolean).join('\n\n'), images, aspect: n.data.aspect || S.project.aspectRatio });
        S.project.media[r.id] = r.media; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); tk.cost += r.cost || 0; made.push(r.id);
        cvMark(); n.data.image = r.id; n.data.history = (n.data.history || []).concat(r.id).slice(-MAX_PICS); cvSave();
      }
    } else if (n.type === 'describe') {
      const s = ins(n, 'image')[0]; if (!s) throw new Error('Wire a picture into this step first.'); if (s.type === 'image' && !s.data.image) await cvRun(s, seen);
      const r = await api('POST', '/api/canvas/describe', { media: outOf(s) }); cvMark(); n.data.text = r.text; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4); tk.cost += r.cost || 0;
    }
    tk.status = 'done'; cvSave(true);
  } catch (e) { CV.errors[n.id] = e.message; tk.status = 'failed'; tk.error = e.message; throw e; }
  finally { delete CV.running[n.id]; delete CV.prog[n.id]; cvRedraw(n); for (const e of cvC().edges.filter((x) => x.a === n.id)) { const m = node(e.b); if (m) cvRedraw(m); } cvChrome(); }
}
async function cvRunAll() {
  const { steps, pics, desc } = runAllCost(); if (!steps.length) return toast('Add a Nano Banana or Describe step first.');
  const ok = await ask(`<h2>Run all steps</h2><p>${plural(pics, 'picture')} with Nano Banana, about ${money(pics * IMG_COST)}${desc ? `, and ${plural(desc, 'description')} (a cent or two each)` : ''}. Steps run one after another, each after the steps wired into it. Pictures already made are kept in each step's history.</p>`, 'Run all');
  if (!ok) return;
  for (const n of steps) { if (!node(n.id)) continue; try { await cvRun(n); } catch (e) { showError(e); break; } }
}
async function cvAdopt(n) {
  const s = ins(n, 'image')[0], media = s && outOf(s); if (!media) return;
  const r = await api('POST', `/api/scenes/${n.data.sid}/panels/${n.data.pid}/adopt`, { media }), p = panelOf(n.data.sid, n.data.pid);
  if (p) Object.assign(p, { still: r.panel.still, stills: r.panel.stills, approved: r.panel.approved }); cvRedraw(n); toast("That picture is now the shot's still. Approve it here or on the board.");
}
// "Open on canvas": a shot's still recipe laid out as steps, to change and run again
async function cvOpenPanel(sid, pid) {
  const r = await api('GET', `/api/scenes/${sid}/panels/${pid}/recipe`), c = cvC(); cvMark();
  const fr = CV.ep && c.frames && c.frames[sid], x0 = CV.ep ? cvRight() + 200 : c.nodes.length ? Math.max(...c.nodes.map((n) => n.x)) + 480 : 0, y0 = fr ? fr[1] : c.nodes.length ? Math.min(...c.nodes.map((n) => n.y)) : 0, before = new Set(c.nodes.map((n) => n.id));
  const refs = r.refs.map((x, i) => cvNew('ref', x0, y0 + i * 400, { sid: x.sid, use: x.use }));
  if (r.prev) refs.push(cvNew('ref', x0, y0 + refs.length * 400, { media: r.prev, use: 'The approved frame just before this one. Match its set, light, wardrobe and faces exactly; only the camera and the action change.' }, 'Previous frame'));
  const pr = cvNew('prompt', x0 + 320, y0, { text: r.prompt }), im = cvNew('image', x0 + 700, y0, {}), pn = cvNew('panel', x0 + 1080, y0, { sid, pid });
  refs.forEach((a) => cvLink(a, im, 'refs')); cvLink(pr, im, 'prompt'); cvLink(im, pn, 'image');
  CV.sel = new Set(c.nodes.filter((n) => !before.has(n.id)).map((n) => n.id)); cvMount(); requestAnimationFrame(() => cvFit([...CV.sel])); cvSave(true);
}

// ---------- pointer ----------
const onChrome = (t) => t.closest('.cv-dock,.cv-panel,.cv-tr,.cv-bar,.cv-minimap,.cv-menu,.cv-help,.cv-ep');
const toWorld = (cx, cy) => { const r = $('#cv').getBoundingClientRect(), v = cvC().view; return [(cx - r.left - v.x) / v.z, (cy - r.top - v.y) / v.z]; };
document.addEventListener('pointerdown', (e) => {
  const cv = e.target.closest('#cv'); if (!cv || e.button !== 0) return; const v = cvC().view;
  if (CV.menu && !e.target.closest('.cv-menu')) cvMenuClose();
  if (e.target.closest('.cv-minimap')) { const m = CV.miniMap, r = e.target.getBoundingClientRect(), cvr = cv.getBoundingClientRect(); if (!m) return; const wx = m.x0 + (e.clientX - r.left - m.ox) / m.s, wy = m.y0 + (e.clientY - r.top - m.oy) / m.s; v.x = Math.round(cvr.width / 2 - wx * v.z); v.y = Math.round(cvr.height / 2 - wy * v.z); cvView(); cvWires(); cvSave(); return; }
  if (onChrome(e.target)) return;
  const fout = e.target.closest('.fr-out'); if (fout) { CV.wire = { shot: { sid: fout.dataset.sid, pid: fout.dataset.pid }, kind: 'image', from: portXY(fout), to: null }; e.preventDefault(); return; }
  const fr = e.target.closest('.cv-frame'); if (fr && CV.tool !== 'hand') { // a board: its controls work as on the board; its header moves it
    if (e.target.closest('.bx-h') && !e.target.closest('button,a,input,textarea,select')) { const xy = cvC().frames[fr.dataset.frame] || [0, 0]; CV.drag = { kind: 'frame', id: fr.dataset.frame, el: fr, sx: e.clientX, sy: e.clientY, x: xy[0], y: xy[1], before: cvSnap(), moved: false }; e.preventDefault(); }
    return; }
  const out = e.target.closest('.pt.out'); if (out) { const n = node(out.closest('.cv-n').dataset.n); CV.wire = { a: n.id, kind: NT[n.type].out, from: portXY(out), to: null }; e.preventDefault(); return; }
  const control = e.target.closest('button,a,input,textarea,select,.cv-hist');
  if (CV.tool === 'hand' && !control) { CV.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, x: v.x, y: v.y }; cv.classList.add('panning'); e.preventDefault(); return; }
  const hit = e.target.closest('path.hit'); if (hit) { CV.edge = hit.dataset.e; CV.sel = new Set(); cvSelRender(); return; }
  const nd = e.target.closest('.cv-n');
  if (nd) {
    const id = nd.dataset.n; CV.edge = null;
    if (e.shiftKey) { if (CV.sel.has(id)) CV.sel.delete(id); else CV.sel.add(id); } else if (!CV.sel.has(id)) CV.sel = new Set([id]);
    cvSelRender();
    if (e.target.closest('.cv-h') && !control) { const start = {}; CV.sel.forEach((k) => { const n = node(k); if (n) start[k] = [n.x, n.y]; }); CV.drag = { kind: 'move', sx: e.clientX, sy: e.clientY, start, before: cvSnap(), moved: false }; e.preventDefault(); }
    return;
  }
  if (e.shiftKey) { CV.drag = { kind: 'box', sx: e.clientX, sy: e.clientY, add: new Set(CV.sel) }; e.preventDefault(); return; }
  CV.sel = new Set(); CV.edge = null; cvSelRender();
  CV.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, x: v.x, y: v.y }; cv.classList.add('panning');
});
document.addEventListener('pointermove', (e) => {
  if (!S || !cvOn()) return; const v = cvC().view; CV.mouse = [e.clientX, e.clientY];
  if (CV.wire) { CV.wire.to = toWorld(e.clientX, e.clientY); cvWires(); return; }
  const d = CV.drag; if (!d) return;
  if (d.kind === 'pan') { v.x = d.x + e.clientX - d.sx; v.y = d.y + e.clientY - d.sy; cvView(); }
  else if (d.kind === 'frame') { const dx = (e.clientX - d.sx) / v.z, dy = (e.clientY - d.sy) / v.z; if (Math.abs(dx) + Math.abs(dy) > 1) d.moved = true; const xy = [Math.round(d.x + dx), Math.round(d.y + dy)]; cvC().frames[d.id] = xy; d.el.style.left = xy[0] + 'px'; d.el.style.top = xy[1] + 'px'; cvMini(); }
  else if (d.kind === 'move') { const dx = (e.clientX - d.sx) / v.z, dy = (e.clientY - d.sy) / v.z; if (Math.abs(dx) + Math.abs(dy) > 1) d.moved = true; for (const [k, [x, y]] of Object.entries(d.start)) { const n = node(k), el = $(`#cv-world .cv-n[data-n="${k}"]`); if (!n || !el) continue; n.x = Math.round(x + dx); n.y = Math.round(y + dy); el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; } cvWires(); }
  else if (d.kind === 'box') { const r = $('#cv').getBoundingClientRect(), m = $('#cv-marquee'), x = Math.min(d.sx, e.clientX), y = Math.min(d.sy, e.clientY); m.hidden = false; Object.assign(m.style, { left: x - r.left + 'px', top: y - r.top + 'px', width: Math.abs(e.clientX - d.sx) + 'px', height: Math.abs(e.clientY - d.sy) + 'px' });
    const [ax, ay] = toWorld(Math.min(d.sx, e.clientX), Math.min(d.sy, e.clientY)), [bx, by] = toWorld(Math.max(d.sx, e.clientX), Math.max(d.sy, e.clientY));
    CV.sel = new Set(d.add); cvC().nodes.forEach((n) => { const [x0, y0, w, h] = boxOf(n); if (x0 < bx && x0 + w > ax && y0 < by && y0 + h > ay) CV.sel.add(n.id); }); cvSelRender(); }
});
document.addEventListener('pointerup', (e) => {
  if (CV.wire) {
    const w = CV.wire; CV.wire = null; const at = document.elementFromPoint(e.clientX, e.clientY);
    if (w.shot) { cvFromShot(w.shot, at, e.clientX, e.clientY); cvWires(); return; }
    const shotEl = at && at.closest('.cv-frame [data-pid]'); if (shotEl) { const media = outOf(node(w.a)), sid = shotEl.closest('[data-board]').dataset.board; cvWires(); if (w.kind !== 'image') return toast('A shot takes a picture: wire a Reference, a Nano Banana step or another shot into it.'); if (!media) return toast('That step has no picture yet. Run it first.'); if (typeof cvToShot === 'function') cvToShot(sid, shotEl.dataset.pid, media); return; }
    let inp = at && at.closest('.pt.in');
    if (!inp && at && at.closest('#cv .cv-n')) { const t = node(at.closest('.cv-n').dataset.n), sp = t && NT[t.type].ins.find((x) => x[1] === w.kind); if (sp) inp = at.closest('.cv-n').querySelector(`.pt.in[data-port="${sp[0]}"]`); } // dropped on the step itself: its first input that takes this kind
    if (inp) { const b = node(inp.closest('.cv-n').dataset.n), port = inp.dataset.port, spec = NT[b.type].ins.find((x) => x[0] === port);
      if (b.id !== w.a && spec && spec[1] === w.kind) { cvMark(); cvLink(node(w.a), b, port); cvRedraw(b); cvSave(); cvChrome(); }
      else if (spec) toast(spec[1] === 'text' ? 'That input takes text: wire a Prompt, a Prompt list or a Describe step into it.' : 'That input takes a picture: wire a Reference, a Nano Banana step or a shot into it.'); }
    else if (at && at.closest('#cv') && !at.closest('.cv-n,.cv-frame') && !onChrome(at)) cvMenu(e.clientX, e.clientY, { wire: { a: w.a, kind: w.kind } }); // dropped on empty space: steps that take it
    cvWires(); return;
  }
  if (CV.drag) { const d = CV.drag; CV.drag = null; const cv = $('#cv'); if (cv) cv.classList.remove('panning'); const m = $('#cv-marquee'); if (m) m.hidden = true;
    if ((d.kind === 'move' || d.kind === 'frame') && d.moved) { cvMark(d.before); cvSave(); cvChrome(); } else if (d.kind === 'pan') cvSave(); }
});
document.addEventListener('wheel', (e) => {
  const cv = e.target.closest && e.target.closest('#cv'); if (!cv || e.target.closest('textarea,select,.cv-hist,.cv-panel,.cv-menu,.cv-tasks,.lb-script')) return; e.preventDefault();
  const v = cvC().view, r = cv.getBoundingClientRect();
  if (e.ctrlKey || e.metaKey) cvZoom(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
  else { v.x -= e.deltaX; v.y -= e.deltaY; cvView(); cvSave(); }
}, { passive: false });
document.addEventListener('dblclick', (e) => {
  const cv = e.target.closest('#cv'); if (!cv || onChrome(e.target)) return;
  const hit = e.target.closest('path.hit'); if (hit) { cvMark(); cvC().edges = cvC().edges.filter((x) => x.id !== hit.dataset.e); CV.edge = null; cvMount(); cvSave(); return; }
  const title = e.target.closest('.cv-h b'); if (title) return cvRename(node(title.closest('.cv-n').dataset.n));
  if (e.target.closest('.cv-n,.cv-frame')) return; cvMenu(e.clientX, e.clientY);
});

// ---------- keys ----------
document.addEventListener('keydown', (e) => {
  if (!S || !cvOn() || e.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (k === 'escape') { cvMenuClose(); CV.sel = new Set(); CV.edge = null; cvSelRender(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && (CV.sel.size || CV.edge)) { e.preventDefault(); return cvDelete(); }
  if (mod && k === 'z') { e.preventDefault(); return e.shiftKey ? cvRedo() : cvUndo(); }
  if (mod && k === 'y') { e.preventDefault(); return cvRedo(); }
  if (mod && k === 'c') { e.preventDefault(); return cvCopy(false); }
  if (mod && k === 'x') { e.preventDefault(); return cvCopy(true); }
  if (mod && k === 'v') { e.preventDefault(); return cvPaste(); }
  if (mod && k === 'd') { e.preventDefault(); return cvDuplicate(); }
  if (mod && k === 'a') { e.preventDefault(); CV.sel = new Set(cvC().nodes.map((n) => n.id)); return cvSelRender(); }
  if (mod || e.altKey) return;
  if (e.key === 'Tab') { e.preventDefault(); const r = $('#cv').getBoundingClientRect(), [mx, my] = CV.mouse && CV.mouse[0] > r.left && CV.mouse[1] > r.top ? CV.mouse : [r.left + r.width / 2, r.top + r.height / 2]; return cvMenu(mx, my); }
  if (k === 'f') return cvFit(CV.sel.size ? [...CV.sel] : null);
  if (k === 't') return cvTidy();
  if (k === 'v' || k === 'h') { CV.tool = k === 'h' ? 'hand' : 'select'; $('#cv').classList.toggle('hand', CV.tool === 'hand'); return cvChrome(); }
});

// ---------- clicks and fields ----------
document.addEventListener('click', async (e) => {
  const cv = e.target.closest('#cv'); if (!cv) return;
  const madd = e.target.closest('[data-madd]'); if (madd) return cvMenuPick(madd.dataset.madd);
  const nact = e.target.closest('[data-nact]'); if (nact) { const n = node(nact.dataset.id), a = nact.dataset.nact; cvMenuClose(); if (!n) return; CV.sel = new Set([n.id]);
    try { if (a === 'run') await cvRun(n); else if (a === 'rename') cvRename(n); else if (a === 'dup') cvDuplicate(); else if (a === 'del') cvDelete(); } catch (err) { showError(err); } return; }
  const add2 = e.target.closest('[data-add]'); if (add2) { const [x, y] = cvCenter(); cvAdd(add2.dataset.add, x, y); return; }
  const b = e.target.closest('[data-cv]'); if (!b) return; const a = b.dataset.cv, el = b.closest('.cv-n'), n = el && node(el.dataset.n);
  try {
    if (a === 'zin') return cvZoom(1.2); if (a === 'zout') return cvZoom(1 / 1.2); if (a === 'fit') return cvFit(); if (a === 'z100') return cvZoom(1 / cvC().view.z);
    if (a === 'tidy') return cvTidy(); if (a === 'undo') return cvUndo(); if (a === 'redo') return cvRedo();
    if (a === 'mini') { CV.mini = !CV.mini; store.set('cvMini', CV.mini ? '1' : '0'); return cvChrome(); }
    if (a === 'tool') { CV.tool = b.dataset.t; $('#cv').classList.toggle('hand', CV.tool === 'hand'); return cvChrome(); }
    if (a === 'panel') { CV.panel = CV.panel === b.dataset.k ? null : b.dataset.k; cvChrome(); if (CV.panel === 'find') $('#cv-find').focus(); return; }
    if (a === 'panelx') { CV.panel = null; return cvChrome(); }
    if (a === 'help') { CV.help = !CV.help; return cvChrome(); }
    if (a === 'tasks') { CV.tasksOpen = !CV.tasksOpen; return cvChrome(); }
    if (a === 'mtab') { CV.mediaTab = b.dataset.t; return cvChrome(); }
    if (a === 'tmpl') return cvTemplate(b.dataset.t);
    if (a === 'goto') { CV.tasksOpen = false; cvChrome(); return cvFocus(b.dataset.id); }
    if (a === 'runall') return cvRunAll();
    if (!n) return;
    if (a === 'more') cvNodeMenu(n, b);
    else if (a === 'run') await cvRun(n);
    else if (a === 'hist') { cvMark(); n.data.image = b.dataset.mid; cvRedraw(n); for (const x of cvC().edges.filter((y) => y.a === n.id)) { const m = node(x.b); if (m) cvRedraw(m); } cvSave(); }
    else if (a === 'upload') chooseFiles(IMG, false, async (fs) => { try { await flush(); const r = await uploadFile(fs[0]); S.project.media[r.id] = r.media; cvMark(); n.data.media = r.id; delete n.data.sid; n.title = n.title || fs[0].name.replace(/\.[a-z0-9]+$/i, '').slice(0, 60); cvRedraw(n); cvSave(true); } catch (err) { showError(err); } });
    else if (a === 'adopt') await cvAdopt(n);
    else if (a === 'approve') { const p = panelOf(n.data.sid, n.data.pid); const r = await api('POST', `/api/scenes/${n.data.sid}/panels/${n.data.pid}/pick`, { approved: !p.approved, forStill: p.still }); p.approved = r.panel.approved; cvRedraw(n); }
  } catch (err) { showError(err); }
});
document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('#cv .cv-n'); if (el && e.target.dataset.f) CV.typing = cvSnap(); });
document.addEventListener('input', (e) => {
  if (e.target.id === 'cv-find') { CV.findQ = e.target.value; return cvChrome(); }
  const f = e.target.dataset && e.target.dataset.f, el = e.target.closest && e.target.closest('#cv .cv-n'); if (!f || !el) return; const n = node(el.dataset.n); if (!n) return;
  if (f === 'pos') { n.data.pos = Number(e.target.value); const bimg = el.querySelector('.cv-cmp img.b'), ln = el.querySelector('.cv-cmp .ln'); if (bimg) bimg.style.clipPath = `inset(0 0 0 ${n.data.pos}%)`; if (ln) ln.style.left = n.data.pos + '%'; cvSave(); return; }
  if (f === 'text' || f === 'use') {
    if (CV.typing) { cvMark(CV.typing); CV.typing = null; }
    n.data[f] = e.target.value; cvSave();
    const ft = el.querySelector('.cv-foot span'); if (ft && n.type === 'prompt') ft.textContent = `${n.data.text.length} characters`; if (ft && n.type === 'list') { const k = linesOf(n).length; ft.textContent = `${k} ${k === 1 ? 'prompt' : 'prompts'}`; }
    if (n.type === 'list') cvC().edges.filter((x) => x.a === n.id).forEach((x) => { const m = node(x.b); if (m) cvRedraw(m); });
    clearTimeout(CV.chromeT); CV.chromeT = setTimeout(cvChrome, 400);
  }
});
document.addEventListener('change', (e) => {
  const f = e.target.dataset && e.target.dataset.f, el = e.target.closest && e.target.closest('#cv .cv-n'); if (!f || !el || f === 'text' || f === 'use' || f === 'pos') return; const n = node(el.dataset.n); if (!n) return; cvMark();
  if (f === 'sid' && n.type === 'ref') { n.data.sid = e.target.value || undefined; if (n.data.sid) { delete n.data.media; const u = subj(n.data.sid); if (!n.data.use) n.data.use = u.kind === 'person' ? 'Keep the face, hairstyle and body proportions only.' : u.kind === 'place' ? 'Keep the layout, furniture and look of this place.' : 'Keep its shape, color and markings.'; } }
  else if (f === 'sid' && n.type === 'panel') { n.data.sid = e.target.value || undefined; const s = scene(n.data.sid); n.data.pid = s && s.panels[0] ? s.panels[0].id : undefined; }
  else if (f === 'pid' || f === 'aspect') n.data[f] = e.target.value || undefined;
  else if (f === 'n') n.data.n = Number(e.target.value) || 1;
  else return;
  cvRedraw(n); for (const x of cvC().edges.filter((y) => y.a === n.id)) { const m = node(x.b); if (m) cvRedraw(m); } cvSave(); cvChrome();
});
// a note's size follows its text box when it is resized by hand
document.addEventListener('mouseup', (e) => { const ta = e.target.closest && e.target.closest('#cv .t-note textarea'); if (!ta) return; const n = node(ta.closest('.cv-n').dataset.n); if (n && (n.data.w !== ta.offsetWidth || n.data.h !== ta.offsetHeight)) { n.data.w = ta.offsetWidth; n.data.h = ta.offsetHeight; cvWires(); cvSave(); } });

// ---------- drag in: cast and pictures from the panel, or files from the computer ----------
document.addEventListener('dragstart', (e) => { const t = e.target.closest && e.target.closest('#cv [data-dsid],#cv [data-dmid]'); if (!t) return; CV.dnd = t.dataset.dsid ? { sid: t.dataset.dsid } : { media: t.dataset.dmid }; e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', 'canvas'); });
document.addEventListener('dragend', () => { CV.dnd = null; });
document.addEventListener('dragover', (e) => { if (e.target.closest && e.target.closest('#cv') && !onChrome(e.target) && (CV.dnd || [...(e.dataTransfer.types || [])].includes('Files'))) e.preventDefault(); });
async function cvDropAt(items, cx, cy, target) { // references for cast or pictures dropped on the canvas, wired into the step they land on
  const [x, y] = toWorld(cx, cy), made = [];
  const place = (data, title, i) => { const u = data.sid && subj(data.sid); if (u && !data.use) data.use = u.kind === 'person' ? 'Keep the face, hairstyle and body proportions only.' : u.kind === 'place' ? 'Keep the layout, furniture and look of this place.' : 'Keep its shape, color and markings.';
    if (target && target.type === 'ref') { Object.assign(target.data, data); if (data.sid) delete target.data.media; else delete target.data.sid; return target; }
    const n = cvNew('ref', target ? target.x - 340 : x - 130, (target ? target.y : y - 60) + i * 40, data, title); if (target && NT[target.type].ins.some((p) => p[1] === 'image')) cvLink(n, target, NT[target.type].ins.find((p) => p[1] === 'image')[0]); return n; };
  cvMark();
  for (let i = 0; i < items.length; i++) { const it = items[i]; if (it.file) { const r = await uploadFile(it.file); S.project.media[r.id] = r.media; made.push(place({ media: r.id }, it.file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 60), i)); } else made.push(place(it.sid ? { sid: it.sid } : { media: it.media }, it.media ? short((med(it.media) || {}).name || '', 60) : '', i)); }
  CV.sel = new Set(made.map((n) => n.id)); cvMount(); cvSave(true);
}
document.addEventListener('drop', async (e) => {
  const cv = e.target.closest && e.target.closest('#cv'); if (!cv || onChrome(e.target) || e.target.closest('.cv-frame')) return; const d = CV.dnd, files = [...(e.dataTransfer.files || [])].filter((f) => /^image\//.test(f.type)); if (!d && !files.length) return; e.preventDefault(); CV.dnd = null;
  const onto = e.target.closest('.cv-n'), target = onto && node(onto.dataset.n);
  try { await cvDropAt(d ? [d] : files.map((f) => ({ file: f })), e.clientX, e.clientY, target); } catch (err) { showError(err); }
});
function cvFromShot(shot, at, cx, cy) { // a board shot's still, out onto the canvas as a Storyboard shot step
  const p = panelOf(shot.sid, shot.pid); if (!p || !p.still) return toast('That shot has no still yet.');
  const onto = at && at.closest('#cv .cv-n'), target = onto && node(onto.dataset.n), port = target && NT[target.type].ins.find((x) => x[1] === 'image');
  if (at && (!at.closest('#cv') || onChrome(at) || at.closest('.cv-frame'))) return;
  cvMark(); const [x, y] = toWorld(cx, cy), n = cvNew('panel', target ? target.x - 360 : x - 20, target ? target.y : y - 40, { sid: shot.sid, pid: shot.pid });
  if (port) cvLink(n, target, port[0]); CV.sel = new Set([n.id]); cvMount(); cvSave();
  if (!port) cvMenu(cx + 30, cy, { wire: { a: n.id, kind: 'image' } });
}
