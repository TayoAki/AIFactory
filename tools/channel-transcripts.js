'use strict';
// Download the transcripts of a YouTube channel's videos through Supadata (https://supadata.ai).
// Zero dependencies. Needs Node 18 or newer and SUPADATA_API_KEY in .env or the environment.
//
//   node tools/channel-transcripts.js @RourkeHeath research/rourke-heath
//   node tools/channel-transcripts.js @RourkeHeath research/rourke-heath --shorts      also fetch Shorts
//   node tools/channel-transcripts.js @RourkeHeath research/rourke-heath --only ID,ID  just these videos
//
// Each transcript costs one Supadata credit. Only the video's own captions are used (mode=native), never
// paid AI transcription. Videos already in <out>/transcripts are skipped, and it stops when credits run out.
// <out>/videos.json lists every video with its title and whether its transcript is saved.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
try {
  for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
} catch (e) { /* no .env */ }

const KEY = process.env.SUPADATA_API_KEY || '';
const API = 'https://api.supadata.ai/v1';
const args = process.argv.slice(2);
const channel = args[0], out = path.resolve(args[1] || 'transcripts');
const withShorts = args.includes('--shorts');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
if (!channel || !KEY) {
  console.error('Usage: node tools/channel-transcripts.js @handle <out folder> [--shorts] [--only ID,ID]\nSet SUPADATA_API_KEY in .env.');
  process.exit(1);
}

const sd = async (p) => {
  const r = await fetch(API + p, { headers: { 'x-api-key': KEY } });
  const body = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${r.status} ${body.slice(0, 200)}`), { status: r.status });
  return JSON.parse(body);
};
const title = async (id, short) => {
  const url = `https://www.youtube.com/${short ? 'shorts/' : 'watch?v='}${id}`;
  try { return (await (await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url))).json()).title; } catch (e) { return null; }
};

(async () => {
  const tdir = path.join(out, 'transcripts');
  fs.mkdirSync(tdir, { recursive: true });
  const ifile = path.join(out, 'videos.json');
  const index = fs.existsSync(ifile) ? JSON.parse(fs.readFileSync(ifile, 'utf8')) : { channel, videos: {} };
  const list = await sd(`/youtube/channel/videos?id=${encodeURIComponent(channel)}&type=all&limit=5000`);
  const all = list.videoIds.map((id) => [id, false]).concat(list.shortIds.map((id) => [id, true]));
  for (const [id, short] of all) {
    const v = index.videos[id] || (index.videos[id] = { short });
    if (!v.title) v.title = await title(id, short);
  }
  const want = all.filter(([id, short]) => (only ? only.includes(id) : !short || withShorts));
  for (const [id] of want) {
    const v = index.videos[id], file = path.join(tdir, id + '.txt');
    v.transcript = fs.existsSync(file);
    if (v.transcript) continue;
    const me = await sd('/me');
    if (me.usedCredits >= me.maxCredits) { console.log(`Out of Supadata credits (${me.usedCredits}/${me.maxCredits}); stopping.`); break; }
    try {
      const url = `https://www.youtube.com/watch?v=${id}`;
      const t = await sd(`/transcript?url=${encodeURIComponent(url)}&text=true&mode=native&lang=en`);
      const text = String(t.content || '').replace(/\[music\]/gi, '').replace(/\s+/g, ' ').trim().replace(/(.{1,120})(?: |$)/g, '$1\n');
      fs.writeFileSync(file, `TITLE: ${v.title}\nURL: ${url}\nCHANNEL: ${channel}\n\n${text}\n`);
      v.transcript = true;
      console.log('saved', id, v.title);
    } catch (e) {
      v.error = e.message;
      console.log('failed', id, e.message);
    }
  }
  fs.writeFileSync(ifile, JSON.stringify(index, null, 1));
  const n = Object.values(index.videos).filter((v) => v.transcript).length;
  console.log(`${n} of ${all.length} transcripts saved in ${tdir}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
