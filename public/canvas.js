'use strict';
/* The canvas: a free-form workspace of nodes wired together, next to the storyboard grid. Prompts and references
   feed Nano Banana steps; a picture can be described back into words; a storyboard panel node takes a picture as
   its still and gives its approved still back out as a reference for the next shot. Saved with the project. */
const CV = { sel: null, drag: null, wire: null, saveT: 0, running: {}, errors: {}, menu: null };
const NT = {
  prompt: { name: 'Prompt', out: 'text', ins: [] },
  ref: { name: 'Reference', out: 'image', ins: [] },
  image: { name: 'Nano Banana', out: 'image', ins: [['prompt', 'text', 'Prompt'], ['refs', 'image', 'References']] },
  describe: { name: 'Describe image', out: 'text', ins: [['image', 'image', 'Image']] },
  panel: { name: 'Storyboard panel', out: 'image', ins: [['image', 'image', 'New still']] },
  note: { name: 'Note', ins: [] },
};
const MULTI = { prompt: true, refs: true }, IMG_COST = 0.04;
const cvC = () => { const p = S.project; if (!p.canvas) p.canvas = { nodes: [], edges: [], view: { x: 0, y: 0, z: 1 } }; return p.canvas; };
const node = (id) => cvC().nodes.find((n) => n.id === id);
const nid = (k) => k + Math.random().toString(16).slice(2, 10);
const ins = (n, port) => cvC().edges.filter((e) => e.b === n.id && e.bp === port).map((e) => node(e.a)).filter(Boolean);
const firstImage = (sid) => { const m = subjMedia(sid).find((x) => med(x.id) && med(x.id).kind === 'image'); return m ? m.id : null; };
const imgUrl = (id) => { const m = id && med(id); return m && m.file ? '/files/uploads/' + esc(m.file) : null; };
function outOf(n) { // what a node gives to the next one
  if (n.type === 'prompt' || n.type === 'describe') return n.data.text || '';
  if (n.type === 'ref') return n.data.media || (n.data.sid && subj(n.data.sid) ? firstImage(n.data.sid) : null);
  if (n.type === 'image') return n.data.image || null;
  if (n.type === 'panel') { const p = panelOf(n.data.sid, n.data.pid); return (p && p.still) || null; }
  return null;
}
function labelOf(n) { // how a picture is introduced to the image model
  if (n.type === 'ref') { const u = n.data.sid && subj(n.data.sid); return [(u ? u.name : n.title || 'Reference'), n.data.use].filter(Boolean).join('. '); }
  if (n.type === 'panel') { const s = scene(n.data.sid), p = panelOf(n.data.sid, n.data.pid); return `The storyboard frame for ${s ? s.name : 'a scene'}, panel ${s && p ? s.panels.indexOf(p) + 1 : ''}. Match its set, light, wardrobe and faces.`; }
  return (n.title || 'An earlier picture') + '. Use it as a visual reference.';
}
function cvSave(now) { clearTimeout(CV.saveT); const go = () => api('PATCH', '/api/project', { canvas: cvC() }).catch(showError); if (now) return go(); CV.saveT = setTimeout(go, 600); }

// ---------- drawing ----------
const pt = (kind, dir, port) => `<i class="pt ${dir} k-${kind}" ${dir === 'in' ? `data-port="${port}"` : 'data-out="1"'}></i>`;
function bodyHtml(n) {
  const d = n.data, run = CV.running[n.id], err = CV.errors[n.id];
  const e = err ? `<div class="cv-err">${esc(err)}</div>` : '';
  if (n.type === 'prompt') return `<textarea data-f="text" rows="6" placeholder="Describe the picture: who, what they wear and do, where, the light, the framing.">${esc(d.text || '')}</textarea>`;
  if (n.type === 'note') return `<textarea data-f="text" style="width:${d.w || 240}px;height:${d.h || 140}px" placeholder="A note">${esc(d.text || '')}</textarea>`;
  if (n.type === 'ref') {
    const list = Object.keys(S.project.subjects).filter((id) => subj(id).named && firstImage(id)).sort((a, b) => subj(a).name.localeCompare(subj(b).name)), url = imgUrl(outOf(n));
    return `<select data-f="sid"><option value="">${d.media ? 'An uploaded picture' : 'Choose from the cast…'}</option>${list.map((id) => `<option value="${id}" ${d.sid === id ? 'selected' : ''}>${esc(subj(id).name)}</option>`).join('')}</select>
      <div class="cv-img sm">${url ? `<img src="${url}" alt="">` : '<span>No picture</span>'}</div><button class="linkbtn" data-cv="upload">Upload a picture…</button>
      <input type="text" data-f="use" value="${esc(d.use || '')}" placeholder="What to use from it, e.g. keep the face only">`;
  }
  if (n.type === 'image') {
    const url = imgUrl(d.image), hist = d.history || [], m = d.image && med(d.image);
    return `<div class="cv-img ${run ? 'busy' : ''}" style="aspect-ratio:${(d.aspect || S.project.aspectRatio).replace(':', '/')}">${url ? `<img src="${url}" alt="">` : '<span>Run to make a picture</span>'}${run ? '<span class="spin">Drawing…</span>' : ''}</div>
      ${hist.length > 1 ? `<div class="cv-hist">${hist.slice().reverse().map((id) => `<button data-cv="hist" data-mid="${id}" class="${id === d.image ? 'on' : ''}"><img src="${imgUrl(id)}" alt=""></button>`).join('')}</div>` : ''}
      <div class="cv-row"><select data-f="aspect" title="Shape"><option value="">${esc(S.project.aspectRatio)} (project)</option>${['9:16', '3:4', '1:1', '4:3', '16:9', '21:9'].filter((x) => x !== S.project.aspectRatio).map((x) => `<option ${d.aspect === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <button class="btn small primary" data-cv="run" ${run || !S.config.stills ? 'disabled' : ''}>${d.image ? 'Run again' : 'Run'} · ~${money(IMG_COST)}</button></div>${m && m.cost ? `<div class="mini">Last run ${money(m.cost)}</div>` : ''}${e}`;
  }
  if (n.type === 'describe') return `<textarea data-f="text" rows="5" placeholder="Run to describe the wired picture in words.">${esc(d.text || '')}</textarea><div class="cv-row"><button class="btn small" data-cv="run" ${run ? 'disabled' : ''}>${run ? 'Describing…' : 'Describe'}</button></div>${e}`;
  if (n.type === 'panel') {
    const withPanels = S.project.scenes.filter((s) => (s.panels || []).length), s = scene(d.sid), p = panelOf(d.sid, d.pid), url = p && imgUrl(p.still), src = ins(n, 'image')[0], srcImg = src && outOf(src);
    return `<select data-f="sid"><option value="">Choose a scene…</option>${withPanels.map((x) => `<option value="${x.id}" ${x.id === d.sid ? 'selected' : ''}>${esc(x.name || 'Untitled scene')}</option>`).join('')}</select>
      ${s ? `<select data-f="pid">${s.panels.map((q, i) => `<option value="${q.id}" ${q.id === d.pid ? 'selected' : ''}>Panel ${i + 1}${q.approved ? ' ✓' : ''} · ${esc(short(q.action, 40))}</option>`).join('')}</select>` : ''}
      ${p ? `<div class="cv-img ${p.approved ? 'ok' : ''} ${run ? 'busy' : ''}" style="aspect-ratio:${S.project.aspectRatio.replace(':', '/')}">${url ? `<img src="${url}" alt="">` : '<span>No still yet</span>'}${p.approved ? '<span class="tick">✓ Approved</span>' : ''}</div>
      <div class="mini">${esc(short(p.action, 140))}</div>
      <div class="cv-row"><button class="btn small primary" data-cv="adopt" ${srcImg && srcImg !== p.still && !run ? '' : 'disabled'} title="Puts the wired picture into the storyboard as this panel's still">Use wired picture</button>${p.still ? `<button class="btn small ${p.approved ? 'on' : ''}" data-cv="approve">${p.approved ? 'Approved ✓' : 'Approve'}</button>` : ''}<button class="linkbtn" data-cv="grid">Show in grid</button></div>` : '<div class="mini">Only scenes with storyboard panels are listed.</div>'}${e}`;
  }
  return '';
}
function nodeHtml(n) {
  const t = NT[n.type], sel = CV.sel && CV.sel.node === n.id;
  return `<div class="cv-n t-${n.type} ${sel ? 'sel' : ''}" data-n="${n.id}" style="left:${n.x}px;top:${n.y}px">
    <div class="cv-h"><b>${esc(n.title || t.name)}</b><span class="grow"></span><button class="x" data-cv="del" title="Delete (Delete key)">×</button></div>
    ${t.ins.map(([port, kind, label]) => `<div class="cv-in">${pt(kind, 'in', port)}<span>${label}${MULTI[port] ? ` <span class="mini">(${ins(n, port).length})</span>` : ''}</span></div>`).join('')}
    <div class="cv-b">${bodyHtml(n)}</div>
    ${t.out ? `<div class="cv-out"><span>${t.out === 'text' ? 'Text' : 'Picture'}</span>${pt(t.out, 'out')}</div>` : ''}</div>`;
}
function cvMount() {
  const el = $('#cv'); if (!el) return; const c = cvC();
  el.innerHTML = `<div class="cv-tools"><span class="mini">Add:</span>${Object.keys(NT).map((k) => `<button class="btn small" data-add="${k}">${NT[k].name}</button>`).join('')}<span class="grow"></span>
      <button class="btn small" data-cv="zout" title="Zoom out">−</button><span class="mini" id="cv-zoom"></span><button class="btn small" data-cv="zin" title="Zoom in">+</button><button class="btn small" data-cv="fit">Fit</button></div>
    <div class="cv-hint mini">Drag the background to move around, scroll to pan, Ctrl+scroll or pinch to zoom. Drag from a right-hand dot to a left-hand dot to wire two steps. Double-click the background to add a step.</div>
    <div class="cv-world" id="cv-world"><svg class="cv-wires" id="cv-wires"></svg>${c.nodes.map(nodeHtml).join('')}</div>`;
  cvView(); requestAnimationFrame(cvWires);
  if (!c.nodes.length) cvStarter();
}
function cvView() { const v = cvC().view, w = $('#cv-world'); if (!w) return; w.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`; const z = $('#cv-zoom'); if (z) z.textContent = Math.round(v.z * 100) + '%'; }
function portXY(el) { const cv = $('#cv').getBoundingClientRect(), r = el.getBoundingClientRect(), v = cvC().view; return [(r.left + r.width / 2 - cv.left - v.x) / v.z, (r.top + r.height / 2 - cv.top - v.y) / v.z]; }
const curve = (a, b) => { const dx = Math.max(50, Math.abs(b[0] - a[0]) / 2); return `M${a[0]},${a[1]} C${a[0] + dx},${a[1]} ${b[0] - dx},${b[1]} ${b[0]},${b[1]}`; };
function cvWires() {
  const svg = $('#cv-wires'); if (!svg) return; let h = '';
  for (const e of cvC().edges) {
    const a = $(`#cv-world .cv-n[data-n="${e.a}"] .pt.out`), b = $(`#cv-world .cv-n[data-n="${e.b}"] .pt.in[data-port="${e.bp}"]`); if (!a || !b) continue;
    const d = curve(portXY(a), portXY(b)), kind = NT[node(e.a).type].out, on = CV.sel && CV.sel.edge === e.id;
    h += `<path class="hit" d="${d}" data-e="${e.id}"/><path class="w k-${kind} ${on ? 'on' : ''}" d="${d}"/>`;
  }
  if (CV.wire && CV.wire.to) h += `<path class="w temp k-${CV.wire.kind}" d="${curve(CV.wire.from, CV.wire.to)}"/>`;
  svg.innerHTML = h;
}
function cvRedraw(n) { const el = $(`#cv-world .cv-n[data-n="${n.id}"]`); if (!el) return cvMount(); const a = document.activeElement; if (a && el.contains(a) && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)) return; el.outerHTML = nodeHtml(n); cvWires(); }
function cvAdd(type, x, y, data, title) {
  const n = { id: nid('n_'), type, x: Math.round(x), y: Math.round(y), title: title || '', data: data || {} }; cvC().nodes.push(n);
  const w = $('#cv-world'); if (w) { w.insertAdjacentHTML('beforeend', nodeHtml(n)); cvWires(); } cvSave(); return n;
}
function cvCenter() { // the middle of the view, moved along until it does not sit on another step
  const cv = $('#cv').getBoundingClientRect(), v = cvC().view; let x = (cv.width / 2 - v.x) / v.z - 120, y = (cv.height / 2 - v.y) / v.z - 80;
  for (let k = 0; k < 40 && cvC().nodes.some((n) => Math.abs(n.x - x) < 270 && Math.abs(n.y - y) < 200); k++) { x += 290; if (k % 3 === 2) { x -= 870; y += 230; } }
  return [x, y];
}
function cvStarter() { // a first, empty chain so the canvas is not blank
  const [x, y] = cvCenter(), a = cvAdd('prompt', x - 300, y - 40, { text: '' }), b = cvAdd('image', x + 40, y - 120, {});
  cvC().edges.push({ id: nid('e_'), a: a.id, b: b.id, bp: 'prompt' }); cvWires(); cvSave();
}
function cvFit() {
  const c = cvC(), els = $$('#cv-world .cv-n'); if (!els.length) return; const cv = $('#cv').getBoundingClientRect();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  els.forEach((el) => { const n = node(el.dataset.n); x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x + el.offsetWidth); y1 = Math.max(y1, n.y + el.offsetHeight); });
  const z = Math.max(0.15, Math.min(1.2, Math.min((cv.width - 80) / (x1 - x0), (cv.height - 120) / (y1 - y0))));
  c.view = { x: Math.round((cv.width - (x1 - x0) * z) / 2 - x0 * z), y: Math.round(60 + (cv.height - 100 - (y1 - y0) * z) / 2 - y0 * z), z: Math.round(z * 100) / 100 }; cvView(); cvWires(); cvSave();
}
function cvZoom(f, sx, sy) { const v = cvC().view, cv = $('#cv').getBoundingClientRect(); sx = sx == null ? cv.width / 2 : sx; sy = sy == null ? cv.height / 2 : sy; const z = Math.max(0.15, Math.min(2.5, v.z * f)), wx = (sx - v.x) / v.z, wy = (sy - v.y) / v.z; v.x = sx - wx * z; v.y = sy - wy * z; v.z = Math.round(z * 100) / 100; cvView(); cvWires(); cvSave(); }
function cvDelete(sel) {
  const c = cvC();
  if (sel.edge) c.edges = c.edges.filter((e) => e.id !== sel.edge);
  if (sel.node) { c.nodes = c.nodes.filter((n) => n.id !== sel.node); c.edges = c.edges.filter((e) => e.a !== sel.node && e.b !== sel.node); const el = $(`#cv-world .cv-n[data-n="${sel.node}"]`); if (el) el.remove(); }
  CV.sel = null; cvWires(); $$('#cv-world .cv-n').forEach((el) => { const n = node(el.dataset.n); if (n && NT[n.type].ins.length) cvRedraw(n); }); cvSave();
}

// ---------- running steps ----------
async function cvRun(n, seen) {
  seen = seen || new Set(); if (seen.has(n.id)) throw new Error('These steps are wired in a loop.'); seen.add(n.id);
  if (CV.running[n.id]) return; CV.running[n.id] = true; delete CV.errors[n.id]; cvRedraw(n);
  try {
    await flush();
    if (n.type === 'image') {
      const texts = []; for (const s of ins(n, 'prompt')) { if (s.type === 'describe' && !s.data.text) await cvRun(s, seen); texts.push(outOf(s)); }
      const images = []; for (const s of ins(n, 'refs')) { if (s.type === 'image' && !s.data.image) await cvRun(s, seen); const id = outOf(s); if (id) images.push({ media: id, label: labelOf(s) }); }
      const r = await api('POST', '/api/canvas/image', { prompt: texts.filter(Boolean).join('\n\n'), images, aspect: n.data.aspect || S.project.aspectRatio });
      S.project.media[r.id] = r.media; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4);
      n.data.image = r.id; n.data.history = (n.data.history || []).concat(r.id).slice(-12);
    } else if (n.type === 'describe') {
      const s = ins(n, 'image')[0]; if (!s) throw new Error('Wire a picture into this step first.'); if (s.type === 'image' && !s.data.image) await cvRun(s, seen);
      const r = await api('POST', '/api/canvas/describe', { media: outOf(s) }); n.data.text = r.text; S.project.aiSpend = +((S.project.aiSpend || 0) + (r.cost || 0)).toFixed(4);
    }
    cvSave(true);
  } catch (e) { CV.errors[n.id] = e.message; throw e; }
  finally { delete CV.running[n.id]; cvRedraw(n); for (const e of cvC().edges.filter((x) => x.a === n.id)) { const m = node(e.b); if (m) cvRedraw(m); } }
}
async function cvAdopt(n) {
  const s = ins(n, 'image')[0], media = s && outOf(s); if (!media) return;
  const r = await api('POST', `/api/scenes/${n.data.sid}/panels/${n.data.pid}/adopt`, { media }), p = panelOf(n.data.sid, n.data.pid);
  if (p) Object.assign(p, { still: r.panel.still, stills: r.panel.stills, approved: r.panel.approved }); cvRedraw(n); toast('That picture is now the panel\'s still. Approve it here or in the grid.');
}
// "Open on canvas": a panel's still recipe laid out as steps, to change and run again
async function cvOpenPanel(sid, pid) {
  const r = await api('GET', `/api/scenes/${sid}/panels/${pid}/recipe`), c = cvC();
  const x0 = c.nodes.length ? Math.max(...c.nodes.map((n) => n.x)) + 480 : 0, y0 = c.nodes.length ? Math.min(...c.nodes.map((n) => n.y)) : 0;
  const refs = r.refs.map((x, i) => cvAdd('ref', x0, y0 + i * 380, { sid: x.sid, use: x.use }));
  if (r.prev) refs.push(cvAdd('ref', x0, y0 + refs.length * 380, { media: r.prev, use: 'The approved frame just before this one. Match its set, light, wardrobe and faces exactly; only the camera and the action change.' }, 'Previous frame'));
  const pr = cvAdd('prompt', x0 + 300, y0, { text: r.prompt }), im = cvAdd('image', x0 + 680, y0, {}), pn = cvAdd('panel', x0 + 1020, y0, { sid, pid });
  refs.forEach((a) => c.edges.push({ id: nid('e_'), a: a.id, b: im.id, bp: 'refs' })); c.edges.push({ id: nid('e_'), a: pr.id, b: im.id, bp: 'prompt' }, { id: nid('e_'), a: im.id, b: pn.id, bp: 'image' });
  cvMount(); requestAnimationFrame(cvFit); cvSave(true);
}

// ---------- pointer, keys, fields ----------
document.addEventListener('pointerdown', (e) => {
  const cv = e.target.closest('#cv'); if (!cv || e.button !== 0) return; const v = cvC().view, r = cv.getBoundingClientRect();
  if (CV.menu && !e.target.closest('.cv-menu')) { CV.menu.remove(); CV.menu = null; }
  const out = e.target.closest('.pt.out'); if (out) { const n = node(out.closest('.cv-n').dataset.n); CV.wire = { a: n.id, kind: NT[n.type].out, from: portXY(out), to: null }; e.preventDefault(); return; }
  const hit = e.target.closest('path.hit'); if (hit) { CV.sel = { edge: hit.dataset.e }; $$('#cv-world .cv-n.sel').forEach((x) => x.classList.remove('sel')); cvWires(); return; }
  const nd = e.target.closest('.cv-n');
  if (nd) { CV.sel = { node: nd.dataset.n }; $$('#cv-world .cv-n.sel').forEach((x) => x.classList.remove('sel')); nd.classList.add('sel'); cvWires();
    if (e.target.closest('.cv-h') && !e.target.closest('button')) { const n = node(nd.dataset.n); CV.drag = { kind: 'node', n, sx: e.clientX, sy: e.clientY, x: n.x, y: n.y, el: nd }; e.preventDefault(); } return; }
  if (e.target.closest('.cv-tools,.cv-menu')) return;
  CV.sel = null; $$('#cv-world .cv-n.sel').forEach((x) => x.classList.remove('sel')); cvWires();
  CV.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, x: v.x, y: v.y }; cv.classList.add('panning');
});
document.addEventListener('pointermove', (e) => {
  const v = cvC && S && $('#cv') ? cvC().view : null; if (!v) return;
  if (CV.wire) { const r = $('#cv').getBoundingClientRect(); CV.wire.to = [(e.clientX - r.left - v.x) / v.z, (e.clientY - r.top - v.y) / v.z]; cvWires(); return; }
  const d = CV.drag; if (!d) return;
  if (d.kind === 'pan') { v.x = d.x + e.clientX - d.sx; v.y = d.y + e.clientY - d.sy; cvView(); }
  else { d.n.x = Math.round(d.x + (e.clientX - d.sx) / v.z); d.n.y = Math.round(d.y + (e.clientY - d.sy) / v.z); d.el.style.left = d.n.x + 'px'; d.el.style.top = d.n.y + 'px'; cvWires(); }
});
document.addEventListener('pointerup', (e) => {
  if (CV.wire) {
    const w = CV.wire; CV.wire = null; const at = document.elementFromPoint(e.clientX, e.clientY); let inp = at && at.closest('.pt.in');
    if (!inp && at && at.closest('#cv .cv-n')) { const t = node(at.closest('.cv-n').dataset.n), sp = t && NT[t.type].ins.find((x) => x[1] === w.kind); if (sp) inp = at.closest('.cv-n').querySelector(`.pt.in[data-port="${sp[0]}"]`); } // dropped on the step itself: its first input that takes this kind
    if (inp) { const b = node(inp.closest('.cv-n').dataset.n), port = inp.dataset.port, spec = NT[b.type].ins.find((x) => x[0] === port);
      if (b.id !== w.a && spec && spec[1] === w.kind) { const c = cvC(); if (!MULTI[port]) c.edges = c.edges.filter((x) => !(x.b === b.id && x.bp === port)); if (!c.edges.some((x) => x.a === w.a && x.b === b.id && x.bp === port)) c.edges.push({ id: nid('e_'), a: w.a, b: b.id, bp: port }); cvRedraw(b); cvSave(); }
      else if (spec) toast(spec[1] === 'text' ? 'That input takes text: wire a Prompt or a Describe step into it.' : 'That input takes a picture: wire a Reference, a Nano Banana step or a panel into it.'); }
    cvWires(); return;
  }
  if (CV.drag) { const d = CV.drag; CV.drag = null; const cv = $('#cv'); if (cv) cv.classList.remove('panning'); if (d.kind === 'node' ? d.n.x !== d.x || d.n.y !== d.y : true) cvSave(); }
});
document.addEventListener('wheel', (e) => {
  const cv = e.target.closest && e.target.closest('#cv'); if (!cv || e.target.closest('textarea,select,.cv-hist')) return; e.preventDefault();
  const v = cvC().view, r = cv.getBoundingClientRect();
  if (e.ctrlKey || e.metaKey) cvZoom(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
  else { v.x -= e.deltaX; v.y -= e.deltaY; cvView(); cvSave(); }
}, { passive: false });
document.addEventListener('dblclick', (e) => {
  const cv = e.target.closest('#cv'); if (!cv || e.target.closest('.cv-n,.cv-tools')) return; const v = cvC().view, r = cv.getBoundingClientRect(), x = (e.clientX - r.left - v.x) / v.z, y = (e.clientY - r.top - v.y) / v.z;
  if (CV.menu) CV.menu.remove(); const m = document.createElement('div'); m.className = 'cv-menu'; m.style.left = (e.clientX - r.left) + 'px'; m.style.top = (e.clientY - r.top) + 'px';
  m.innerHTML = Object.keys(NT).map((k) => `<button data-addat="${k}" data-x="${x}" data-y="${y}">${NT[k].name}</button>`).join(''); cv.appendChild(m); CV.menu = m;
});
document.addEventListener('keydown', (e) => {
  if (!$('#cv') || e.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
  if ((e.key === 'Delete' || e.key === 'Backspace') && CV.sel) { e.preventDefault(); cvDelete(CV.sel); }
});
document.addEventListener('click', async (e) => {
  const cv = e.target.closest('#cv'); if (!cv) return;
  const add = e.target.closest('[data-add],[data-addat]');
  if (add) { const t = add.dataset.add || add.dataset.addat, [x, y] = add.dataset.addat ? [+add.dataset.x, +add.dataset.y] : cvCenter(); cvAdd(t, x, y, t === 'image' ? {} : t === 'note' ? { text: '', w: 240, h: 140 } : {}); if (CV.menu) { CV.menu.remove(); CV.menu = null; } return; }
  const b = e.target.closest('[data-cv]'); if (!b) return; const a = b.dataset.cv, el = b.closest('.cv-n'), n = el && node(el.dataset.n);
  try {
    if (a === 'zin') cvZoom(1.2); else if (a === 'zout') cvZoom(1 / 1.2); else if (a === 'fit') cvFit();
    else if (!n) return;
    else if (a === 'del') cvDelete({ node: n.id });
    else if (a === 'run') await cvRun(n);
    else if (a === 'hist') { n.data.image = b.dataset.mid; cvRedraw(n); cvSave(); }
    else if (a === 'upload') chooseFiles(IMG, false, async (fs) => { try { await flush(); const r = await uploadFile(fs[0]); S.project.media[r.id] = r.media; n.data.media = r.id; delete n.data.sid; n.title = n.title || fs[0].name.replace(/\.[a-z0-9]+$/i, '').slice(0, 60); cvRedraw(n); cvSave(true); } catch (err) { showError(err); } });
    else if (a === 'adopt') await cvAdopt(n);
    else if (a === 'approve') { const p = panelOf(n.data.sid, n.data.pid); const r = await api('POST', `/api/scenes/${n.data.sid}/panels/${n.data.pid}/pick`, { approved: !p.approved, forStill: p.still }); p.approved = r.panel.approved; cvRedraw(n); }
    else if (a === 'grid') { BD.mode = 'rows'; store.set('bdMode', 'rows'); BD.open = { sid: n.data.sid, pid: n.data.pid }; renderBoard(); const c = $(`#board .bd-p[data-pid="${n.data.pid}"]`); if (c) c.scrollIntoView({ block: 'center', inline: 'center' }); }
  } catch (err) { showError(err); }
});
document.addEventListener('input', (e) => { const f = e.target.dataset && e.target.dataset.f, el = e.target.closest && e.target.closest('#cv .cv-n'); if (!f || !el) return; const n = node(el.dataset.n); if (!n) return; if (f === 'text' || f === 'use') { n.data[f] = e.target.value; cvSave(); } });
document.addEventListener('change', (e) => {
  const f = e.target.dataset && e.target.dataset.f, el = e.target.closest && e.target.closest('#cv .cv-n'); if (!f || !el) return; const n = node(el.dataset.n); if (!n) return;
  if (f === 'sid' && n.type === 'ref') { n.data.sid = e.target.value || undefined; if (n.data.sid) { delete n.data.media; const u = subj(n.data.sid); if (!n.data.use) n.data.use = u.kind === 'person' ? 'Keep the face, hairstyle and body proportions only.' : u.kind === 'place' ? 'Keep the layout, furniture and look of this place.' : 'Keep its shape, color and markings.'; } }
  else if (f === 'sid' && n.type === 'panel') { n.data.sid = e.target.value || undefined; const s = scene(n.data.sid); n.data.pid = s && s.panels[0] ? s.panels[0].id : undefined; }
  else if (f === 'pid' || f === 'aspect') n.data[f] = e.target.value || undefined;
  else return;
  cvRedraw(n); cvSave();
});
// a note's size follows its text box when it is resized by hand
document.addEventListener('mouseup', (e) => { const ta = e.target.closest && e.target.closest('#cv .t-note textarea'); if (!ta) return; const n = node(ta.closest('.cv-n').dataset.n); if (n && (n.data.w !== ta.offsetWidth || n.data.h !== ta.offsetHeight)) { n.data.w = ta.offsetWidth; n.data.h = ta.offsetHeight; cvWires(); cvSave(); } });
