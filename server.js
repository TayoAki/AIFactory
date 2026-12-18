'use strict';
// Scene Grid: a local front end for Sand.ai MAGI-2.
// Zero dependencies. Needs Node 18 or newer. Run: node server.js
const http = require('http'), fs = require('fs'), fsp = fs.promises, path = require('path'), crypto = require('crypto');
const ROOT = __dirname;
const SH = require('./public/shared.js');
const { refine } = require('./refine.js');
const { plan, docxText, findCast } = require('./plan.js');
const llm = require('./llm.js'), { interview } = require('./setup.js');
const SB = require('./storyboard.js');
const zlib = require('zlib'), { spawn, spawnSync } = require('child_process');

(function loadEnv() {
  try {
    for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    }
  } catch (e) { /* no .env yet */ }
})();

const PORT = +process.env.PORT || 4173;
const API = (process.env.SAND_API_BASE || 'https://api.sand.ai').replace(/\/$/, '');
const KEY = process.env.SAND_API_KEY || '';
const MOCK = process.env.SAND_MOCK === '1';
const MODEL = process.env.SAND_MODEL || 'magi-2';
const DATA = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const UP = path.join(DATA, 'uploads'), VID = path.join(DATA, 'videos'), PFILE = path.join(DATA, 'project.json');
for (const d of [DATA, UP, VID]) fs.mkdirSync(d, { recursive: true });

const uid = (p) => p + crypto.randomBytes(5).toString('hex');
let FFMPEG = false; try { FFMPEG = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore', timeout: 5000 }).status === 0; } catch (e) {}

// ---------- where it runs, and who may use it ----------
// On your own computer it listens only locally and needs no login. Anywhere else (HOST=0.0.0.0, or on Railway)
// it must have APP_PASSWORD set, and refuses to start without one: the app can spend money with your Sand.ai key.
const HOSTED = !!(process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_PROJECT_ID) || (process.env.HOST && !['127.0.0.1', 'localhost'].includes(process.env.HOST));
const HOST = process.env.HOST || (HOSTED ? '0.0.0.0' : '127.0.0.1');
const PASSWORD = process.env.APP_PASSWORD || '';
const ALLOWED_HOSTS = ['localhost', '127.0.0.1', '[::1]'].concat((process.env.ALLOWED_HOSTS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean), process.env.RAILWAY_PUBLIC_DOMAIN ? [process.env.RAILWAY_PUBLIC_DOMAIN.toLowerCase()] : []);
if (HOSTED && PASSWORD.length < 8) { console.error('Refusing to start: this server is reachable from the internet, so APP_PASSWORD must be set to at least 8 characters.'); process.exit(1); }
const SESSION_DAYS = 14;
let SECRET; // signs login cookies; kept in the data folder so logins survive a restart
function sessionSecret() {
  if (SECRET) return SECRET; const f = path.join(DATA, '.session-secret');
  try { SECRET = fs.readFileSync(f, 'utf8').trim(); } catch (e) {}
  if (!SECRET || SECRET.length < 32) { SECRET = crypto.randomBytes(32).toString('hex'); try { fs.writeFileSync(f, SECRET, { mode: 0o600 }); } catch (e) {} }
  return SECRET;
}
const sign = (exp, sid) => crypto.createHmac('sha256', sessionSecret() + '|' + PASSWORD).update(exp + '.' + sid).digest('hex');
// Signing out ends that session on the server too, so a copied cookie stops working. Kept in the data folder until each would have expired.
const REVOKED_FILE = path.join(DATA, '.revoked-sessions');
let revoked = {}; try { const r = JSON.parse(fs.readFileSync(REVOKED_FILE, 'utf8')); if (r && typeof r === 'object') revoked = r; } catch (e) {}
function revoke(sid, exp) {
  const now = Date.now(); for (const k of Object.keys(revoked)) if (!(revoked[k] > now)) delete revoked[k];
  revoked[sid] = Number(exp); try { fs.writeFileSync(REVOKED_FILE, JSON.stringify(revoked), { mode: 0o600 }); } catch (e) {}
}
const SESSION_RE = /(?:^|;\s*)sg_session=(\d+)\.([a-f0-9]{24})\.([a-f0-9]{64})/;
function session(req) {
  const m = SESSION_RE.exec(req.headers.cookie || '');
  return m && Number(m[1]) > Date.now() && same(m[3], sign(m[1], m[2])) && !Object.prototype.hasOwnProperty.call(revoked, m[2]) ? { exp: m[1], sid: m[2] } : null;
}
const same = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };
function loggedIn(req) {
  if (!PASSWORD) return true;
  return !!session(req);
}
const attempts = new Map(); // slows down password guessing: 8 tries per 10 minutes per address
function tooMany(ip) { const now = Date.now(), a = (attempts.get(ip) || []).filter((t) => now - t < 600000); attempts.set(ip, a); return a.length >= 8; }
setInterval(() => { const now = Date.now(); for (const [ip, a] of attempts) if (!a.some((t) => now - t < 600000)) attempts.delete(ip); }, 600000).unref();
// Behind a host's proxy the caller's address is the last one in X-Forwarded-For (the one the proxy added). Earlier entries are
// whatever the caller typed, so they are not used. On your own computer the header is ignored altogether.
function clientIp(req) {
  const xff = HOSTED ? String(req.headers['x-forwarded-for'] || '').split(',').map((x) => x.trim()).filter(Boolean) : [];
  return xff.length ? xff[xff.length - 1] : String(req.socket.remoteAddress || '');
}
const LOGIN_PAGE = (msg) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sign in · Scene Grid</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f6f6f9;font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#17172b}
form{background:#fff;border:1px solid #e3e3eb;border-radius:14px;padding:28px;width:min(360px,92vw)}h1{margin:0 0 4px;font-size:22px}p{margin:0 0 16px;color:#6c6d83}
input{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #d4d4e0;border-radius:8px;margin-bottom:12px}button{width:100%;font:inherit;font-weight:600;padding:10px;border:0;border-radius:8px;background:#5a35d6;color:#fff;cursor:pointer}
.err{color:#b3261e;margin-bottom:12px}</style></head><body><form method="post" action="/login"><h1>Scene Grid</h1><p>Enter the password to continue.</p>${msg ? `<div class="err">${msg}</div>` : ''}
<input type="password" name="password" placeholder="Password" autocomplete="current-password" autofocus required><button>Sign in</button></form></body></html>`;
const ACTIVE = new Set(['submitting', 'queued', 'processing', 'running']);
// What may be uploaded, with the size limits from Sand.ai's prompt guide.
const TYPES = {
  'image/png': ['image', '.png', 30], 'image/jpeg': ['image', '.jpg', 30], 'image/webp': ['image', '.webp', 30],
  'video/mp4': ['video', '.mp4', 200], 'video/quicktime': ['video', '.mov', 200],
  'audio/mpeg': ['audio', '.mp3', 15], 'audio/mp3': ['audio', '.mp3', 15], 'audio/wav': ['audio', '.wav', 15], 'audio/x-wav': ['audio', '.wav', 15], 'audio/wave': ['audio', '.wav', 15],
};

// ---------- project state ----------
let P, trash = null;
function newScene(o = {}) {
  return Object.assign({ id: uid('s_'), name: '', episode: 1, duration: 5, mode: 'auto', prompt: '', voiceover: '',
    firstFrame: null, lastFrame: null, refs: [], notes: {}, exclude: [], asked: [], continueFrom: false, look: {}, audio: true, enhance: 'default', seed: '', takes: [], chosen: null, panels: [], overview: '', startOnStill: true, board: false, chars: [], setSid: null, setMedia: null, bset: '', blight: '', bsound: '', sendMode: 'refs', vo: null }, o);
}
function uniqueTag(base, selfId) {
  let t = SH.slug(base) || 'subject', n = 1, out = t;
  const taken = (x) => Object.keys(P.subjects).some((id) => id !== selfId && P.subjects[id].tag === x);
  while (taken(out)) out = t.slice(0, 26) + '_' + (++n);
  return out;
}
function loadProject() {
  try { P = JSON.parse(fs.readFileSync(PFILE, 'utf8')); }
  catch (e) {
    let seed = { name: 'Untitled project', scenes: [] };
    try { seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'seed', 'project.json'), 'utf8')); } catch (e2) {}
    P = { version: 2, name: seed.name, aspectRatio: seed.aspectRatio || '9:16', pricingMode: 'realtime', rates: { realtime: 0.08, batch: 0.05 }, scenes: [], media: {}, subjects: {}, batches: [] };
    const byTag = {};
    for (const s of seed.subjects || []) { const id = uid('u_'); byTag[s.tag] = id; P.subjects[id] = { tag: SH.slug(s.tag), name: s.name || s.tag, kind: s.kind || 'person', aliases: s.aliases || '', note: s.note || '', named: true, media: [] }; }
    for (const sc of seed.scenes || []) {
      const notes = {}; for (const t in sc.notes || {}) if (byTag[t]) notes[byTag[t]] = sc.notes[t];
      const ex = (sc.exclude || []).map((t) => byTag[t]).filter(Boolean);
      P.scenes.push(newScene(Object.assign({}, sc, { refs: (sc.refs || []).map((t) => byTag[t]).filter(Boolean), notes, exclude: ex, asked: ex.slice() })));
    }
    save();
  }
  normalize();
}
// Fills in anything an older or hand-edited project file lacks.
function normalize() {
  if (!P.subjects) migrateV1();
  P.scenes = Array.isArray(P.scenes) ? P.scenes : []; P.rates = P.rates || { realtime: 0.08, batch: 0.05 }; P.aspectRatio = P.aspectRatio || '9:16'; P.pricingMode = P.pricingMode || 'realtime'; P.name = P.name || 'Untitled project';
  P.media = P.media || {}; P.subjects = P.subjects || {}; P.batches = P.batches || [];
  P.canvas = cleanCanvas(P.canvas);
  P.canvases = cleanCanvases(P.canvases); // one canvas per episode: its boards as frames and its free steps
  P.logline = typeof P.logline === 'string' ? P.logline : ''; P.episodeLength = Math.max(30, Math.min(1800, Number(P.episodeLength) || 150));
  P.library = (Array.isArray(P.library) ? P.library : []).filter((id) => P.media[id]); if (P.poster && !P.media[P.poster]) P.poster = null;
  P.episodes = cleanEpisodes(P.episodes);
  P.sequences = P.sequences && typeof P.sequences === 'object' ? P.sequences : {}; P.always = typeof P.always === 'string' ? P.always : ''; P.camera = cleanCamera(P.camera);
  for (const id of Object.keys(P.sequences)) cleanSequence(P.sequences[id]);
  for (const id of Object.keys(P.media)) if (!mediaInUse(id)) dropMedia(id); // files no longer used anywhere
  P.ignoredNames = P.ignoredNames || [];
  for (const u of Object.values(P.subjects)) { u.kind = u.kind || 'person'; u.aliases = u.aliases || ''; }
  for (const s of P.scenes) { s.panels = Array.isArray(s.panels) ? s.panels : []; s.overview = s.overview || ''; s.look = s.look || {}; s.continueFrom = !!s.continueFrom; s.exclude = s.exclude || []; s.asked = s.asked || []; s.notes = s.notes || {}; s.enhance = s.enhance || 'default'; if (s.chosen === undefined) s.chosen = null; }
}
// Projects saved by the first versions kept one tag per image. Turn each into a subject.
function migrateV1() {
  const old = P.images || {}, toSubject = {};
  P.media = {}; P.subjects = {};
  for (const id in old) {
    const im = old[id];
    if (im.file) P.media[id] = { file: im.file, name: im.name || im.file, mime: im.mime, kind: 'image', duration: null, assetId: im.assetId || null };
    const sid = uid('u_'); toSubject[id] = sid;
    P.subjects[sid] = { tag: '', name: im.label || im.tag || 'subject', note: im.note || '', named: true, media: im.file ? [{ id, where: '' }] : [] };
    P.subjects[sid].tag = uniqueTag(im.tag || im.name || 'subject', sid);
  }
  for (const s of P.scenes) s.refs = (s.refs || []).map((id) => toSubject[id]).filter(Boolean);
  delete P.images; P.version = 2; save();
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = PFILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify(P, null, 1), (e) => { if (!e) fs.rename(tmp, PFILE, () => {}); });
  }, 150);
}
const SHELVED = /^project-archived-\d+\.json$/;
const generating = () => P.scenes.some((s) => s.takes.some((t) => ACTIVE.has(t.status)));
function shelve() { clearTimeout(saveTimer); let f; do { f = `project-archived-${Date.now()}.json`; } while (fs.existsSync(path.join(DATA, f))); fs.writeFileSync(path.join(DATA, f), JSON.stringify(P, null, 1)); return f; }
const sceneById = (id) => P.scenes.find((s) => s.id === id);
function findTake(id) { for (const s of P.scenes) for (const t of s.takes) if (t.id === id) return { s, t }; return null; }
function mediaInUse(id) {
  if ((P.library || []).includes(id) || P.poster === id || P.scenes.some((s) => s.setMedia === id || s.vo === id)) return true;
  for (const c of [P.canvas].concat(Object.values(P.canvases || {}))) if (c && (c.nodes.some((n) => n.data.media === id || n.data.image === id || (n.data.history || []).includes(id)) || (c.held || []).includes(id))) return true;
  return Object.values(P.subjects).some((s) => s.media.some((m) => m.id === id)) || P.scenes.some((s) => s.firstFrame === id || s.lastFrame === id || s.takes.some((t) => t.lastFrame === id) || (s.panels || []).some((p) => p.still === id || (p.stills || []).includes(id)));
}
function dropMedia(id) { const m = P.media[id]; if (!m) return; if (m.file) fs.unlink(path.join(UP, path.basename(m.file)), () => {}); delete P.media[id]; }

// ---------- Sand.ai calls ----------
async function sand(method, pathname, { json, form, headers } = {}) {
  const h = Object.assign({ Authorization: 'Bearer ' + KEY }, headers || {});
  let body;
  if (json !== undefined) { h['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  if (form) body = form;
  const r = await fetch(API + pathname, { method, headers: h, body });
  const text = await r.text();
  let data = null; try { data = JSON.parse(text); } catch (e) {}
  if (!r.ok) {
    const er = data && typeof data === 'object' ? (data.error && typeof data.error === 'object' ? data.error : data) : null;
    const msg = (er && [er.code, er.message].filter((x) => typeof x === 'string' && x).join(': ')) || (data && typeof data.error === 'string' && data.error) || text.slice(0, 300);
    const rid = r.headers.get('x-request-id');
    const err = new Error(`Sand.ai returned ${r.status}. ${msg}${rid ? ' (request ' + rid + ')' : ''}`); err.status = r.status; throw err;
  }
  return { status: r.status, text, data };
}
// IDs can be large integers, so read them from the raw text instead of the parsed number.
const idFrom = (text) => { const m = text.match(/"id"\s*:\s*"?([^",}\s]+)"?/); if (!m) throw new Error('Sand.ai did not return an id.'); return m[1]; };

const uploading = {};
function ensureAsset(mediaId) {
  const m = P.media[mediaId];
  if (!m || !m.file) return Promise.reject(new Error('A reference file is missing. Upload it again.'));
  if (m.assetId) return Promise.resolve(m.assetId);
  if (uploading[mediaId]) return uploading[mediaId]; // one upload per file, even when rows start together
  return (uploading[mediaId] = (async () => {
    const file = path.join(UP, m.file);
    const blob = fs.openAsBlob ? await fs.openAsBlob(file, { type: m.mime }) : new Blob([await fsp.readFile(file)], { type: m.mime });
    const form = new FormData(); form.append('file', blob, m.name || m.file);
    const r = await sand('POST', '/v1/assets', { form });
    m.assetId = idFrom(r.text); save();
    return m.assetId;
  })().finally(() => { delete uploading[mediaId]; }));
}
const PART = { image: ['reference_image', 'image'], video: ['reference_video', 'video'], audio: ['reference_audio', 'audio'] };
async function nativeBody(s, r) {
  const parts = [{ type: 'text', text: r.prompt }];
  for (const it of r.media) { const [type, key] = PART[it.kind]; parts.push({ type, [key]: { assetId: await ensureAsset(it.id) } }); }
  const b = { model: MODEL, parts, duration: Number(s.duration), aspectRatio: P.aspectRatio };
  if (s.audio === false) b.generateAudio = false;
  if (s.enhance === 'on') b.enhancePrompt = true; else if (s.enhance === 'off') b.enhancePrompt = false;
  if (s.seed !== '' && s.seed != null) b.seed = Number(s.seed);
  return b;
}
async function arkBody(s, r) {
  const content = [];
  if (r.prompt.trim()) content.push({ type: 'text', text: r.prompt });
  content.push({ type: 'image_url', image_url: { url: 'asset://' + await ensureAsset(r.firstFrame) }, role: 'first_frame' }); // r.firstFrame is the previous scene's last frame when continuing
  if (r.lastFrame && P.media[r.lastFrame]) content.push({ type: 'image_url', image_url: { url: 'asset://' + await ensureAsset(r.lastFrame) }, role: 'last_frame' });
  const b = { model: MODEL, content, duration: Number(s.duration), ratio: P.aspectRatio, generate_audio: s.audio !== false };
  if (s.enhance === 'on') b.enhance_prompt = true; else if (s.enhance === 'off') b.enhance_prompt = false;
  if (s.seed !== '' && s.seed != null) b.seed = Number(s.seed);
  return b;
}
const ARK = '/compatible/ark/api/v3/contents/generations/tasks';

// A take remembers exactly what was sent and the settings behind it, so it can be compared and restored later.
function makeTake(s, api, rate, r) {
  const pic = (id) => { const m = P.media[id]; return m ? { file: m.file, kind: m.kind, name: m.name } : null; };
  const t = { id: uid('t_'), api, mode: r.mode, status: 'submitting', createdAt: Date.now(), duration: Number(s.duration), aspectRatio: P.aspectRatio,
    rate, cost: +(Number(s.duration) * rate).toFixed(4), remoteId: null, video: null, error: null, mock: MOCK, seedUsed: null,
    sentPrompt: r.prompt,
    sentMedia: r.mode === 'frames'
      ? [[r.continued ? 'Continues from the previous scene' : 'First frame', r.firstFrame], ['Last frame', r.lastFrame]].filter((x) => x[1] && P.media[x[1]]).map(([label, id]) => Object.assign({ label }, pic(id)))
      : r.media.map((it) => Object.assign({ label: it.label, who: it.owners.map((o) => P.subjects[o.sid].name).join(', ') }, pic(it.id))),
    source: JSON.parse(JSON.stringify({ prompt: s.prompt, sequence: s.sequence, refs: s.refs, notes: s.notes, exclude: s.exclude, continueFrom: s.continueFrom, look: s.look, duration: s.duration, mode: s.mode, audio: s.audio, enhance: s.enhance, seed: s.seed, firstFrame: s.firstFrame, lastFrame: s.lastFrame })) };
  s.takes.push(t); save(); return t;
}
function fail(t, e) { t.status = 'failed'; t.error = String(e && e.message || e); save(); }

function startRealtime(s) {
  const r = SH.resolve(s, P), frames = r.mode === 'frames';
  const t = makeTake(s, frames ? 'ark' : 'native', P.rates.realtime, r);
  (async () => {
    try {
      if (MOCK) { t.remoteId = 'mock'; t.status = 'queued'; save(); setTimeout(() => { // in test mode an optional sample clip stands in for the result
        try { if (process.env.SAND_MOCK_VIDEO) { fs.copyFileSync(process.env.SAND_MOCK_VIDEO, path.join(VID, t.id + '.mp4')); t.video = t.id + '.mp4'; } } catch (e) {}
        t.status = 'succeeded'; t.seedUsed = s.seed || '12345'; save(); }, 4000); return; }
      // Creation is not idempotent, so it is sent once and never retried automatically.
      const resp = frames ? await sand('POST', ARK, { json: await arkBody(s, r) }) : await sand('POST', '/v2/generations', { json: await nativeBody(s, r) });
      t.remoteId = idFrom(resp.text); t.status = 'queued'; save();
    } catch (e) { fail(t, e); }
  })();
  return t;
}
async function download(t, url, seed) {
  if (seed != null) t.seedUsed = String(seed);
  try {
    const r = await fetch(url); // no API key on the download
    if (!r.ok) throw new Error('download returned ' + r.status);
    const file = t.id + '.mp4';
    await fsp.writeFile(path.join(VID, file), Buffer.from(await r.arrayBuffer()));
    t.video = file; t.status = 'succeeded'; t.error = null; queueReview(t);
  } catch (e) {
    t.dlTries = (t.dlTries || 0) + 1; t.error = 'Video is ready but the download failed (' + e.message + '). Retrying.';
    if (t.dlTries >= 6) { t.status = 'failed'; t.error = 'Video was generated but could not be downloaded: ' + e.message; }
  }
  save();
}
const seedIn = (text, key) => { const m = text.match(new RegExp('"' + key + '"\\s*:\\s*(\\d+)')); return m ? m[1] : null; };
async function pollTake(t) {
  if (t.mock || !t.remoteId) return;
  try {
    await readTake(t);
    if (t.pollFails) { t.pollFails = 0; t.pollError = null; if (/^Still waiting\./.test(t.error || '')) t.error = null; save(); }
  } catch (e) {
    t.pollError = e.message; t.pollFails = (t.pollFails || 0) + 1;
    // A refusal (wrong key, unknown id) will not fix itself, so stop after a few. Network trouble and server errors keep trying.
    const refused = e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429;
    if (refused && t.pollFails >= 5) return fail(t, `Could not check this take's status, so it was stopped here. ${e.message} It may still have finished: look for task ${t.remoteId} in your Sand.ai console.`);
    if (t.pollFails >= 3) { t.error = 'Still waiting. The last status check failed: ' + e.message; save(); }
  }
}
async function readTake(t) {
  {
    if (t.api === 'ark') {
      const res = await sand('GET', ARK + '/' + encodeURIComponent(t.remoteId)), d = res.data || {};
      if (d.status === 'succeeded') await download(t, d.content && d.content.video_url, seedIn(res.text, 'seed'));
      else if (['failed', 'expired', 'cancelled'].includes(d.status)) fail(t, (d.error && (d.error.message || d.error.code)) || d.status);
      else if (ACTIVE.has(d.status) && t.status !== d.status) { t.status = d.status; save(); }
    } else {
      const res = await sand('GET', '/v2/generations/' + encodeURIComponent(t.remoteId)), d = res.data || {};
      if (d.status === 'succeeded') await download(t, d.output && d.output.videoUrl, seedIn(res.text, 'seed'));
      else if (['failed', 'canceled'].includes(d.status)) fail(t, (d.error && (d.error.message || d.error.code)) || d.status);
      else if (ACTIVE.has(d.status) && t.status !== d.status) { t.status = d.status; save(); }
    }
  }
}

// ---------- automatic review of each finished take ----------
const reviewing = []; let reviewBusy = false;
function queueReview(t) {
  if (t.mock || !t.video) return;
  if (!SB.hasRouter() || !FFMPEG) { t.review = { status: 'skipped', note: !FFMPEG ? 'Reviews need ffmpeg on the server.' : 'Reviews need an OpenRouter key (OPENROUTER_API_KEY).' }; save(); return; }
  t.review = { status: 'queued' }; save(); if (!reviewing.includes(t.id)) reviewing.push(t.id); nextReview();
}
async function nextReview() {
  if (reviewBusy) return; const id = reviewing.shift(); if (!id) return; reviewBusy = true;
  const f = findTake(id);
  try { if (f) { f.t.review = { status: 'running' }; save(); const r = await SB.reviewTake(f.t, P, { UP, VID, DATA }); const g = findTake(id); if (g) { g.t.review = Object.assign({ status: 'done', at: Date.now(), model: SB.REVIEW_MODEL() }, r); P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4); } } }
  catch (e) { const g = findTake(id); if (g) g.t.review = { status: 'failed', error: e.message }; }
  finally { reviewBusy = false; save(); setImmediate(nextReview); }
}

// ---------- batch ----------
function startBatch(scenes) {
  const rate = P.rates.batch, rs = scenes.map((s) => SH.resolve(s, P));
  const takes = scenes.map((s, i) => makeTake(s, 'batch', rate, rs[i]));
  const batch = { id: uid('b_'), remoteId: null, status: 'submitting', createdAt: Date.now(), takeIds: takes.map((t) => t.id), error: null, progress: null };
  P.batches.push(batch); save();
  (async () => {
    try {
      if (MOCK) { batch.remoteId = 'mock'; batch.status = 'running'; takes.forEach((t) => { t.status = 'queued'; });
        setTimeout(() => { takes.forEach((t) => { t.status = 'succeeded'; }); batch.status = 'finished'; save(); }, 5000); save(); return; }
      const lines = [];
      for (let i = 0; i < scenes.length; i++) { const body = await nativeBody(scenes[i], rs[i]); body.resolution = '1080p'; lines.push(JSON.stringify({ custom_id: takes[i].id, body })); }
      const form = new FormData();
      form.append('file', new Blob([lines.join('\n') + '\n'], { type: 'application/jsonl' }), 'input.jsonl');
      form.append('completionWindow', '72h');
      const r = await sand('POST', '/v2/batches', { form, headers: { 'Idempotency-Key': batch.id } });
      batch.remoteId = idFrom(r.text); batch.status = 'running';
      takes.forEach((t) => { t.status = 'queued'; }); save();
    } catch (e) { batch.status = 'failed'; batch.error = e.message; takes.forEach((t) => fail(t, e)); }
  })();
  return batch;
}
async function pollBatch(b) {
  if (!b.remoteId || b.remoteId === 'mock') return;
  try {
    const d = (await sand('GET', '/v2/batches/' + encodeURIComponent(b.remoteId))).data || {};
    b.progress = d.progress || null; b.pause = d.pause || null;
    const res = await sand('GET', '/v2/batches/' + encodeURIComponent(b.remoteId) + '/result');
    for (const line of res.text.split('\n')) {
      if (!line.trim()) continue;
      let o; try { o = JSON.parse(line); } catch (e) { continue; }
      const f = findTake(o.custom_id); if (!f || !ACTIVE.has(f.t.status)) continue;
      const tm = line.match(/"task_id"\s*:\s*"?(\d+)"?/); if (tm) f.t.remoteId = tm[1];
      if (o.status === 'succeeded' && o.output && o.output.videoUrl) await download(f.t, o.output.videoUrl, o.output.seed);
      else if (o.status === 'failed') fail(f.t, (o.error && (o.error.message || o.error.code)) || 'failed');
    }
    if (d.status === 'finished') {
      b.status = 'finished'; b.finishReason = d.finishReason || null;
      for (const id of b.takeIds) { const f = findTake(id); if (f && ACTIVE.has(f.t.status) && !f.t.dlTries) fail(f.t, 'The batch finished without a result for this scene.'); }
    }
    save();
  } catch (e) { b.pollError = e.message; }
}

// ---------- background polling ----------
let busyRT = false, busyB = false;
setInterval(async () => {
  if (busyRT) return; busyRT = true;
  try { for (const s of P.scenes) for (const t of s.takes) if (t.api !== 'batch' && ACTIVE.has(t.status) && t.remoteId) { await pollTake(t); await new Promise((r) => setTimeout(r, 400)); } }
  finally { busyRT = false; }
}, +process.env.POLL_MS || 10000);
setInterval(async () => {
  if (busyB) return; busyB = true;
  try { for (const b of P.batches) if (b.status === 'running') await pollBatch(b); } finally { busyB = false; }
}, +process.env.BATCH_POLL_MS || 45000);

// ---------- HTTP ----------
function send(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function readJson(req, limit = 4 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new Error('Request too large.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch (e) { reject(new Error('Bad JSON.')); } });
    req.on('error', reject);
  });
}
// Uploads arrive as the raw file and are streamed straight to disk, so a 200 MB video never sits in memory.
function receiveFile(req, file, maxBytes) {
  return new Promise((resolve, reject) => {
    const out = fs.createWriteStream(file); let n = 0, done = false;
    const stop = (e) => { if (done) return; done = true; out.destroy(); fs.unlink(file, () => {}); reject(e); };
    req.on('data', (c) => { n += c.length; if (n > maxBytes) { req.unpipe(out); req.resume(); stop(new Error('too big')); } });
    req.on('error', stop); out.on('error', stop);
    out.on('finish', () => { if (!done) { done = true; resolve(n); } });
    req.pipe(out);
  });
}
const MIME = { '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
function serveFile(req, res, file, noStore) {
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const type = MIME[path.extname(file)] || 'application/octet-stream', extra = noStore ? { 'Cache-Control': 'no-store' } : {};
    const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, Object.assign({ 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' }, extra));
    fs.createReadStream(file).pipe(res);
  });
}
// A minimal ZIP writer (no compression; video is already compressed). Streams each file, so nothing large sits in memory.
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crcUpdate = (crc, buf) => { for (let i = 0; i < buf.length; i++) crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8); return crc; };
async function zipTo(res, entries) {
  const central = []; let offset = 0; const w = (b) => { offset += b.length; return res.write(b) ? null : new Promise((r) => res.once('drain', r)); };
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8'), at = offset, head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0808, 6); head.writeUInt16LE(0, 8); head.writeUInt32LE(0x00210000, 10); head.writeUInt16LE(name.length, 26);
    await w(Buffer.concat([head, name])); let crc = 0xffffffff, size = 0;
    if (e.data) { crc = crcUpdate(crc, e.data); size = e.data.length; await w(e.data); }
    else for await (const chunk of fs.createReadStream(e.file)) { crc = crcUpdate(crc, chunk); size += chunk.length; await w(chunk); }
    crc = (crc ^ 0xffffffff) >>> 0; const dd = Buffer.alloc(16); dd.writeUInt32LE(0x08074b50, 0); dd.writeUInt32LE(crc, 4); dd.writeUInt32LE(size, 8); dd.writeUInt32LE(size, 12); await w(dd);
    central.push({ name, crc, size, at });
  }
  const start = offset;
  for (const c of central) { const h = Buffer.alloc(46); h.writeUInt32LE(0x02014b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(20, 6); h.writeUInt16LE(0x0808, 8); h.writeUInt32LE(0x00210000, 12); h.writeUInt32LE(c.crc, 16); h.writeUInt32LE(c.size, 20); h.writeUInt32LE(c.size, 24); h.writeUInt16LE(c.name.length, 28); h.writeUInt32LE(c.at, 42); await w(Buffer.concat([h, c.name])); }
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length, 8); end.writeUInt16LE(central.length, 10); end.writeUInt32LE(offset - start, 12); end.writeUInt32LE(start, 16); res.end(end);
}
// The canvas: free-form nodes wired together (prompts, references, image steps, descriptions, storyboard panels,
// notes). Only known node types, ports and fields are kept; media must exist.
const NODE_TYPES = { prompt: { out: 'text' }, list: { out: 'text' }, ref: { out: 'image' }, image: { in: ['prompt', 'refs'], out: 'image' }, describe: { in: ['image'], out: 'text' }, compare: { in: ['a', 'b'] }, panel: { in: ['image'], out: 'image' }, note: {} };
function cleanCanvas(c) {
  c = c && typeof c === 'object' ? c : {}; const text = (x, n) => (typeof x === 'string' ? x : '').slice(0, n), num = (x, lo, hi) => Math.max(lo, Math.min(hi, Number(x) || 0)), isId = (x) => typeof x === 'string' && /^[\w-]{1,40}$/.test(x);
  const isMedia = (id) => typeof id === 'string' && P.media && P.media[id] && P.media[id].kind === 'image';
  const nodes = (Array.isArray(c.nodes) ? c.nodes : []).filter((n) => n && isId(n.id) && NODE_TYPES[n.type]).slice(0, 400).map((n) => {
    const d = n.data && typeof n.data === 'object' ? n.data : {}, o = { id: n.id, type: n.type, x: Math.round(num(n.x, -1e5, 1e5)), y: Math.round(num(n.y, -1e5, 1e5)), title: text(n.title, 80), data: {} };
    if (n.type === 'prompt' || n.type === 'note' || n.type === 'describe' || n.type === 'list') o.data.text = text(d.text, 8000);
    if (n.type === 'compare') o.data.pos = Math.round(num(d.pos == null ? 50 : d.pos, 0, 100));
    if (n.type === 'ref') { if (d.sid && P.subjects[d.sid]) o.data.sid = d.sid; if (isMedia(d.media)) o.data.media = d.media; o.data.use = text(d.use, 600); }
    if (n.type === 'image') { o.data.aspect = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'].includes(d.aspect) ? d.aspect : ''; o.data.history = (Array.isArray(d.history) ? d.history : []).filter(isMedia).slice(-12); if (isMedia(d.image)) o.data.image = d.image; o.data.n = Math.round(num(d.n || 1, 1, 4)); }
    if (n.type === 'panel') { if (isId(d.sid)) o.data.sid = d.sid; if (isId(d.pid)) o.data.pid = d.pid; }
    if (n.type === 'note') { o.data.w = Math.round(num(d.w || 240, 140, 900)); o.data.h = Math.round(num(d.h || 140, 80, 900)); }
    return o; });
  const ids = new Set(nodes.map((n) => n.id)), byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edges = (Array.isArray(c.edges) ? c.edges : []).filter((e) => e && isId(e.id) && ids.has(e.a) && ids.has(e.b) && e.a !== e.b && NODE_TYPES[byId[e.a].type].out && (NODE_TYPES[byId[e.b].type].in || []).includes(e.bp)).slice(0, 1200).map((e) => ({ id: e.id, a: e.a, b: e.b, bp: e.bp }));
  const v = c.view && typeof c.view === 'object' ? c.view : {};
  const held = [...new Set((Array.isArray(c.held) ? c.held : []).filter(isMedia))].slice(0, 300); // pictures an undo on the canvas could bring back
  const frames = {}; if (c.frames && typeof c.frames === 'object') for (const [sid, xy] of Object.entries(c.frames)) if (Array.isArray(xy) && (P.scenes || []).some((x) => x.id === sid)) frames[sid] = [Math.round(num(xy[0], -1e5, 1e5)), Math.round(num(xy[1], -1e5, 1e5))]; // where each board's frame sits
  return { nodes, edges, view: { x: Math.round(num(v.x, -1e6, 1e6)), y: Math.round(num(v.y, -1e6, 1e6)), z: Math.round(num(v.z || 1, 0.15, 2.5) * 100) / 100 }, held, frames };
}
function cleanCanvases(cs) { const out = {}; if (cs && typeof cs === 'object') for (const [k, v] of Object.entries(cs)) if (/^\d{1,3}$/.test(k)) out[k] = cleanCanvas(v); return out; }
// Episodes: a title, a code (101, 102…) and the script they are drafted from. Their boards are the scenes with that episode number.
function cleanEpisodes(e) {
  const out = {}, src = e && typeof e === 'object' ? e : {};
  for (const k of Object.keys(src)) { const n = Math.floor(Number(k)); if (!(n >= 1 && n <= 999)) continue; const x = src[k] || {}; out[n] = { title: String(x.title || '').slice(0, 120), code: String(x.code || 100 + n).slice(0, 8), script: String(x.script || '').slice(0, 120000), notes: String(x.notes || '').slice(0, 6000), by: String(x.by || '').slice(0, 200), draft: String(x.draft || '').slice(0, 40) }; }
  for (const s of P.scenes || []) if (!out[s.episode]) out[s.episode] = { title: '', code: String(100 + s.episode), script: '' }; // episodes that only exist as scene numbers
  return out;
}
// A full script split into episodes at its "EPISODE 101" headings; without headings it is all episode 1.
function splitEpisodes(text) {
  const t = String(text || '').replace(/\r\n?/g, '\n'), re = /^\s*(?:#{1,3}\s*)?EPISODE\s+(\d+)\s*[:.\-–—]?\s*["“]?([^"”\n]*)["”]?\s*$/gim, marks = []; let m;
  while ((m = re.exec(t))) marks.push({ at: m.index, num: Number(m[1]), title: m[2].trim() });
  const seen = new Set(); const uniq = marks.filter((x) => (seen.has(x.num) ? false : seen.add(x.num))); // a title card may repeat the heading
  if (!uniq.length) return t.trim() ? [{ n: 1, code: '101', title: '', script: t.trim() }] : [];
  return uniq.map((x, i) => { const n = x.num > 100 ? x.num % 100 || i + 1 : x.num; const end = i + 1 < uniq.length ? uniq[i + 1].at : t.length; return { n, code: String(x.num > 100 ? x.num : 100 + n), title: x.title, script: t.slice(x.at, end).trim() }; });
}
function addSubjectNamed(name, kind) { // finds a cast entry by name, or adds one
  const low = String(name || '').trim().toLowerCase(); if (!low) return null;
  const hit = Object.keys(P.subjects).find((id) => P.subjects[id].named && (SH.forms(P.subjects[id]).includes(low) || (P.subjects[id].group || '').toLowerCase() === low)); if (hit) return hit;
  const id = uid('u_'); kind = SH.KINDS[kind] ? kind : 'person'; P.subjects[id] = { tag: '', name: String(name).trim().slice(0, 80), kind, aliases: '', note: SH.KINDS[kind][1], named: true, media: [] }; P.subjects[id].tag = uniqueTag(name, id); return id;
}
let balanceCache = { at: 0, value: null, router: null };
// The film's one camera look: only the known fields, as short plain text.
function cleanCamera(c) { const out = {}; for (const [k] of SH.CAMERA) { const v = c && typeof c[k] === 'string' ? c[k].replace(/\s+/g, ' ').trim().slice(0, 120) : ''; if (v) out[k] = v; } return out; }
// A sequence: scenes in one place and time that share references (in a fixed order), a set line, background life, light, wardrobe and sound.
function cleanSequence(q) {
  const text = (x, n) => (typeof x === 'string' ? x : '').replace(/\s+/g, ' ').trim().slice(0, n);
  q.name = text(q.name, 80) || 'Sequence'; q.set = text(q.set, 500); q.life = text(q.life, 300); q.light = text(q.light, 300); q.sound = text(q.sound, 300);
  q.refs = [...new Set((Array.isArray(q.refs) ? q.refs : []).filter((id) => P.subjects[id]))].slice(0, 16);
  const looks = {}; for (const id in q.looks && typeof q.looks === 'object' ? q.looks : {}) if (P.subjects[id] && text(q.looks[id], 400)) looks[id] = text(q.looks[id], 400); q.looks = looks;
  return q;
}
// Groups scenes that run on in one place: a new sequence starts with each new episode, each scene heading (INT., EXT.,
// Interior, Exterior) and each newly named place. Scenes already in a sequence are left alone.
function autoSequences() {
  let cur = null, made = 0; const order = { place: 0, person: 1, prop: 2 }, manyEps = new Set(P.scenes.map((s) => s.episode)).size > 1;
  const finish = () => { if (!cur) return; const q = cur.q; q.refs.sort((a, b) => (order[P.subjects[a].kind] ?? 3) - (order[P.subjects[b].kind] ?? 3)); cleanSequence(q); cur = null; };
  for (const s of P.scenes) {
    if (s.sequence && P.sequences[s.sequence]) { finish(); continue; }
    const att = SH.attached(s, P), place = att.find((id) => P.subjects[id].kind === 'place');
    const m = /\b(?:INT\.?\/EXT\.?|INT\.?|EXT\.?|Interior|Exterior)[\s,:]+([^.\n,(]{3,60})/i.exec(String(s.prompt || ''));
    const loc = m ? m[1].replace(/\s+-\s+.*$/, '').trim().toLowerCase() : place ? 'p:' + place : null;
    if (!cur || cur.ep !== s.episode || (loc && loc !== cur.loc)) {
      finish(); const id = uid('q_'), label = m ? m[1].replace(/\s+-\s+.*$/, '').trim() : place ? P.subjects[place].name : s.name || 'Sequence';
      P.sequences[id] = { name: SH.cap(label.toLowerCase() === label ? label : label.replace(/\b([A-Z])([A-Z']+)\b/g, (x, a, b) => a + b.toLowerCase())).slice(0, 60) + (manyEps ? ` (ep ${s.episode})` : ''), set: '', light: '', sound: '', refs: [], looks: {} };
      cur = { id, q: P.sequences[id], ep: s.episode, loc }; made++;
    }
    s.sequence = cur.id; for (const sid of att) if (!cur.q.refs.includes(sid)) cur.q.refs.push(sid);
  }
  finish(); return made;
}
// Panel text and order come from the page; which still a panel shows and whether it is approved only change through
// their own requests, so a still that finishes while you edit is never overwritten by an older copy of the panel.
function keepStills(s, incoming) {
  const old = {}; for (const x of s.panels || []) old[x.id] = x;
  return incoming.map((x) => { const o = x && old[x.id]; return Object.assign({}, x, o ? { still: o.still, stills: o.stills, approved: o.approved } : { still: null, stills: [], approved: false }); });
}
const SCENE_FIELDS = ['board', 'chars', 'setSid', 'setMedia', 'bset', 'blight', 'bsound', 'sendMode', 'vo', 'sequence', 'panels', 'overview', 'startOnStill', 'name', 'episode', 'duration', 'mode', 'prompt', 'voiceover', 'firstFrame', 'lastFrame', 'refs', 'notes', 'exclude', 'asked', 'continueFrom', 'look', 'audio', 'enhance', 'seed', 'chosen'];
function cleanScene(s) {
  for (const [k, max] of [['name', 200], ['prompt', 20000], ['voiceover', 5000]]) s[k] = (typeof s[k] === 'string' ? s[k] : s[k] == null || typeof s[k] === 'object' ? '' : String(s[k])).slice(0, max);
  s.seed = s.seed == null || typeof s.seed === 'object' ? '' : String(s.seed).trim().slice(0, 20);
  s.audio = s.audio !== false;
  s.duration = Number(s.duration); if (!Number.isFinite(s.duration)) s.duration = 5; s.episode = Math.max(1, Math.floor(Number(s.episode)) || 1);
  s.refs = [...new Set((s.refs || []).filter((id) => P.subjects[id]))];
  for (const k of ['exclude', 'asked']) s[k] = [...new Set((Array.isArray(s[k]) ? s[k] : []).filter((id) => P.subjects[id]))];
  const notes = {}; for (const id in s.notes || {}) if (P.subjects[id] && String(s.notes[id]).trim()) notes[id] = String(s.notes[id]).slice(0, 500); s.notes = notes;
  for (const k of ['firstFrame', 'lastFrame']) if (s[k] && !(P.media[s[k]] && P.media[s[k]].kind === 'image')) s[k] = null;
  s.continueFrom = !!s.continueFrom; const look = {}; for (const k in SH.LOOK) if (s.look && SH.LOOK[k][1].includes(s.look[k])) look[k] = s.look[k]; s.look = look;
  if (!(typeof s.sequence === 'string' && P.sequences[s.sequence])) s.sequence = null;
  s.overview = typeof s.overview === 'string' ? s.overview.replace(/\s+/g, ' ').trim().slice(0, 600) : ''; s.startOnStill = s.startOnStill !== false;
  const isStill = (id) => typeof id === 'string' && P.media[id] && P.media[id].kind === 'image';
  s.panels = (Array.isArray(s.panels) ? s.panels : []).slice(0, 20).map((p) => { const c = SB.cleanPanel(p || {}, uid); if (!isStill(c.still)) c.still = null; c.stills = c.stills.filter(isStill); if (c.still && !c.stills.includes(c.still)) c.stills.push(c.still); if (!c.still) c.approved = false; return c; });
  if (s.panels.length) s.duration = SH.panelSeconds(s); // the clip is as long as its panels
  // a board: up to 3 character slots (each a cast entry and what they wear here), a set slot, its own set, light and sound lines
  s.board = !!s.board; const line = (x, n) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '');
  s.chars = (Array.isArray(s.chars) ? s.chars : []).filter((c) => c && P.subjects[c.sid]).slice(0, 3).map((c) => ({ sid: c.sid, outfit: line(c.outfit, 300) }));
  s.setSid = typeof s.setSid === 'string' && P.subjects[s.setSid] ? s.setSid : null; s.setMedia = typeof s.setMedia === 'string' && P.media[s.setMedia] && P.media[s.setMedia].kind === 'image' ? s.setMedia : null;
  s.bset = line(s.bset, 600); s.blight = line(s.blight, 300); s.bsound = line(s.bsound, 300); s.sendMode = s.sendMode === 'first' ? 'first' : 'refs';
  s.vo = typeof s.vo === 'string' && P.media[s.vo] && P.media[s.vo].kind === 'audio' ? s.vo : null;
  if (!['auto', 'text', 'frames', 'references'].includes(s.mode)) s.mode = 'auto';
  if (!['default', 'on', 'off'].includes(s.enhance)) s.enhance = 'default';
  if (s.chosen && !s.takes.some((t) => t.id === s.chosen)) s.chosen = null;
}
function needKey() { return !MOCK && !KEY ? 'No API key found. Put SAND_API_KEY in the .env file and restart the server.' : null; }

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost'); const p = u.pathname, M = req.method;
    // Only accept requests addressed to this machine, and block cross-site writes.
    const host = (req.headers.host || '').split(':')[0].toLowerCase();
    if (!ALLOWED_HOSTS.includes(host) && !(HOSTED && !process.env.RAILWAY_PUBLIC_DOMAIN && !process.env.ALLOWED_HOSTS)) { res.writeHead(403); return res.end('Forbidden'); }
    if (M !== 'GET' && req.headers.origin && new URL(req.headers.origin).hostname.toLowerCase() !== host) { res.writeHead(403); return res.end('Forbidden'); }
    if (HOSTED) { res.setHeader('X-Frame-Options', 'DENY'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin'); }

    // ----- sign in -----
    if (PASSWORD) {
      const https = (req.headers['x-forwarded-proto'] || '').split(',')[0] === 'https', ip = clientIp(req);
      const html = (code, body, extra) => { res.writeHead(code, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {})); res.end(body); };
      if (p === '/login' && M === 'GET') return loggedIn(req) ? (res.writeHead(302, { Location: '/' }), res.end()) : html(200, LOGIN_PAGE(''));
      if (p === '/login' && M === 'POST') {
        if (tooMany(ip)) { req.resume(); return html(429, LOGIN_PAGE('Too many tries. Wait ten minutes and try again.')); }
        const chunks = []; let n = 0; for await (const c of req) { n += c.length; if (n > 4096) break; chunks.push(c); }
        const given = new URLSearchParams(Buffer.concat(chunks).toString('utf8')).get('password') || '';
        if (!same(given, PASSWORD)) { attempts.get(ip).push(Date.now()); return html(401, LOGIN_PAGE('That password is not right.')); }
        const exp = Date.now() + SESSION_DAYS * 86400000, sid = crypto.randomBytes(12).toString('hex');
        res.writeHead(302, { Location: '/', 'Set-Cookie': `sg_session=${exp}.${sid}.${sign(exp, sid)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${https ? '; Secure' : ''}` }); return res.end();
      }
      if (p === '/logout') { const cur = session(req); if (cur) revoke(cur.sid, cur.exp); res.writeHead(302, { Location: '/login', 'Set-Cookie': 'sg_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }); return res.end(); }
      if (!loggedIn(req)) { if (p.startsWith('/api/') || p.startsWith('/files/')) { req.resume(); return send(res, 401, { error: 'Signed out. Reload the page and sign in again.' }); } res.writeHead(302, { Location: '/login' }); return res.end(); }
    }

    let m;
    if (M === 'GET' && p === '/') return serveFile(req, res, path.join(ROOT, 'public', 'index.html'), true);
    if (M === 'GET' && (m = p.match(/^\/(app\.js|app\.css|shared\.js|board\.js|canvas\.js|studio\.js|script\.js)$/))) return serveFile(req, res, path.join(ROOT, 'public', m[1]), true);
    if (M === 'GET' && p === '/vendor/richtext.js') return serveFile(req, res, path.join(ROOT, 'public', 'vendor', 'richtext.js'), true); // the text editor (TipTap), bundled into one file
    if (M === 'GET' && (m = p.match(/^\/vendor\/fonts\/(commissioner|crimson-pro|spline-sans-mono)\.woff2$/))) { res.setHeader('Cache-Control', 'public, max-age=604800'); return serveFile(req, res, path.join(ROOT, 'public', 'vendor', 'fonts', m[1] + '.woff2')); } // the studio's three fonts (SIL Open Font License)
    if (M === 'GET' && p === '/favicon.ico') { res.writeHead(204); return res.end(); }
    if (M === 'GET' && (m = p.match(/^\/files\/(uploads|videos)\/([\w.-]+)$/))) return serveFile(req, res, path.join(m[1] === 'uploads' ? UP : VID, path.basename(m[2])));
    if (M === 'GET' && p === '/api/state') return send(res, 200, { project: P, config: { hasKey: !!KEY, mock: MOCK, model: MODEL, login: !!PASSWORD, hosted: HOSTED, ffmpeg: FFMPEG, canUndo: !!trash, refineEngine: llm.available() ? 'ai' : 'builtin', stills: SB.hasRouter(), stillModel: SB.STILL_MODEL(), reviews: SB.hasRouter() && FFMPEG, reviewModel: SB.REVIEW_MODEL() } });

    if (M === 'PATCH' && p === '/api/project') {
      const b = await readJson(req);
      if (typeof b.name === 'string') P.name = b.name.slice(0, 200);
      if (typeof b.story === 'string') P.story = b.story.slice(0, 8000);
      if (typeof b.boardFirst === 'boolean') P.boardFirst = b.boardFirst;
      if (typeof b.checklistFirst === 'boolean') P.checklistFirst = b.checklistFirst; // the ready-to-generate checklist must be complete before a clip is generated
      if (b.camera && typeof b.camera === 'object') P.camera = cleanCamera(b.camera); // one camera look for the whole film
      if (typeof b.logline === 'string') P.logline = b.logline.slice(0, 600);
      if (b.episodeLength != null) P.episodeLength = Math.max(30, Math.min(1800, Number(b.episodeLength) || 150));
      if (b.poster === null || (typeof b.poster === 'string' && P.media[b.poster] && P.media[b.poster].kind === 'image')) P.poster = b.poster;
      if (b.canvas && typeof b.canvas === 'object') P.canvas = cleanCanvas(b.canvas);
      if (b.canvases && typeof b.canvases === 'object') for (const [k, v] of Object.entries(b.canvases)) { if (/^\d{1,3}$/.test(k) && v && typeof v === 'object') P.canvases[k] = cleanCanvas(v); }
      if (b.canvas || b.canvases) for (const id of Object.keys(P.media)) if (P.media[id].canvas && !mediaInUse(id)) dropMedia(id);
      if (typeof b.always === 'string') P.always = b.always.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 8).join('\n').slice(0, 1200); // lines added to every scene of the series // what the series is about, from the setup steps
      if (['realtime', 'batch'].includes(b.pricingMode)) P.pricingMode = b.pricingMode;
      if (['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'].includes(b.aspectRatio)) P.aspectRatio = b.aspectRatio;
      if (Array.isArray(b.ignoredNames)) P.ignoredNames = b.ignoredNames.filter((x) => typeof x === 'string').slice(0, 200);
      if (b.rates) for (const k of ['realtime', 'batch']) { const v = Number(b.rates[k]); if (v >= 0 && v < 100) P.rates[k] = v; }
      save(); return send(res, 200, { ok: true });
    }

    // ----- scenes -----
    if (M === 'POST' && p === '/api/scenes') {
      const b = await readJson(req); let s; const src = b.copyOf && sceneById(b.copyOf), after = b.after && sceneById(b.after);
      if (src) { s = newScene(JSON.parse(JSON.stringify(src))); s.id = uid('s_'); s.takes = []; s.chosen = null; s.name = src.name + ' copy'; P.scenes.splice(P.scenes.indexOf(src) + 1, 0, s); }
      else if (b.board) { const ep = Math.max(1, Math.floor(Number(b.episode)) || 1), last = [...P.scenes].reverse().find((x) => x.episode === ep); s = newScene({ episode: ep, board: true, name: String(b.name || 'New board').slice(0, 80) }); P.scenes.splice(after ? P.scenes.indexOf(after) + 1 : last ? P.scenes.indexOf(last) + 1 : P.scenes.length, 0, s); if (!P.episodes[ep]) P.episodes[ep] = { title: '', code: String(100 + ep), script: '' }; }
      else { const prev = after || P.scenes[P.scenes.length - 1]; s = newScene({ episode: prev ? prev.episode : 1 }); P.scenes.splice(after ? P.scenes.indexOf(after) + 1 : P.scenes.length, 0, s); }
      save(); return send(res, 200, { scene: s });
    }
    if (M === 'POST' && p === '/api/scenes/bulk') { // the same change to several scenes at once
      const b = await readJson(req); const set = b.set || {}; let n = 0;
      for (const id of b.ids || []) { const s = sceneById(id); if (!s) continue; for (const k of ['episode', 'duration', 'audio', 'enhance', 'mode', 'sequence']) if (k in set) s[k] = set[k]; cleanScene(s); n++; }
      save(); return send(res, 200, { changed: n });
    }
    // ----- the storyboard -----
    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/panels\/draft$/))) { // proposes panels from the scene's description and keeps them; the stills are not touched
      const s = sceneById(m[1]); if (!s) return send(res, 404, { error: 'Scene not found.' });
      const b = await readJson(req); if (s.panels.length && !b.replace) return send(res, 400, { error: 'This scene already has panels.' });
      try {
        const r = await SB.draftPanels(s, P, uid), t = sceneById(m[1]); if (!t) return send(res, 404, { error: 'Scene not found.' });
        t.panels = r.panels; if (r.overview) t.overview = r.overview; cleanScene(t); save();
        return send(res, 200, { scene: t, engine: r.engine, lost: r.lost });
      } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/panels\/([\w]+)\/still$/))) { // a new still for one panel, drawn from the same references the video uses
      const s = sceneById(m[1]), pn = s && s.panels.find((x) => x.id === m[2]); if (!pn) return send(res, 404, { error: 'Panel not found.' });
      if (!pn.action.trim() && !pn.dialogue.length) return send(res, 400, { error: 'Describe what this panel shows first.' });
      try {
        const r = await SB.makeStill(s, pn, P, { UP }), id = uid('m_'), file = id + r.ext;
        await fsp.writeFile(path.join(UP, file), r.buf);
        P.media[id] = { file, name: `Still: ${s.name || 'scene'}, panel ${s.panels.indexOf(pn) + 1}`, mime: r.mime, kind: 'image', bytes: r.buf.length, duration: null, assetId: null, panelOf: pn.id, cost: r.cost, refs: r.refs };
        P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4);
        const t = sceneById(m[1]), q = t && t.panels.find((x) => x.id === m[2]); // the scene may have changed while the picture was made
        if (q) { q.stills = (q.stills || []).concat(id).slice(-8); q.still = id; q.approved = false; }
        save(); return send(res, 200, { panel: q || null, media: P.media[id], id, cost: r.cost });
      } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/panels\/([\w]+)\/pick$/))) { // show an earlier still, and approve or unapprove the one shown
      const s = sceneById(m[1]), pn = s && s.panels.find((x) => x.id === m[2]); if (!pn) return send(res, 404, { error: 'Panel not found.' });
      const b = await readJson(req);
      if (typeof b.still === 'string') { if (!pn.stills.includes(b.still)) return send(res, 400, { error: 'That still does not belong to this panel.' }); if (pn.still !== b.still) { pn.still = b.still; pn.approved = false; } }
      if (typeof b.approved === 'boolean') { if (b.approved && b.forStill && b.forStill !== pn.still) return send(res, 409, { error: 'The still changed. Look at the new one before approving.' }); pn.approved = b.approved && !!pn.still; }
      save(); return send(res, 200, { panel: pn });
    }
    if (M === 'POST' && (m = p.match(/^\/api\/takes\/([\w]+)\/review$/))) {
      const f = findTake(m[1]); if (!f || !f.t.video) return send(res, 400, { error: 'Only a finished take with video can be reviewed.' });
      queueReview(f.t); return send(res, 200, { review: f.t.review });
    }
    // ----- shows, episodes, boards -----
    if (M === 'GET' && p === '/api/balance') { // Sand.ai's and OpenRouter's balances, read at most once a minute
      if (Date.now() - balanceCache.at > 60000) {
        balanceCache = { at: Date.now(), value: null, router: null };
        if (!MOCK && KEY) { try { const r = await sand('GET', '/v1/balance'); balanceCache.value = r.data && r.data.availableBalance != null ? Number(r.data.availableBalance) : null; } catch (e) { /* shown as unknown */ } }
        if (SB.hasRouter()) balanceCache.router = await SB.routerBalance().catch(() => null);
      }
      return send(res, 200, { balance: balanceCache.value, router: balanceCache.router });
    }
    if (M === 'POST' && p === '/api/shows/poster') {
      try { const r = await SB.makePoster(P, { UP }), id = uid('m_'), file = id + r.ext; await fsp.writeFile(path.join(UP, file), r.buf);
        P.media[id] = { file, name: 'Poster', mime: r.mime, kind: 'image', bytes: r.buf.length, duration: null, assetId: null, cost: r.cost }; P.poster = id; P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4); save(); return send(res, 200, { id, media: P.media[id], cost: r.cost }); }
      catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && p === '/api/episodes') {
      const b = await readJson(req), n = Math.max(0, ...Object.keys(P.episodes).map(Number)) + 1;
      P.episodes[n] = { title: String(b.title || '').slice(0, 120), code: String(b.code || 100 + n).slice(0, 8), script: String(b.script || '').slice(0, 120000) };
      save(); return send(res, 200, { n, episode: P.episodes[n] });
    }
    if ((m = p.match(/^\/api\/episodes\/(\d+)$/))) {
      const n = Number(m[1]), ep = P.episodes[n]; if (!ep) return send(res, 404, { error: 'Episode not found.' });
      if (M === 'PATCH') { const b = await readJson(req); for (const k of ['title', 'code', 'script', 'notes', 'by', 'draft']) if (typeof b[k] === 'string') ep[k] = b[k].slice(0, { script: 120000, notes: 6000, by: 200, title: 120, draft: 40 }[k] || 8); save(); return send(res, 200, { episode: ep }); } // notes: the idea box; by and draft: the cover
      if (M === 'DELETE') { if (P.scenes.some((s) => s.episode === n)) return send(res, 400, { error: 'This episode still has boards. Delete them first.' }); delete P.episodes[n]; save(); return send(res, 200, { ok: true }); }
    }
    if (M === 'POST' && (m = p.match(/^\/api\/episodes\/(\d+)\/boards\/draft$/))) { // boards from the episode's script; nothing is generated
      const n = Number(m[1]), ep = P.episodes[n]; if (!ep) return send(res, 404, { error: 'Episode not found.' });
      const b = await readJson(req), append = !!b.append, text = String(typeof b.text === 'string' && b.text.trim() ? b.text : ep.script).replace(/\[\[[\s\S]*?\]\]/g, ''); // a scene sent from the script editor adds boards; [[notes]] are the writer's own
      if (!append && P.scenes.some((s) => s.episode === n)) return send(res, 400, { error: 'This episode already has boards.' });
      try {
        const r = await SB.draftBoards(text, P, uid), made = [];
        if (!append && P.scenes.some((s) => s.episode === n)) return send(res, 400, { error: 'This episode already has boards.' });
        for (const bd of r.boards) {
          const setSid = bd.place ? addSubjectNamed(bd.place, 'place') : null, chars = bd.characters.map((c) => { const sid = addSubjectNamed(c, 'person'); const o = Object.entries(bd.outfits || {}).find(([k]) => k.toLowerCase() === c.toLowerCase()); return { sid, outfit: o ? String(o[1]).slice(0, 300) : '' }; }).filter((c) => c.sid);
          const s = newScene({ episode: n, board: true, name: bd.name || 'Board', chars, setSid, bset: bd.set, blight: bd.light, bsound: bd.sound, overview: bd.overview, panels: bd.panels, prompt: bd.panels.map((x) => x.action).join(' ') });
          cleanScene(s); made.push(s);
        }
        const last = [...P.scenes].reverse().find((x) => (append ? x.episode <= n : x.episode < n)), at = last ? P.scenes.indexOf(last) + 1 : 0; P.scenes.splice(at, 0, ...made); save();
        if (append) return send(res, 200, { boards: made.length, engine: r.engine, lost: r.lost, ids: made.map((x) => x.id) });
        return send(res, 200, { boards: made.length, engine: r.engine, lost: r.lost });
      } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/board$/))) { // an older scene becomes a board, its slots filled from its sequence; no AI
      const s = sceneById(m[1]); if (!s) return send(res, 404, { error: 'Scene not found.' });
      if (!s.board) {
        const q = SH.seqOf(s, P), att = SH.attached(s, P), looks = SH.looksOf(s, P);
        s.board = true; s.setSid = (q ? q.refs : att).find((id) => P.subjects[id] && P.subjects[id].kind === 'place') || null;
        s.chars = att.filter((id) => P.subjects[id] && (P.subjects[id].kind || 'person') === 'person').slice(0, 3).map((sid) => ({ sid, outfit: looks[sid] || '' }));
        if (q) { s.bset = q.set; s.blight = q.light; s.bsound = q.sound; }
        if (s.panels.length > 6) s.panels = s.panels.slice(0, 6);
        cleanScene(s); save();
      }
      return send(res, 200, { scene: s });
    }
    if (M === 'POST' && p === '/api/library/generate') { // a picture into the library, from a prompt and optional references
      const b = await readJson(req), images = (Array.isArray(b.images) ? b.images : []).slice(0, 10).filter((x) => x && P.media[x.media] && P.media[x.media].kind === 'image').map((x) => ({ file: P.media[x.media].file, mime: P.media[x.media].mime, label: String(x.label || '').slice(0, 600) }));
      if (!String(b.prompt || '').trim()) return send(res, 400, { error: 'Describe the picture first.' });
      try { const r = await SB.generateImage({ prompt: String(b.prompt).slice(0, 8000), images, aspect: ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16', '2:3'].includes(b.aspect) ? b.aspect : P.aspectRatio }, { UP }), id = uid('m_'), file = id + r.ext;
        await fsp.writeFile(path.join(UP, file), r.buf); P.media[id] = { file, name: String(b.prompt).slice(0, 60), mime: r.mime, kind: 'image', bytes: r.buf.length, duration: null, assetId: null, cost: r.cost, prompt: String(b.prompt).slice(0, 2000) };
        P.library.push(id); P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4); save(); return send(res, 200, { id, media: P.media[id], cost: r.cost });
      } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'DELETE' && (m = p.match(/^\/api\/library\/([\w]+)$/))) { P.library = P.library.filter((x) => x !== m[1]); if (P.media[m[1]] && !mediaInUse(m[1])) dropMedia(m[1]); save(); return send(res, 200, { ok: true }); }
    // ----- the canvas -----
    if (M === 'POST' && p === '/api/canvas/image') { // one picture from a prompt and labelled reference images
      const b = await readJson(req), list = (Array.isArray(b.images) ? b.images : []).slice(0, 10);
      const images = list.filter((x) => x && P.media[x.media] && P.media[x.media].kind === 'image' && P.media[x.media].file).map((x) => ({ file: P.media[x.media].file, mime: P.media[x.media].mime, label: String(x.label || '').slice(0, 600) }));
      const prompt = String(b.prompt || '').slice(0, 12000); if (!prompt.trim() && !images.length) return send(res, 400, { error: 'Wire a prompt or a reference into this step first.' });
      const aspect = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'].includes(b.aspect) ? b.aspect : P.aspectRatio;
      try {
        const r = await SB.generateImage({ prompt, images, aspect }, { UP }), id = uid('m_'), file = id + r.ext;
        await fsp.writeFile(path.join(UP, file), r.buf);
        P.media[id] = { file, name: 'Canvas image', mime: r.mime, kind: 'image', bytes: r.buf.length, duration: null, assetId: null, canvas: true, cost: r.cost, prompt: prompt.slice(0, 2000) };
        P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4); save(); // kept until the canvas stops using it
        return send(res, 200, { id, media: P.media[id], cost: r.cost });
      } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && p === '/api/canvas/describe') {
      const b = await readJson(req), md = P.media[b.media]; if (!md || md.kind !== 'image') return send(res, 400, { error: 'Wire an image into this step first.' });
      try { const r = await SB.describeImage(path.join(UP, md.file), md.mime); P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4); save(); return send(res, 200, r); } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'GET' && (m = p.match(/^\/api\/scenes\/([\w]+)\/panels\/([\w]+)\/recipe$/))) {
      const s = sceneById(m[1]), pn = s && s.panels.find((x) => x.id === m[2]); if (!pn) return send(res, 404, { error: 'Panel not found.' });
      return send(res, 200, SB.recipe(s, pn, P));
    }
    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/panels\/([\w]+)\/adopt$/))) { // a picture made on the canvas becomes this panel's still (not approved yet)
      const s = sceneById(m[1]), pn = s && s.panels.find((x) => x.id === m[2]); if (!pn) return send(res, 404, { error: 'Panel not found.' });
      const b = await readJson(req); if (!(P.media[b.media] && P.media[b.media].kind === 'image')) return send(res, 400, { error: 'That picture is not in this project.' });
      if (!pn.stills.includes(b.media)) pn.stills = pn.stills.concat(b.media).slice(-8); pn.still = b.media; pn.approved = false; P.media[b.media].panelOf = pn.id;
      save(); return send(res, 200, { panel: pn });
    }
    // ----- sequences -----
    if (M === 'POST' && p === '/api/sequences') {
      const b = await readJson(req), id = uid('q_'); P.sequences[id] = cleanSequence({ name: b.name, set: b.set, light: b.light, sound: b.sound, refs: b.refs, looks: b.looks });
      for (const sid of Array.isArray(b.scenes) ? b.scenes : []) { const s = sceneById(sid); if (s) s.sequence = id; }
      save(); return send(res, 200, { id, sequence: P.sequences[id] });
    }
    if (M === 'POST' && p === '/api/sequences/auto') { const made = autoSequences(); save(); return send(res, 200, { made }); }
    if ((m = p.match(/^\/api\/sequences\/([\w]+)$/))) {
      const q = P.sequences[m[1]]; if (!q) return send(res, 404, { error: 'Sequence not found.' });
      if (M === 'PATCH') {
        const b = await readJson(req); for (const k of ['name', 'set', 'life', 'light', 'sound', 'refs', 'looks']) if (k in b) q[k] = b[k]; cleanSequence(q);
        if (Array.isArray(b.scenes)) for (const s of P.scenes) { if (b.scenes.includes(s.id)) s.sequence = m[1]; else if (s.sequence === m[1]) s.sequence = null; }
        save(); return send(res, 200, { sequence: q });
      }
      if (M === 'DELETE') { delete P.sequences[m[1]]; for (const s of P.scenes) if (s.sequence === m[1]) s.sequence = null; save(); return send(res, 200, { ok: true }); } // the scenes stay; they just stop sharing
    }
    if (M === 'POST' && p === '/api/scenes/merge') { // neighbouring scenes become one longer clip; their takes are kept on it
      const b = await readJson(req), list = (Array.isArray(b.ids) ? b.ids : []).map(sceneById).filter(Boolean).sort((x, y) => P.scenes.indexOf(x) - P.scenes.indexOf(y));
      if (list.length < 2) return send(res, 400, { error: 'Choose two or more scenes to merge.' });
      const at = P.scenes.indexOf(list[0]); if (list.some((s, i) => P.scenes[at + i] !== s)) return send(res, 400, { error: 'Only scenes next to each other can be merged.' });
      if (list.some((s) => s.takes.some((t) => ACTIVE.has(t.status)))) return send(res, 400, { error: 'One of these scenes has a take still running.' });
      const secs = list.reduce((n, s) => n + (Number(s.duration) || 0), 0); if (secs > 30) return send(res, 400, { error: `Together these are ${secs} seconds. A clip can be 30 at most.` });
      const first = list[0], uniq = (k) => [...new Set(list.flatMap((s) => s[k] || []))];
      const merged = newScene(Object.assign(JSON.parse(JSON.stringify(first)), { id: uid('s_'), name: `${first.name || 'Scene'} + ${list.length - 1} more`.slice(0, 200), duration: secs, prompt: list.map((s) => String(s.prompt || '').trim()).filter(Boolean).join('\n\n'),
        voiceover: list.map((s) => s.voiceover).filter(Boolean).join('\n'), refs: uniq('refs'), exclude: list.map((s) => s.exclude || []).reduce((a, x) => a.filter((id) => x.includes(id))), asked: uniq('asked'), notes: Object.assign({}, ...list.map((s) => s.notes || {})),
        lastFrame: null, chosen: null, takes: list.flatMap((s) => s.takes), overview: '',
        panels: list.every((s) => (s.panels || []).length) ? list.flatMap((s) => s.panels) : [] })); // panels carry over only when every scene has them, so the clip length stays right
      P.scenes.splice(at, list.length, merged); cleanScene(merged); trash = null; save(); return send(res, 200, { scene: merged });
    }
    if (M === 'POST' && p === '/api/undo-delete') {
      if (!trash) return send(res, 400, { error: 'Nothing to undo.' });
      P.scenes.splice(Math.min(trash.index, P.scenes.length), 0, trash.scene); const s = trash.scene; trash = null; cleanScene(s); save();
      return send(res, 200, { scene: s });
    }
    if ((m = p.match(/^\/api\/scenes\/([\w]+)$/))) {
      const s = sceneById(m[1]); if (!s) return send(res, 404, { error: 'Scene not found.' });
      if (M === 'PATCH') { const b = await readJson(req); if (Array.isArray(b.panels)) b.panels = keepStills(s, b.panels); for (const k of SCENE_FIELDS) if (k in b) s[k] = b[k]; cleanScene(s); save(); return send(res, 200, { ok: true }); }
      if (M === 'DELETE') {
        if (s.takes.some((t) => ACTIVE.has(t.status))) return send(res, 400, { error: 'This scene has a take still running.' });
        trash = { scene: s, index: P.scenes.indexOf(s) }; P.scenes.splice(trash.index, 1); save(); return send(res, 200, { ok: true });
      }
    }
    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/move$/))) {
      const s = sceneById(m[1]); const b = await readJson(req); if (!s) return send(res, 404, { error: 'Scene not found.' });
      const i = P.scenes.indexOf(s), j = i + (b.dir < 0 ? -1 : 1);
      if (j >= 0 && j < P.scenes.length) { P.scenes.splice(i, 1); P.scenes.splice(j, 0, s); save(); }
      return send(res, 200, { ok: true });
    }

    // ----- media and subjects -----
    if (M === 'POST' && p === '/api/media') { // raw file body; ?name= &subject=<id> | &newSubject=1 &where= &duration=
      const type = TYPES[(req.headers['content-type'] || '').split(';')[0].trim()];
      if (!type) { req.resume(); return send(res, 400, { error: 'Use PNG, JPEG or WebP images, MP4 or MOV video, or WAV or MP3 audio.' }); }
      const [kind, ext, maxMb] = type, q = u.searchParams, sid = q.get('subject');
      if (sid && !P.subjects[sid]) { req.resume(); return send(res, 404, { error: 'Subject not found.' }); }
      const id = uid('m_'), file = id + ext; let bytes;
      try { bytes = await receiveFile(req, path.join(UP, file), maxMb * 1024 * 1024); }
      catch (e) { return send(res, 400, { error: kind === 'image' ? 'Images must be under 30 MB.' : kind === 'video' ? 'Videos can be up to 200 MB.' : 'Audio clips can be up to 15 MB.' }); }
      const name = String(q.get('name') || file).slice(0, 160), dur = Number(q.get('duration'));
      P.media[id] = { file, name, mime: (req.headers['content-type'] || '').split(';')[0].trim(), kind, bytes, duration: isFinite(dur) && dur > 0 ? Math.round(dur * 10) / 10 : null, assetId: null };
      let subjectId = null;
      if (sid) { P.subjects[sid].media.push({ id, where: String(q.get('where') || '').slice(0, 80) }); subjectId = sid; }
      else if (q.get('newSubject')) { // a new subject that still needs a name before it can be used
        subjectId = uid('u_'); P.subjects[subjectId] = { tag: '', name: '', kind: kind === 'video' ? 'camera' : kind === 'audio' ? 'sound' : 'person', aliases: '', note: '', named: false, media: [{ id, where: '' }] };
        P.subjects[subjectId].tag = uniqueTag(name, subjectId);
      }
      if (q.get('library') && !subjectId) P.library.push(id);
      save(); return send(res, 200, { id, media: P.media[id], subjectId, subject: subjectId ? P.subjects[subjectId] : null });
    }
    if (M === 'DELETE' && (m = p.match(/^\/api\/media\/([\w]+)$/))) {
      if (!P.media[m[1]]) return send(res, 404, { error: 'File not found.' });
      for (const s of Object.values(P.subjects)) s.media = s.media.filter((x) => x.id !== m[1]);
      for (const s of P.scenes) { if (s.firstFrame === m[1]) s.firstFrame = null; if (s.lastFrame === m[1]) s.lastFrame = null; }
      dropMedia(m[1]); save(); return send(res, 200, { ok: true });
    }
    if (M === 'POST' && p === '/api/subjects') {
      const b = await readJson(req), id = uid('u_'), name = String(b.name || '').trim().slice(0, 80);
      const kind = SH.KINDS[b.kind] ? b.kind : 'person';
      P.subjects[id] = { tag: '', name, kind, aliases: '', group: String(b.group || '').trim().slice(0, 80), note: String(b.note || (name ? SH.KINDS[kind][1] : '')).slice(0, 400), named: !!name, media: [] };
      P.subjects[id].tag = uniqueTag(b.tag || name || 'subject', id);
      save(); return send(res, 200, { id, subject: P.subjects[id] });
    }
    if (M === 'POST' && p === '/api/subjects/tag') { // name many uploads at once; a name that already exists adds the file to that character
      const b = await readJson(req); let named = 0, merged = 0;
      for (const it of (b.items || []).slice(0, 200)) {
        const u = P.subjects[it.subjectId], name = String(it.name || '').trim().slice(0, 80); if (!u || u.named || !name) continue;
        const where = String(it.where || '').slice(0, 80), low = name.toLowerCase();
        const target = Object.keys(P.subjects).find((id) => id !== it.subjectId && P.subjects[id].named && SH.forms(P.subjects[id]).includes(low));
        if (target) { // another photo of someone already named
          for (const x of u.media) if (!P.subjects[target].media.some((y) => y.id === x.id)) P.subjects[target].media.push({ id: x.id, where });
          delete P.subjects[it.subjectId]; merged++;
        } else {
          u.name = name; u.named = true; if (SH.KINDS[it.kind]) u.kind = it.kind; u.note = u.note || SH.KINDS[u.kind][1]; u.tag = uniqueTag(name, it.subjectId);
          u.media = u.media.map((x) => ({ id: x.id, where })); named++;
        }
      }
      save(); return send(res, 200, { named, merged });
    }
    if (M === 'POST' && (m = p.match(/^\/api\/subjects\/([\w]+)\/sheet$/))) { // a character sheet (four views), empty place or prop sheet, made by the still model; "description" is optional
      const u = P.subjects[m[1]]; if (!u) return send(res, 404, { error: 'Not found.' });
      if (!['person', 'place', 'prop'].includes(u.kind || 'person')) return send(res, 400, { error: 'Sheets are made for people, places and props.' });
      try {
        const b = await readJson(req), r = await SB.makeSheet(u, P, { UP }, String(b.description || '').slice(0, 1000)), id = uid('m_'), file = id + r.ext, kind = u.kind || 'person';
        await fsp.writeFile(path.join(UP, file), r.buf);
        P.media[id] = { file, name: `${{ person: 'Character sheet', place: 'Empty place', prop: 'Prop sheet' }[kind]}: ${u.name}`, mime: r.mime, kind: 'image', bytes: r.buf.length, duration: null, assetId: null, sheetOf: m[1], cost: r.cost };
        P.aiSpend = +((P.aiSpend || 0) + (r.cost || 0)).toFixed(4);
        const v = P.subjects[m[1]]; if (v) v.media = [{ id, where: kind === 'place' ? '' : SH.SHEET }].concat(v.media || []); // first, so it is the one sent first
        save(); return send(res, 200, { id, media: P.media[id], cost: r.cost, subject: v || null });
      } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if ((m = p.match(/^\/api\/subjects\/([\w]+)$/))) {
      const s = P.subjects[m[1]]; if (!s) return send(res, 404, { error: 'Subject not found.' });
      if (M === 'PATCH') {
        const b = await readJson(req); let newTag = null;
        if (typeof b.tag === 'string') {
          newTag = SH.slug(b.tag); if (!newTag) return send(res, 400, { error: 'A tag needs letters or numbers.' });
          if (Object.values(P.subjects).some((x) => x !== s && x.tag === newTag)) return send(res, 400, { error: `@${newTag} is already used by another subject.` });
        }
        if (typeof b.name === 'string') {
          const name = b.name.trim().slice(0, 80); if (!name) return send(res, 400, { error: 'A subject needs a name.' });
          // The first time a subject is named, its tag follows the name unless a tag was typed too.
          if (!s.named && newTag === null) newTag = uniqueTag(name, m[1]);
          // Prompts already written with the old name keep working: it becomes another name for the subject.
          if (s.named && s.name && s.name.toLowerCase() !== name.toLowerCase()) s.aliases = [s.aliases, s.name].filter(Boolean).join(', ').slice(0, 200);
          s.name = name; s.named = true;
          if (!s.note) s.note = SH.KINDS[s.kind][1]; // a sensible default, so naming is all a new reference needs
        }
        if (typeof b.kind === 'string' && SH.KINDS[b.kind]) { if (!s.note || s.note === SH.KINDS[s.kind][1]) s.note = s.named ? SH.KINDS[b.kind][1] : ''; s.kind = b.kind; }
        if (typeof b.aliases === 'string') s.aliases = b.aliases.slice(0, 200);
        if (typeof b.voice === 'string') s.voice = b.voice.replace(/\s+/g, ' ').trim().slice(0, 300); // how they sound: accent, origin, age
        if (typeof b.desc === 'string') s.desc = b.desc.replace(/\s+/g, ' ').trim().slice(0, 600); // what it looks like, used to make its sheet
        if (typeof b.group === 'string') s.group = b.group.trim().slice(0, 80); // looks of one character share a group
        if (Array.isArray(b.keep) || Array.isArray(b.leave)) { // ticked choices rewrite the note in the guide's form
          s.keep = (Array.isArray(b.keep) ? b.keep : s.keep || []).filter((x) => (SH.KEEP[s.kind] || []).includes(x)); s.leave = (Array.isArray(b.leave) ? b.leave : s.leave || []).filter((x) => (SH.LEAVE[s.kind] || []).includes(x));
          s.note = SH.composeNote(s.kind, s.keep, s.leave);
        }
        if (typeof b.note === 'string') s.note = b.note.slice(0, 400);
        if (newTag && newTag !== s.tag) {
          const re = new RegExp('(^|[^A-Za-z0-9_@.])@' + s.tag + '(?![A-Za-z0-9_])', 'gi'); // keep prompts pointing at the renamed tag
          for (const sc of P.scenes) if (sc.prompt) sc.prompt = sc.prompt.replace(re, '$1@' + newTag);
          s.tag = newTag;
        }
        if (Array.isArray(b.media)) { // reorder, relabel, remove, or share a file that is already in the library
          const seen = new Set();
          s.media = b.media.filter((x) => x && P.media[x.id] && !seen.has(x.id) && seen.add(x.id)).map((x) => ({ id: x.id, where: String(x.where || '').slice(0, 80) }));
          for (const id of Object.keys(P.media)) if (!mediaInUse(id)) dropMedia(id);
        }
        save(); return send(res, 200, { subject: s });
      }
      if (M === 'DELETE') {
        delete P.subjects[m[1]];
        for (const sc of P.scenes) { for (const k of ['refs', 'exclude', 'asked']) sc[k] = (sc[k] || []).filter((x) => x !== m[1]); if (sc.notes) delete sc.notes[m[1]]; }
        for (const q of Object.values(P.sequences)) { q.refs = q.refs.filter((x) => x !== m[1]); delete q.looks[m[1]]; }
        for (const x of s.media) if (!mediaInUse(x.id)) dropMedia(x.id);
        save(); return send(res, 200, { ok: true });
      }
    }

    if (M === 'POST' && (m = p.match(/^\/api\/scenes\/([\w]+)\/refine$/))) { // returns a suggestion; nothing is changed until the page accepts it
      const s = sceneById(m[1]); if (!s) return send(res, 404, { error: 'Scene not found.' });
      const b = await readJson(req);
      try { return send(res, 200, await refine(s, P, b && Number.isInteger(b.start) && Number.isInteger(b.end) && b.end > b.start ? { start: b.start, end: b.end } : null)); } catch (e) { return send(res, 400, { error: e.message }); }
    }
    // ----- start from a script or an idea -----
    if (M === 'POST' && p === '/api/extract') { // a .docx file in, its plain text out
      const chunks = []; let n = 0; for await (const c of req) { n += c.length; if (n > 20 * 1024 * 1024) return send(res, 400, { error: 'That document is larger than 20 MB.' }); chunks.push(c); }
      try { return send(res, 200, { text: docxText(Buffer.concat(chunks)) }); } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && p === '/api/plan') { // a proposal only; nothing is added until /api/plan/apply. b.fresh: it is for a new project, so the open one's story is left out
      const b = await readJson(req);
      try { return send(res, 200, await plan(b.text, b.mode === 'idea' ? 'idea' : 'script', b.fresh ? { aspectRatio: P.aspectRatio, story: '' } : P)); } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && p === '/api/setup/chat') { // the next setup question, with the summary so far; nothing is saved here
      const b = await readJson(req);
      try { return send(res, 200, await interview(b.messages, P)); } catch (e) { return send(res, 400, { error: e.message }); }
    }
    if (M === 'POST' && p === '/api/cast-names') { // names that recur in a piece of text; built-in rules, nothing is added
      const b = await readJson(req);
      return send(res, 200, { names: findCast(String(b.text || '').slice(0, 120000)).map((c) => c.name) });
    }
    if (M === 'POST' && p === '/api/plan/apply') {
      const b = await readJson(req); const have = {}; let addedChars = 0;
      for (const id in P.subjects) SH.forms(P.subjects[id]).forEach((f) => { have[f] = id; });
      for (const c of (b.characters || []).slice(0, 40)) {
        const name = String(c.name || '').trim().slice(0, 80); if (!name || have[name.toLowerCase()] || have[name.toLowerCase().replace(/^(the|a|an)\s+/, '')]) continue;
        const id = uid('u_'), kind = SH.KINDS[c.kind] ? c.kind : 'person';
        P.subjects[id] = { tag: '', name, kind, aliases: '', note: String(c.note || SH.KINDS[kind][1]).slice(0, 400), named: true, media: [] };
        P.subjects[id].tag = uniqueTag(name, id); have[name.toLowerCase()] = id; addedChars++;
      }
      const blank = P.scenes.length === 1 && !String(P.scenes[0].prompt || '').trim() && !P.scenes[0].takes.length; // replace the empty starter scene
      if (blank) P.scenes = [];
      const made = (b.scenes || []).slice(0, 80).filter((x) => x && String(x.prompt || '').trim()).map((x) => newScene({ name: String(x.name || '').slice(0, 80), episode: Math.max(1, Math.floor(Number(x.episode)) || 1), duration: Math.max(4, Math.min(30, Math.round(Number(x.seconds)) || 8)), prompt: String(x.prompt) }));
      P.scenes.push(...made); save();
      return send(res, 200, { scenes: made.length, characters: addedChars, first: made[0] ? made[0].id : null });
    }
    // ----- download an episode: the chosen takes in order -----
    if (M === 'GET' && (m = p.match(/^\/api\/episodes\/(\d+)\/download$/))) {
      const ep = Number(m[1]), list = P.scenes.filter((s) => s.episode === ep), clips = [], safe = (x) => String(x || 'scene').replace(/[^\w .-]+/g, '').trim().replace(/\s+/g, '_').slice(0, 50) || 'scene';
      list.forEach((s, i) => { const t = s.takes.find((x) => x.id === s.chosen && x.video); if (t && fs.existsSync(path.join(VID, t.video))) clips.push({ s, file: path.join(VID, t.video), name: `${String(i + 1).padStart(2, '0')}_${safe(s.name)}.mp4` }); });
      if (!clips.length) return send(res, 400, { error: 'No scene in this episode has a chosen take with video yet.' });
      const base = `${safe(P.name)}_episode_${ep}`;
      if (u.searchParams.get('video') === '1') { // one joined file, when ffmpeg is installed on the server
        if (!FFMPEG) return send(res, 400, { error: 'Joining clips into one video needs ffmpeg on the server. Download the clips as a ZIP instead.' });
        const listFile = path.join(DATA, `.concat-${uid('')}.txt`), out = path.join(DATA, `.join-${uid('')}.mp4`);
        fs.writeFileSync(listFile, clips.map((c) => `file '${c.file.replace(/'/g, "'\\''")}'`).join('\n'));
        const done = (code) => { fs.unlink(listFile, () => {}); if (code !== 0 || !fs.existsSync(out)) return send(res, 500, { error: 'The clips could not be joined. Download them as a ZIP instead.' });
          res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': fs.statSync(out).size, 'Content-Disposition': `attachment; filename="${base}.mp4"` }); fs.createReadStream(out).on('close', () => fs.unlink(out, () => {})).pipe(res); };
        const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'ignore' });
        ff.on('error', () => done(1)); ff.on('close', done); return;
      }
      const notes = [`${P.name}: episode ${ep}`, '', ...list.map((s, i) => { const c = clips.find((x) => x.s === s); return `${String(i + 1).padStart(2, '0')}. ${s.name || 'Untitled scene'}  (${c ? c.name : 'no chosen take'})${s.voiceover ? '\n    ' + s.voiceover.replace(/\n/g, '\n    ') : ''}`; })].join('\n') + '\n';
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${base}.zip"` });
      return zipTo(res, [{ name: 'running_order_and_voiceover.txt', data: Buffer.from(notes, 'utf8') }, ...clips.map((c) => ({ name: c.name, file: c.file }))]);
    }
    if (M === 'POST' && (m = p.match(/^\/api\/takes\/([\w]+)\/lastframe$/))) { // the page captures a finished take's final frame and stores it here
      const f = findTake(m[1]); const ct = (req.headers['content-type'] || '').split(';')[0].trim();
      if (!f || !f.t.video || !['image/png', 'image/jpeg'].includes(ct)) { req.resume(); return send(res, 400, { error: 'Not a finished take, or not an image.' }); }
      if (f.t.lastFrame && P.media[f.t.lastFrame]) { req.resume(); return send(res, 200, { id: f.t.lastFrame }); }
      const id = uid('m_'), file = id + (ct === 'image/png' ? '.png' : '.jpg');
      try { await receiveFile(req, path.join(UP, file), 30 * 1024 * 1024); } catch (e) { return send(res, 400, { error: 'That frame is too large.' }); }
      P.media[id] = { file, name: `Last frame of ${f.s.name || 'scene'}`, mime: ct, kind: 'image', bytes: 0, duration: null, assetId: null, frameOf: f.t.id }; f.t.lastFrame = id; save();
      return send(res, 200, { id, media: P.media[id] });
    }
    // ----- projects: one is open; the others wait as dated files in the data folder and can be opened again -----
    if (M === 'GET' && p === '/api/projects') {
      const list = [];
      for (const f of fs.readdirSync(DATA)) {
        if (!SHELVED.test(f)) continue;
        try { const j = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')), sc = Array.isArray(j.scenes) ? j.scenes : [];
          const pf = j.poster && j.media && j.media[j.poster] ? j.media[j.poster].file : null;
          list.push({ file: f, poster: pf, logline: String(j.logline || ''), aspectRatio: String(j.aspectRatio || '9:16'), look: String(j.always || '').split('\n')[0].slice(0, 120), episodeCount: Math.max(Object.keys(j.episodes || {}).length, new Set(sc.map((s) => s.episode)).size), name: String(j.name || 'Untitled project'), scenes: sc.length, episodes: new Set(sc.map((s) => s.episode)).size, cast: Object.values(j.subjects || {}).filter((u) => u && u.named).length, done: sc.filter((s) => s.chosen).length, savedAt: fs.statSync(path.join(DATA, f)).mtimeMs }); } catch (e) { /* not a project file */ }
      }
      list.sort((a, b) => b.savedAt - a.savedAt);
      return send(res, 200, { current: { poster: P.poster && P.media[P.poster] ? P.media[P.poster].file : null, logline: P.logline, aspectRatio: P.aspectRatio, look: String(P.always || '').split('\n')[0].slice(0, 120), episodeCount: Object.keys(P.episodes).length, name: P.name, scenes: P.scenes.length, episodes: new Set(P.scenes.map((s) => s.episode)).size, cast: Object.values(P.subjects).filter((u) => u.named).length, done: P.scenes.filter((s) => s.chosen).length }, others: list });
    }
    if (M === 'POST' && p === '/api/projects/open') { // swap: the open project is put away, the chosen one comes back
      const b = await readJson(req), file = String(b.file || '');
      if (!SHELVED.test(file)) return send(res, 400, { error: 'That is not a project file.' });
      if (generating()) return send(res, 400, { error: 'A take is still generating. Wait for it to finish first.' });
      let next; try { next = JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8')); } catch (e) { return send(res, 404, { error: 'That project could not be read.' }); }
      if (!next || typeof next !== 'object' || !Array.isArray(next.scenes)) return send(res, 400, { error: 'That file is not a project.' });
      shelve(); P = next; normalize(); fs.unlinkSync(path.join(DATA, file)); trash = null; save();
      return send(res, 200, { ok: true, name: P.name });
    }
    if (M === 'POST' && p === '/api/new-project') { // keeps the old project as a dated file in the data folder
      const b = await readJson(req);
      if (generating()) return send(res, 400, { error: 'A take is still generating. Wait for it to finish first.' });
      shelve();
      const eps = splitEpisodes(b.script), episodes = {}; eps.forEach((x) => { episodes[x.n] = { title: x.title, code: x.code, script: x.script }; });
      if (!eps.length && b.show) episodes[1] = { title: '', code: '101', script: '' };
      P = { version: 2, name: String(b.name || 'Untitled project').slice(0, 200), aspectRatio: ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'].includes(b.aspectRatio) ? b.aspectRatio : P.aspectRatio, logline: String(b.logline || '').slice(0, 600), episodeLength: Math.max(30, Math.min(1800, Number(b.episodeLength) || 150)), episodes, library: [], poster: null, boardFirst: true, pricingMode: 'realtime', rates: P.rates, scenes: [newScene({ name: 'Scene 1' })], media: {}, subjects: {}, batches: [], ignoredNames: [], story: String(b.story || '').slice(0, 8000), sequences: {}, always: String(b.always || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 8).join('\n'), canvas: { nodes: [], edges: [], view: { x: 0, y: 0, z: 1 } }, camera: {} };
      if (b.show) P.scenes = []; // a show starts with episodes, not a blank scene
      trash = null; save(); return send(res, 200, { ok: true });
    }

    // ----- generating -----
    if (M === 'POST' && p === '/api/generate') { // every spend goes through here, after the page's pre-flight check
      const b = await readJson(req); const scenes = (b.sceneIds || []).map(sceneById).filter(Boolean);
      if (!scenes.length) return send(res, 400, { error: 'No scenes selected.' });
      const k = needKey(); if (k) return send(res, 400, { error: k });
      for (const s of scenes) { const e = SH.resolve(s, P).errors[0]; if (e) return send(res, 400, { error: `"${s.name || 'Untitled scene'}": ${e}` }); }
      const batchable = P.pricingMode === 'batch' ? scenes.filter((s) => SH.modeOf(s, P) !== 'frames') : [];
      const realtime = scenes.filter((s) => !batchable.includes(s));
      if (batchable.length) startBatch(batchable);
      for (const s of realtime) startRealtime(s);
      return send(res, 200, { started: scenes.length, batch: batchable.length, realtime: realtime.length });
    }
    if ((m = p.match(/^\/api\/takes\/([\w]+)(\/restore)?$/))) {
      const f = findTake(m[1]); if (!f) return send(res, 404, { error: 'Take not found.' });
      if (M === 'POST' && m[2]) { // put the scene back to what produced this take
        if (!f.t.source) return send(res, 400, { error: 'This take was made before settings were recorded.' });
        const src = JSON.parse(JSON.stringify(f.t.source)); if (b_useSeed(u) && f.t.seedUsed) src.seed = f.t.seedUsed;
        Object.assign(f.s, src); cleanScene(f.s); save(); return send(res, 200, { scene: f.s });
      }
      if (M === 'DELETE' && !m[2]) {
        if (ACTIVE.has(f.t.status)) return send(res, 400, { error: 'This take is still running.' });
        f.s.takes.splice(f.s.takes.indexOf(f.t), 1); if (f.s.chosen === f.t.id) f.s.chosen = null;
        if (f.t.video) fs.unlink(path.join(VID, path.basename(f.t.video)), () => {});
        save(); return send(res, 200, { ok: true });
      }
    }
    res.writeHead(404); res.end('Not found');
  } catch (e) { try { send(res, 500, { error: e.message }); } catch (e2) {} }
});
function b_useSeed(u) { return u.searchParams.get('seed') === '1'; }

loadProject();
server.listen(PORT, HOST, () => {
  console.log(HOSTED ? `Scene Grid is listening on port ${PORT}. Sign-in is required.` : `Scene Grid is running at http://localhost:${PORT}${PASSWORD ? ' (sign-in required)' : ''}`);
  console.log(MOCK ? 'Test mode: no calls are made to Sand.ai.' : KEY ? `Using model ${MODEL} at ${API}` : 'No SAND_API_KEY found. Add it to .env to generate.');
});
