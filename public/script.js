'use strict';
/* The screenplay editor: an episode's script as screenplay elements (scene heading, action, character, parenthetical,
   dialogue, transition, comment, subtitle) on a page. Tab cycles the element, Enter starts the next one, @ tags someone
   or somewhere from the cast. Saved as plain text in the usual screenplay layout, which is what boards are drafted from.
   Left: the episodes and an idea box. Right: the scene you are in (its cast, set, length and boards) and the episode. */
const SP = { n: null, lines: [], view: 'page', hist: [], fut: [], saveT: 0, typing: 0, at: null, mention: null, dirty: false, drag: null };
const SP_TYPES = [['scene', 'Scene', 'theaters'], ['action', 'Action', 'action'], ['character', 'Character', 'person'], ['paren', 'Paren', 'paren'], ['dialogue', 'Dialogue', 'chat'], ['transition', 'Transition', 'swap'], ['note', 'Comment', 'note'], ['subtitle', 'Subtitle', 'sub']];
const SP_NAME = Object.fromEntries(SP_TYPES.map(([k, l]) => [k, l]));
const SP_CYCLE = ['action', 'character', 'dialogue', 'paren', 'transition', 'scene'];
const SP_NEXT = { scene: 'action', action: 'action', character: 'dialogue', paren: 'dialogue', dialogue: 'action', transition: 'scene', note: 'action', subtitle: 'action' };
const SP_IC = { theaters: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M8 5v5M16 5v5"/>', action: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6 3 3V22M7 12l3-4 4 1 2 4M11 9l-1 6"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>', paren: '<path d="M9 4c-3 4-3 12 0 16M15 4c3 4 3 12 0 16"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>', swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>', note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>', sub: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 13h4M13 13h4M7 16h10"/>' };
const spIc = (k) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SP_IC[k] || ''}</svg>`;

// ---------- text ⇄ elements ----------
function spParse(text) { // plain screenplay text into elements
  const L = String(text || '').replace(/\r\n?/g, '\n').split('\n'), out = []; let dlg = false;
  for (let i = 0; i < L.length; i++) {
    const t = L[i].trim(); if (!t) { dlg = false; continue; }
    if (/^\[\[[\s\S]*\]\]$/.test(t)) { out.push({ t: 'note', x: t.slice(2, -2).trim() }); dlg = false; continue; }
    if (/^(SUBTITLE|ON[- ]SCREEN|SUPER|TITLE CARD)\s*:/i.test(t)) { out.push({ t: 'subtitle', x: t.replace(/^[^:]+:\s*/, '') }); dlg = false; continue; }
    if (/^\.[A-Za-z]/.test(t) || /^(INT|EXT|EST|I\/E|INT\.?\s*\/\s*EXT)[.\s]/i.test(t) || /^(COLD OPEN|EPISODE\s+\d+|SCENE\s+\d+)\b/i.test(t)) { out.push({ t: 'scene', x: t.replace(/^\./, '') }); dlg = false; continue; }
    if (/^>/.test(t) || /^[A-Z][A-Z .'’-]*(TO|OUT|IN|CUT):$/.test(t)) { out.push({ t: 'transition', x: t.replace(/^>\s*/, '') }); dlg = false; continue; }
    if (dlg) { out.push(/^\(.*\)$/.test(t) ? { t: 'paren', x: t.slice(1, -1) } : { t: 'dialogue', x: t }); continue; }
    const next = (L[i + 1] || '').trim();
    if (next && /[A-Z]/.test(t) && t === t.toUpperCase() && /^@?[A-Z][A-Z0-9 .'’-]{0,32}(\s*\([^)]*\))?\s*\^?$/.test(t) && (!/[.!?]$/.test(t) || /\)$/.test(t))) { out.push({ t: 'character', x: t.replace(/^@/, '') }); dlg = true; continue; }
    out.push({ t: 'action', x: t });
  }
  return out.length ? out : [{ t: 'scene', x: '' }];
}
function spText(lines) { // elements back into plain screenplay text
  const o = [];
  for (const l of lines) {
    const x = String(l.x || '').replace(/\s+/g, ' ').trim(); if (!x) continue;
    if (l.t === 'paren') o.push('(' + x.replace(/^\(|\)$/g, '') + ')');
    else if (l.t === 'dialogue') o.push(x);
    else o.push('', l.t === 'note' ? `[[${x}]]` : l.t === 'subtitle' ? 'SUBTITLE: ' + x : /^(scene|character|transition)$/.test(l.t) ? x.toUpperCase() : x);
  }
  return o.join('\n').replace(/^\n+/, '') + (o.length ? '\n' : '');
}
function spScenes(lines) { // scenes as ranges of elements; anything before the first heading is scene 0
  const out = []; let cur = null;
  lines.forEach((l, i) => { if (l.t === 'scene' || !cur) { cur = { from: i, to: i, head: l.t === 'scene' ? l.x : '', lines: [] }; out.push(cur); } cur.to = i; cur.lines.push(l); });
  return out;
}
const spNorm = (x) => String(x || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const spWho = (x) => String(x || '').replace(/\s*\(.*$/, '').trim();
function spSceneInfo(sc) { // who is in it, where, how long, and which boards came from it
  const p = S.project, named = Object.keys(p.subjects).filter((id) => subj(id).named), text = sc.lines.map((l) => l.x).join(' '), low = spNorm(text);
  const speakers = [...new Set(sc.lines.filter((l) => l.t === 'character').map((l) => spWho(l.x).toLowerCase()))];
  const people = named.filter((id) => (subj(id).kind || 'person') === 'person').filter((id) => { const u = subj(id), g = spNorm(groupOf(u)), nm = spNorm(u.name); return speakers.includes(g) || speakers.includes(nm) || (g && new RegExp(`(^| )${g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |'|$)`).test(low)); });
  const groups = {}; people.forEach((id) => { const g = groupOf(subj(id)); (groups[g] = groups[g] || []).push(id); });
  const places = named.filter((id) => subj(id).kind === 'place' && spNorm(sc.head).includes(spNorm(subj(id).name))).sort((a, b) => subj(b).name.length - subj(a).name.length).slice(0, 1);
  const props = named.filter((id) => subj(id).kind === 'prop' && low.includes(spNorm(subj(id).name)));
  const words = (t) => String(t || '').split(/\s+/).filter(Boolean).length, dWords = sc.lines.filter((l) => l.t === 'dialogue').reduce((k, l) => k + words(l.x), 0), aWords = sc.lines.filter((l) => l.t === 'action').reduce((k, l) => k + words(l.x), 0);
  const secs = Math.round(dWords / 2.5 + aWords / 5);
  const keys = sc.lines.filter((l) => (l.t === 'dialogue' || l.t === 'action') && spNorm(l.x).length > 10).map((l) => spNorm(l.x).slice(0, 40)), head = spNorm(sc.head);
  const bs = epBoards(SP.n), boards = !sc.head && !keys.length ? [] : bs.filter((s) => { const nm = spNorm(s.name); if (head && nm && (nm === head || nm.endsWith(' ' + head))) return true; const blob = spNorm((s.panels || []).map((q) => [q.action].concat((q.dialogue || []).map((d) => d.line)).join(' ')).join(' ')); return keys.some((k) => blob.includes(k)); }); // a board came from this scene if it has its heading, its lines or its action
  return { groups, places, props, speakers, secs, boards, idx: boards.map((s) => bs.indexOf(s) + 1) };
}

// ---------- the page ----------
function spTagged(x) { // known names lightly marked, so you can see who the script refers to
  let h = esc(x); const names = Object.keys(S.project.subjects).filter((id) => subj(id).named).map((id) => groupOf(subj(id))).concat(Object.keys(S.project.subjects).filter((id) => subj(id).named && subj(id).kind !== 'person').map((id) => subj(id).name));
  [...new Set(names)].filter((n) => n && n.length > 2).sort((a, b) => b.length - a.length).forEach((n) => { const re = new RegExp(`(^|[^\\w@>])@?(${esc(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\w<])`, 'gi'); h = h.replace(re, (m, a, b) => `${a}<span class="sp-tag">${b}</span>`); });
  return h;
}
function spLineHtml(l, i, info) {
  const tag = info && info[i];
  return `<div class="sp-l t-${l.t}" data-t="${l.t}" data-i="${i}"${tag ? ` data-tag="${esc(tag)}"` : ''}${l.t === 'scene' ? ` data-num="${(info && info['n' + i]) || ''}"` : ''}>${l.x ? spTagged(l.x) : '<br>'}</div>`;
}
function spPageHtml() {
  const sc = spScenes(SP.lines), info = {}; let k = 0;
  sc.forEach((s) => { if (s.head || s.lines[0].t === 'scene') { k++; info['n' + s.from] = k; const x = spSceneInfo(s); if (x.idx.length) info[s.from] = x.idx.map((b) => 'B' + b).join(' ') + (x.boards.length ? ' · ' + Math.round(x.boards.reduce((t, b) => t + (Number(b.duration) || 0), 0)) + 's' : ''); } });
  return SP.lines.map((l, i) => spLineHtml(l, i, info)).join('');
}
function spPages() { const rows = SP.lines.reduce((k, l) => k + Math.max(1, Math.ceil(String(l.x || '').length / (l.t === 'dialogue' ? 35 : 60))) + (/^(scene|action|character|transition|note|subtitle)$/.test(l.t) ? 1 : 0), 0); return Math.max(1, Math.ceil(rows / 54)); }

// ---------- caret ----------
function spBlocks() { return $$('#sp-page > .sp-l'); }
function spSel() {
  const s = window.getSelection(), page = $('#sp-page'); if (!s || !s.rangeCount || !page || !page.contains(s.anchorNode)) return null;
  const blk = (n) => { while (n && n !== page) { if (n.parentNode === page) return n; n = n.parentNode; } return null; };
  const b = blk(s.focusNode); if (!b) return null; const r = document.createRange(); r.selectNodeContents(b); r.setEnd(s.focusNode, s.focusOffset);
  return { i: spBlocks().indexOf(b), off: r.toString().length, collapsed: s.isCollapsed };
}
function spPut(i, off) {
  const b = spBlocks()[i]; if (!b) return; const s = window.getSelection(), r = document.createRange(); let left = off, node = null;
  const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const t = walk.currentNode; if (left <= t.length) { node = t; break; } left -= t.length; }
  b.closest('#sp-page').focus({ preventScroll: true }); if (node) r.setStart(node, Math.max(0, left)); else { r.selectNodeContents(b); r.collapse(true); } r.collapse(true); s.removeAllRanges(); s.addRange(r);
  const rr = b.getBoundingClientRect(), wrap = $('#sp-scroll'); if (wrap) { const w = wrap.getBoundingClientRect(); if (rr.bottom > w.bottom - 40 || rr.top < w.top + 40) wrap.scrollTop += rr.top - w.top - w.height / 3; }
}
function spRead() { // the page back into elements (typing changes the text; structure is changed by the keys below)
  const page = $('#sp-page'); if (!page) return; const out = [];
  page.childNodes.forEach((n) => { if (n.nodeType === 3) { if (n.textContent.trim()) out.push({ t: 'action', x: n.textContent }); return; } if (n.nodeType !== 1) return; const t = n.dataset && n.dataset.t; out.push({ t: SP_NAME[t] ? t : 'action', x: n.textContent.replace(/\u00a0/g, ' ') }); });
  SP.lines = out.length ? out : [{ t: 'action', x: '' }];
}
function spDraw(i, off) { const page = $('#sp-page'); if (!page) return; page.innerHTML = spPageHtml(); if (i != null) spPut(i, off); spSide(); spStatus(); }

// ---------- history and saving ----------
function spMark() { const s = JSON.stringify(SP.lines); if (SP.hist[SP.hist.length - 1] !== s) SP.hist.push(s); if (SP.hist.length > 200) SP.hist.shift(); SP.fut = []; }
function spUndo(redo) { const from = redo ? SP.fut : SP.hist, to = redo ? SP.hist : SP.fut; if (!from.length) return; spRead(); to.push(JSON.stringify(SP.lines)); SP.lines = JSON.parse(from.pop()); const c = spSel(); spDraw(Math.min(c ? c.i : 0, SP.lines.length - 1), 0); spSave(); }
function spSave(now) {
  SP.dirty = true; clearTimeout(SP.saveT); const n = SP.n;
  const go = () => { if (!SP.dirty || SP.n !== n) return; SP.dirty = false; const script = spText(SP.lines); S.project.episodes[n] = Object.assign(epInfo(n), { script }); const st = $('#sp-saved'); if (st) st.textContent = 'Saving…';
    return api('PATCH', '/api/episodes/' + n, { script }).then(() => { const x = $('#sp-saved'); if (x) x.textContent = 'Saved'; }).catch((e) => { SP.dirty = true; showError(e); }); };
  if (now) return go(); SP.saveT = setTimeout(go, 700);
}
window.addEventListener('hashchange', () => { if (SP.dirty) spSave(true); });
window.addEventListener('beforeunload', () => { if (SP.dirty) spSave(true); });

// ---------- editing ----------
function spSetType(t) { spRead(); const c = spSel() || { i: SP.at || 0, off: 0 }; if (!SP.lines[c.i]) return; spMark(); SP.lines[c.i].t = t; spDraw(c.i, c.off); spSave(); }
function spKey(e) {
  const M = SP.mention;
  if (M) { const items = $$('#sp-mention [data-name]'), k = items.findIndex((x) => x.classList.contains('on'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; const j = (k + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, q) => x.classList.toggle('on', q === j)); return; }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); const b = items[Math.max(0, k)]; if (b) spPick(b.dataset.name); else spMentionClose(); return; }
    if (e.key === 'Escape') { e.preventDefault(); spMentionClose(); return; } }
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); spUndo(e.shiftKey); return; }
  if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); spUndo(true); return; }
  if (mod && /^[1-8]$/.test(e.key)) { e.preventDefault(); spSetType(SP_TYPES[Number(e.key) - 1][0]); return; }
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); spSave(true); return; }
  if (e.key === 'Tab') { e.preventDefault(); spRead(); const c = spSel(); if (!c) return; const l = SP.lines[c.i], k = Math.max(0, SP_CYCLE.indexOf(l.t)); spMark(); l.t = SP_CYCLE[(k + (e.shiftKey ? SP_CYCLE.length - 1 : 1)) % SP_CYCLE.length]; spDraw(c.i, c.off); spSave(); return; }
  if (e.key === 'Enter') {
    e.preventDefault(); spRead(); const c = spSel(); if (!c) return; const s = window.getSelection(); if (!c.collapsed) { s.deleteFromDocument(); spRead(); }
    const d = spSel() || c, l = SP.lines[d.i], left = l.x.slice(0, d.off), right = l.x.slice(d.off); spMark();
    if (!l.x.trim() && l.t !== 'action' && l.t !== 'scene') { l.t = 'action'; spDraw(d.i, 0); spSave(); return; } // Enter on an empty element turns it back into action
    l.x = left; SP.lines.splice(d.i + 1, 0, { t: right && !left ? l.t : SP_NEXT[l.t] || 'action', x: right }); // at the start of a line, Enter opens an empty one above it
    spDraw(d.i + 1, 0); spSave(); return;
  }
  if (e.key === 'Backspace' || e.key === 'Delete') {
    const c = spSel(); if (!c || !c.collapsed) { spMark(); return; } spRead(); const l = SP.lines[c.i];
    if (e.key === 'Backspace' && c.off === 0 && c.i > 0) { e.preventDefault(); spMark(); if (!l.x && l.t !== 'action') { l.t = 'action'; spDraw(c.i, 0); spSave(); return; } const p = SP.lines[c.i - 1], at = p.x.length; p.x += l.x; SP.lines.splice(c.i, 1); spDraw(c.i - 1, at); spSave(); return; }
    if (e.key === 'Delete' && c.off === l.x.length && c.i < SP.lines.length - 1) { e.preventDefault(); spMark(); l.x += SP.lines[c.i + 1].x; SP.lines.splice(c.i + 1, 1); spDraw(c.i, c.off); spSave(); return; }
  }
}
function spInput() {
  if (!SP.typing) spMark(); clearTimeout(SP.typing); SP.typing = setTimeout(() => { SP.typing = 0; }, 900);
  const c = spSel(); if (!c) return; const b = spBlocks()[c.i]; if (!b) { spRead(); spDraw(0, 0); return; }
  if (b.querySelector('div,p')) { spRead(); spDraw(c.i, c.off); } // pasted or dropped blocks: redraw clean
  else { const x = b.textContent.replace(/\u00a0/g, ' '); if (b.dataset.t === 'action' && /^(INT|EXT|EST|I\/E)[.\s]/i.test(x)) { b.dataset.t = 'scene'; b.className = 'sp-l t-scene'; } if (!x && !b.querySelector('br')) b.innerHTML = '<br>'; }
  spRead(); spSave(); spMentionCheck(); clearTimeout(SP.sideT); SP.sideT = setTimeout(() => { spSide(); spStatus(); }, 500);
}
function spPaste(e) {
  e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); if (!t) return; spRead(); const c = spSel(); if (!c) return;
  const s = window.getSelection(); if (!c.collapsed) { s.deleteFromDocument(); spRead(); } const d = spSel() || c; spMark();
  if (!/\n/.test(t)) { const l = SP.lines[d.i]; l.x = l.x.slice(0, d.off) + t + l.x.slice(d.off); spDraw(d.i, d.off + t.length); spSave(); return; }
  const add = spParse(t), l = SP.lines[d.i], tail = l.x.slice(d.off); l.x = l.x.slice(0, d.off); if (!l.x.trim()) SP.lines.splice(d.i, 1, ...add); else SP.lines.splice(d.i + 1, 0, ...add);
  const end = (l.x.trim() ? d.i + 1 : d.i) + add.length - 1; if (tail) SP.lines.splice(end + 1, 0, { t: 'action', x: tail }); spDraw(end, SP.lines[end].x.length); spSave();
}

// ---------- @ to tag cast or a place ----------
function spMentionCheck() {
  const s = window.getSelection(); if (!s.rangeCount) return spMentionClose(); const n = s.focusNode, off = s.focusOffset; if (!n || n.nodeType !== 3) return spMentionClose();
  const before = n.textContent.slice(0, off), m = /(^|\s)@([\w' ’-]{0,24})$/.exec(before); if (!m) return spMentionClose();
  const q = m[2].toLowerCase(), names = [...new Set(Object.keys(S.project.subjects).filter((id) => subj(id).named).map((id) => (subj(id).kind || 'person') === 'person' ? groupOf(subj(id)) : subj(id).name))].filter((x) => x.toLowerCase().includes(q)).sort((a, b) => (b.toLowerCase().startsWith(q) - a.toLowerCase().startsWith(q)) || a.localeCompare(b)).slice(0, 8);
  const r = document.createRange(); r.setStart(n, off - m[2].length - 1); r.setEnd(n, off); const box = r.getBoundingClientRect();
  SP.mention = { node: n, start: off - m[2].length - 1, end: off };
  let el = $('#sp-mention'); if (!el) { el = document.createElement('div'); el.id = 'sp-mention'; el.className = 'sp-mention'; document.body.appendChild(el); }
  el.style.left = box.left + 'px'; el.style.top = box.bottom + 6 + 'px';
  el.innerHTML = names.length ? names.map((x, i) => { const id = Object.keys(S.project.subjects).find((k) => subj(k).named && ((subj(k).kind || 'person') === 'person' ? groupOf(subj(k)) : subj(k).name) === x), img = id && SH.firstImage(S.project, id); return `<button class="${i ? '' : 'on'}" data-name="${esc(x)}">${img ? `<img src="${upl(img)}" alt="">` : '<i></i>'}<span>${esc(x)}</span><small>${esc(SH.KINDS[(subj(id) || {}).kind || 'person'][0])}</small></button>`; }).join('') : '<p class="mini">No one in the cast by that name. Add them on the Cast tab.</p>';
}
function spMentionClose() { SP.mention = null; const el = $('#sp-mention'); if (el) el.remove(); }
function spPick(name) {
  const M = SP.mention; if (!M) return; spMentionClose(); const t = M.node; t.textContent = t.textContent.slice(0, M.start) + name + ' ' + t.textContent.slice(M.end);
  const r = document.createRange(), s = window.getSelection(); r.setStart(t, Math.min(t.length, M.start + name.length + 1)); r.collapse(true); s.removeAllRanges(); s.addRange(r); spRead(); spSave(); spSide();
}
document.addEventListener('mousedown', (e) => { const b = e.target.closest && e.target.closest('#sp-mention [data-name]'); if (b) { e.preventDefault(); spPick(b.dataset.name); } else if (SP.mention && !e.target.closest('#sp-mention')) spMentionClose(); });

// ---------- the panels ----------
function spCurScene() { const c = spSel(), i = c ? c.i : SP.at || 0, sc = spScenes(SP.lines); return { list: sc, cur: sc.find((s) => i >= s.from && i <= s.to) || sc[0] }; }
function spSide() {
  const el = $('#sp-side'); if (!el || SP.n == null) return; const { list, cur } = spCurScene(), p = S.project, k = list.filter((s) => s.from <= cur.from && (s.head || s.lines[0].t === 'scene')).length;
  const info = spSceneInfo(cur), all = list.filter((s) => s.head).map(spSceneInfo), secs = all.reduce((t, x) => t + x.secs, 0) || spSceneInfo({ lines: SP.lines, head: '' }).secs, mapped = all.filter((x) => x.boards.length).length;
  const row = (id, extra) => { const u = subj(id), img = SH.firstImage(p, id); return `<div class="sp-row">${img ? `<img src="${upl(img)}" alt="">` : `<span class="ph">${ic((u.kind || 'person') === 'person' ? 'person' : 'img')}</span>`}<span><b>${esc((u.kind || 'person') === 'person' ? groupOf(u) : u.name)}</b><small>${esc(extra || '')}</small></span></div>`; };
  const people = Object.entries(info.groups).map(([g, ids]) => row(ids[0], ids.length > 1 ? plural(ids.length, 'look') + ': ' + ids.map((id) => lookName(subj(id)) || 'main').join(', ') : (info.speakers.includes(g.toLowerCase()) ? 'speaks' : 'in the action') + (subj(ids[0]).voice ? '' : ' · no voice yet'))).join('');
  const missing = info.speakers.filter((w) => !Object.keys(info.groups).some((g) => g.toLowerCase() === w));
  el.innerHTML = `<div class="sp-seg">${[['page', 'Page'], ['cards', 'Cards'], ['cover', 'Cover']].map(([v, l]) => `<button class="${SP.view === v ? 'on' : ''}" data-sp="view" data-v="${v}">${l}</button>`).join('')}</div>
    ${SP.view !== 'cover' ? `<div class="sp-card"><div class="sp-hd"><b>${cur.head ? `Scene ${k}` : 'Before the first scene'}</b>${info.idx.length ? `<span class="mono cyan">${info.idx.map((x) => 'B' + x).join(' ')}</span>` : ''}<span class="mono dim">~${fmt(info.secs)}</span></div>
      ${cur.head ? `<p class="sp-head">${esc(cur.head.toUpperCase())}</p>` : ''}
      <div class="sp-sub">Cast</div>${people || '<p class="mini">No one from the cast yet. Type @ to tag someone.</p>'}${missing.length ? `<p class="mini warn">${esc(missing.map(SH.cap).join(', '))} ${missing.length === 1 ? 'speaks but is' : 'speak but are'} not in the cast. <button class="linkbtn" data-sp="addcast" data-names="${esc(missing.join('|'))}">Add</button></p>` : ''}
      <div class="sp-sub">Set</div>${info.places.map((id) => row(id, SH.firstImage(p, id) ? 'set picture ready' : 'no picture yet')).join('') || `<p class="mini">${cur.head ? 'No place in the cast matches this heading.' : 'Start with a scene heading: INT. or EXT.'}${cur.head ? ` <button class="linkbtn" data-sp="addplace">Add it as a place</button>` : ''}</p>`}
      ${info.props.length ? `<div class="sp-sub">Props</div>${info.props.map((id) => row(id, '')).join('')}` : ''}
      <div class="sp-acts">${info.boards.length ? `<button class="sx-mini" data-sp="board" data-sid="${info.boards[0].id}">Open board B${info.idx[0]}</button>` : ''}${cur.head ? `<button class="sx-mini" data-sp="sendscene">${info.boards.length ? 'Send again as new boards' : 'Send this scene to the storyboard'}</button>` : ''}</div></div>` : ''}
    <div class="sp-card"><div class="sp-hd"><b>Episode</b></div>
      <div class="sp-stat"><span>Estimated runtime</span><b class="mono">${fmt(secs)} <span class="dim">/ ${fmt(p.episodeLength || 150)}</span></b></div>
      <div class="sp-stat"><span>Pages</span><b class="mono">${spPages()}</b></div>
      <div class="sp-stat"><span>Scenes with boards</span><b class="mono">${mapped} / ${all.length}</b></div>
      <div class="sp-stat"><span>Boards</span><b class="mono">${epBoards(SP.n).length}</b></div>
      <p class="mini">Runtime is a guess: about 2.5 spoken words a second, plus the action.</p></div>`;
}
function spStatus() { const c = spSel(), l = c && SP.lines[c.i]; if (c) SP.at = c.i; const el = $('#sp-el'); if (el) el.textContent = l ? SP_NAME[l.t] : '—'; $$('#sp-tools [data-type]').forEach((b) => b.classList.toggle('on', !!l && b.dataset.type === l.t)); const pg = $('#sp-pg'); if (pg) pg.textContent = `${plural(spPages(), 'page')}`; }
document.addEventListener('selectionchange', () => { if (SP.n != null && $('#sp-page') && document.activeElement === $('#sp-page')) { clearTimeout(SP.selT); SP.selT = setTimeout(() => { const c = spSel(); if (c && c.i !== SP.lastI) { SP.lastI = c.i; spSide(); } spStatus(); }, 120); } });

// ---------- cards: one per scene, in order; drag to reorder ----------
function spCardsHtml() {
  const list = spScenes(SP.lines); let k = 0;
  return `<div class="sp-cards">${list.map((s, j) => { const inf = spSceneInfo(s), num = s.head ? ++k : 0, act = s.lines.find((l) => l.t === 'action');
    return `<div class="sp-sc" draggable="${s.head ? 'true' : 'false'}" data-j="${j}"><div class="hd"><span class="mono cyan">${num || '–'}</span><b>${esc(s.head ? s.head.toUpperCase() : 'Before the first scene')}</b></div>
      <p>${esc(short(act ? act.x : '', 160))}</p><div class="ft">${Object.keys(inf.groups).map((g) => `<span class="sx-pill">${esc(g)}</span>`).join('')}<span class="grow"></span>${inf.idx.length ? `<span class="mono cyan">${inf.idx.map((x) => 'B' + x).join(' ')}</span>` : ''}<span class="mono dim">~${fmt(inf.secs)}</span></div>
      <button class="sx-mini" data-sp="goto" data-i="${s.from}">Open in the page</button></div>`; }).join('')}</div><p class="mini sp-tipc">Drag a card to move the scene. Each card is a scene from its heading to the next.</p>`;
}
document.addEventListener('dragstart', (e) => { const c = e.target.closest && e.target.closest('.sp-sc[draggable=true]'); if (!c) return; SP.drag = Number(c.dataset.j); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'scene'); });
document.addEventListener('dragover', (e) => { if (SP.drag == null) return; const c = e.target.closest && e.target.closest('.sp-sc'); if (c) { e.preventDefault(); $$('.sp-sc.over').forEach((x) => x.classList.remove('over')); c.classList.add('over'); } });
document.addEventListener('drop', (e) => {
  if (SP.drag == null) return; const c = e.target.closest && e.target.closest('.sp-sc'); const from = SP.drag; SP.drag = null; $$('.sp-sc.over').forEach((x) => x.classList.remove('over')); if (!c) return; e.preventDefault();
  const to = Number(c.dataset.j); if (to === from) return; const list = spScenes(SP.lines), blocks = list.map((s) => SP.lines.slice(s.from, s.to + 1)); if (!list[to].head && to === 0) return;
  spMark(); const [m] = blocks.splice(from, 1); blocks.splice(to, 0, m); SP.lines = blocks.flat(); spSave(); spRender();
});
document.addEventListener('dragend', () => { SP.drag = null; });

// ---------- the screen ----------
function spCoverHtml() {
  const p = S.project, e = epInfo(SP.n);
  return `<div class="sp-cover"><span class="mono dim">EPISODE ${esc(e.code)}</span><h1>${esc(p.name)}</h1><input class="sp-ct" data-cv-f="title" value="${esc(e.title || '')}" placeholder="Episode title"><p>${esc(p.logline || '')}</p>
    <label>Written by<input data-cv-f="by" value="${esc(e.by || '')}" placeholder="Your name"></label><label>Draft<input data-cv-f="draft" value="${esc(e.draft || '')}" placeholder="e.g. Draft 3"></label>
    <span class="mono dim">${esc(p.aspectRatio)} ${esc(RATIO_NAME[p.aspectRatio] || '')}${e.draft ? ' · ' + esc(e.draft) : ''} · ~${fmt(spSceneInfo({ lines: SP.lines, head: '' }).secs)}</span></div>`;
}
function renderScript() {
  const n = SX.ep, p = S.project, e = epInfo(n);
  if (SP.n !== n) { if (SP.dirty) spSave(true); SP.n = n; SP.lines = spParse(e.script); SP.hist = []; SP.fut = []; SP.at = 0; SP.view = SP.view === 'cover' ? 'page' : SP.view; }
  const eps = epList(), notes = String(e.notes || '').split('\n').filter((x) => x.trim());
  sxEl().innerHTML = topBar(`${backBtn('#/show')}<span class="sx-ttl">${esc(p.name)}</span><span class="mono cyan">${esc(e.code)}</span><span class="tag mono">Script</span><span class="mini" id="sp-saved"></span>`,
    `<button class="sx-icon" data-sp="undo" title="Undo (Ctrl+Z)">${ic('back')}</button><button class="sx-icon flip" data-sp="redo" title="Redo (Ctrl+Shift+Z)">${ic('back')}</button><button class="sx-btn small" data-sp="print" title="Print or save as a PDF, with a title page">Print</button><button class="sx-btn small" data-go="#/ep/${n}">${ic('grid')} Storyboard</button><button class="sx-btn primary small" data-sp="send">Send to storyboard</button>`) + `<div class="sp-shell">
    <aside class="sp-left"><button class="sx-btn small sp-addep" data-sx="addep">${ic('plus')} Add episode</button>
      <div class="rail-h"><span class="cap">Episodes</span><span class="mono dim">${eps.length}</span></div>
      <div class="sp-eps">${eps.map((k) => { const x = epInfo(k); return `<button class="${k === n ? 'on' : ''}" data-go="#/script/${k}"><span>${esc(x.title || 'Episode ' + x.code)}</span><span class="mono">${esc(x.code)}</span></button>`; }).join('')}</div>
      <div class="rail-h"><span class="cap">Idea box</span><span class="mono dim">${plural(notes.length, 'note')}</span></div>
      <div class="sp-ideas">${notes.map((x, i) => `<div class="sp-idea"><span>${esc(x)}</span><button class="x" data-sp="rmidea" data-k="${i}" title="Remove">×</button></div>`).join('')}</div>
      <textarea id="sp-idea" rows="3" placeholder="Jot down a thought"></textarea><button class="sx-mini" data-sp="addidea">Save to the idea box</button></aside>
    <main class="sp-main">${SP.view === 'page' ? `<div class="sp-toolbar" id="sp-tools">${SP_TYPES.map(([k, l, i2], j) => `<button data-type="${k}" title="${l} (Ctrl+${j + 1})">${spIc(i2)}<span>${l}</span></button>`).join('')}</div>
      <div class="sp-hints"><span><kbd>Tab</kbd> Cycle element</span><span><kbd>Enter</kbd> Next element</span><span><kbd>@</kbd> Tag cast or set</span><span>Element: <b id="sp-el">—</b></span></div>` : ''}
      <div class="sp-scroll" id="sp-scroll">${SP.view === 'cards' ? spCardsHtml() : SP.view === 'cover' ? spCoverHtml() : `<div class="sp-sheet"><div class="sp-runhead"><span>${esc(p.name.toUpperCase())} · EP ${esc(e.code)}</span><span id="sp-pg"></span></div><div class="sp-page" id="sp-page" contenteditable="true" spellcheck="true">${spPageHtml()}</div></div>`}</div></main>
    <aside class="sp-side" id="sp-side"></aside></div>`;
  const page = $('#sp-page'); if (page) { page.addEventListener('keydown', spKey); page.addEventListener('input', spInput); page.addEventListener('paste', spPaste); page.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== page) { spRead(); const c = SP.at; page.innerHTML = spPageHtml(); SP.at = c; } }, 150)); }
  spSide(); spStatus(); if (page && !SP.lines.some((l) => l.x)) spPut(0, 0);
}
function spRender() { const s = $('#sp-scroll') && $('#sp-scroll').scrollTop; renderScript(); if (s && $('#sp-scroll')) $('#sp-scroll').scrollTop = s; }
function spPrint() {
  const p = S.project, e = epInfo(SP.n), w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print the script.');
  const body = SP.lines.filter((l) => l.x && l.t !== 'note').map((l) => `<p class="${l.t}">${esc(l.t === 'paren' ? `(${l.x.replace(/^\(|\)$/g, '')})` : l.t === 'subtitle' ? 'SUBTITLE: ' + l.x : /^(scene|character|transition)$/.test(l.t) ? l.x.toUpperCase() : l.x)}</p>`).join('');
  w.document.write(`<!DOCTYPE html><html><head><title>${esc(p.name)} ${esc(e.code)}</title><style>@page{size:letter;margin:1in 1in 1in 1.5in}body{font:12pt/1.15 "Courier Prime","Courier New",Courier,monospace;color:#000}p{margin:0 0 12pt}.scene{font-weight:bold;margin-top:24pt}.character{margin:12pt 0 0 2.2in}.paren{margin:0 0 0 1.6in;width:2in}.dialogue{margin:0 0 12pt 1in;width:3.5in}.dialogue+.dialogue{margin-top:-12pt}.transition{text-align:right}.cover{height:9in;display:flex;flex-direction:column;justify-content:center;text-align:center;page-break-after:always}.cover .by{margin-top:24pt}</style></head><body>
    <div class="cover"><p>${esc(p.name.toUpperCase())}</p><p>Episode ${esc(e.code)}${e.title ? `: “${esc(e.title)}”` : ''}</p>${e.by ? `<p class="by">Written by<br>${esc(e.by)}</p>` : ''}${e.draft ? `<p>${esc(e.draft)}</p>` : ''}</div>${body}</body></html>`);
  w.document.close(); setTimeout(() => w.print(), 300);
}
async function spSend(scope) {
  spRead(); await spSave(true); const n = SP.n, bs = epBoards(n), { cur } = spCurScene();
  const sceneText = spText(cur.lines);
  if (scope === 'scene' || bs.length) {
    if (!cur.head) return toast('Put the cursor in a scene first (under a heading like INT. KITCHEN - NIGHT).');
    if (scope !== 'scene') { const ok = await ask(`<h2>Send to the storyboard</h2><p>This episode already has ${plural(bs.length, 'board')}. Send only the scene you are in as new boards? Nothing is generated; existing boards are left as they are.</p><p class="mini">${esc(cur.head.toUpperCase())}</p>`, 'Send this scene', false, 'Cancel'); if (!ok) return; }
    toast('Drafting boards from this scene… about half a minute.', null, null, 30000);
    try { const r = await api('POST', `/api/episodes/${n}/boards/draft`, { text: sceneText, append: true }); await sync(); toast(`Added ${plural(r.boards, 'board')} from this scene. Opening the storyboard.`); pickBoard(r.ids && r.ids[0]); location.hash = '#/ep/' + n; } catch (e) { showError(e); }
    return;
  }
  if (!SP.lines.some((l) => l.x.trim())) return toast('Write the script first.');
  try { toast('Drafting the episode into boards… about a minute.', null, null, 60000); const r = await api('POST', `/api/episodes/${n}/boards/draft`); SX.lost = Object.assign(SX.lost || {}, { [n]: r.lost }); await sync(); toast(`Drafted ${plural(r.boards, 'board')}. Draw and approve each shot.`); location.hash = '#/ep/' + n; } catch (e) { showError(e); }
}
sxEl().addEventListener('mousedown', (e) => { const t = e.target.closest('#sp-tools [data-type]'); if (t) { e.preventDefault(); spSetType(t.dataset.type); } });
sxEl().addEventListener('click', async (e) => {
  const b = e.target.closest('[data-sp]'); if (!b || SP.n == null) return; const a = b.dataset.sp; const n = SP.n, ep = epInfo(n);
  try {
    if (a === 'undo' || a === 'redo') spUndo(a === 'redo');
    else if (a === 'view') { spRead(); SP.view = b.dataset.v; spRender(); }
    else if (a === 'goto') { SP.view = 'page'; renderScript(); spPut(Number(b.dataset.i), 0); spSide(); }
    else if (a === 'send') spSend();
    else if (a === 'sendscene') spSend('scene');
    else if (a === 'board') { pickBoard(b.dataset.sid); location.hash = '#/ep/' + n; }
    else if (a === 'print') { spRead(); spPrint(); }
    else if (a === 'addidea') { const v = $('#sp-idea').value.trim(); if (!v) return; const notes = String(ep.notes || '').split('\n').filter((x) => x.trim()).concat(v.replace(/\s+/g, ' ')); await api('PATCH', '/api/episodes/' + n, { notes: notes.join('\n') }); ep.notes = notes.join('\n'); S.project.episodes[n] = ep; spRead(); spRender(); }
    else if (a === 'rmidea') { const notes = String(ep.notes || '').split('\n').filter((x) => x.trim()); notes.splice(Number(b.dataset.k), 1); await api('PATCH', '/api/episodes/' + n, { notes: notes.join('\n') }); ep.notes = notes.join('\n'); spRead(); spRender(); }
    else if (a === 'addcast') { for (const w of b.dataset.names.split('|')) await api('POST', '/api/subjects', { name: SH.cap(w.toLowerCase()).replace(/\b\w/g, (c) => c.toUpperCase()), kind: 'person' }); await sync(); spSide(); toast('Added to the cast. Give them a photo or a sheet on the Cast tab.'); }
    else if (a === 'addplace') { const { cur } = spCurScene(), name = cur.head.replace(/^(INT|EXT|EST|I\/E|INT\.?\s*\/\s*EXT)[.\s]+/i, '').replace(/\s+[-–—]\s+.*$/, '').trim(); if (!name) return; await api('POST', '/api/subjects', { name: name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()), kind: 'place' }); await sync(); spSide(); toast(`Added ${name} as a place.`); }
  } catch (err) { showError(err); }
});
sxEl().addEventListener('input', (e) => { const f = e.target.dataset && e.target.dataset.cvF; if (!f || SP.n == null) return; const n = SP.n; S.project.episodes[n] = Object.assign(epInfo(n), { [f]: e.target.value }); SP.cov = Object.assign(SP.cov || {}, { [f]: e.target.value }); clearTimeout(SP.covT); SP.covT = setTimeout(() => { const body = SP.cov; SP.cov = null; api('PATCH', '/api/episodes/' + n, body).catch(showError); }, 500); });
