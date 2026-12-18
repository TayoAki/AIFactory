// Rules used by both the server and the page: how a scene's prompt, subjects and media turn into what Sand.ai receives.
// The conventions follow Sand.ai's MAGI-2 prompt guide: media are labelled @Image1, @Image2... in the order sent, each
// gets a note line ("@Image1: Maggie. Keep her face."), and the rest of the prompt calls the subject by name.
(function (root) {
  'use strict';
  var TAG_RE = /@([A-Za-z0-9_]+)/g;
  var LIMITS = { image: 10, video: 5, audio: 5, total: 20, mediaSeconds: 30 };
  var SHEET = 'a sheet showing several views; use the design only, not the layout'; // how a multi-view reference is labeled
  var KIND_LABEL = { image: 'Image', video: 'Video', audio: 'Audio' };
  // What a reference is, and the note the app writes for it unless you change it.
  var KINDS = { person: ['Person', 'Keep the face, hairstyle, clothing and body proportions. Leave out the pose, background and layout.'], place: ['Place', 'Keep the layout and furniture.'], prop: ['Prop', 'Keep its shape, color and markings.'],
    style: ['Look or style', 'Keep the visual style only, not the content.'], camera: ['Camera move', 'Keep only the camera motion.'], sound: ['Sound', 'Keep the sound.'] };
  // Sand.ai's guide says each reference note should state what to keep and what to leave out. These are the choices
  // offered for each kind of reference; ticking them writes the note.
  var KEEP = { person: ['face', 'hairstyle', 'clothing', 'shoes', 'accessories', 'body proportions'], place: ['layout', 'furniture', 'lighting', 'colors'], prop: ['shape', 'color', 'material', 'markings'],
    style: ['visual style', 'color palette', 'texture'], camera: ['camera motion', 'framing'], sound: ['voice', 'melody', 'rhythm'] };
  var LEAVE = { person: ['pose', 'background', 'layout'], place: ['people', 'time of day'], prop: ['background', 'hands holding it'], style: ['subject matter'], camera: ['subject', 'setting'], sound: ['words'] };
  function joinList(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
  function composeNote(kind, keep, leave) {
    keep = (keep || []).filter(function (x) { return (KEEP[kind] || []).indexOf(x) >= 0; }); leave = (leave || []).filter(function (x) { return (LEAVE[kind] || []).indexOf(x) >= 0; });
    return [keep.length ? 'Keep the ' + joinList(keep) + '.' : '', leave.length ? 'Leave out the ' + joinList(leave) + '.' : ''].filter(Boolean).join(' ');
  }
  // Optional camera and look choices. Only the ones you pick are written into the prompt.
  var LOOK = {
    size: ['Shot size', ['Extreme close-up', 'Close-up', 'Medium close-up', 'Medium shot', 'Wide shot', 'Extreme wide shot']],
    angle: ['Angle', ['Eye level', 'Low angle', 'High angle', 'Over the shoulder', 'Point of view', 'Top-down']],
    move: ['Camera movement', ['Locked off', 'Handheld', 'Slow push in', 'Pull back', 'Tracking', 'Pan', 'Orbit']],
    lens: ['Lens', ['Wide lens, deep focus', 'Normal lens', 'Long lens, shallow focus', 'Macro']],
    style: ['Style', ['Naturalistic film look', 'High-contrast noir', 'Glossy commercial', 'Handheld documentary', 'Soft vintage film', 'Hand-drawn animation']],
    palette: ['Color', ['Warm tungsten', 'Cool blue night', 'Muted and desaturated', 'Saturated and bright', 'Black and white']],
  };
  function lookLines(scene) { var out = [], k = scene.look || {}; for (var key in LOOK) if (k[key]) out.push(LOOK[key][0] + ': ' + k[key] + '.'); return out; }
  // One camera for the whole film, written into every clip and every storyboard still so the shots cut together as if
  // filmed on the same camera. A scene's own Lens, Style or Color choice replaces the matching part for that scene.
  var CAMERA = [
    ['body', 'Camera', 'ARRI Alexa 35'],
    ['lens', 'Lens', 'ARRI Signature Prime lenses'],
    ['focal', 'Focal length', '35 mm'],
    ['depth', 'Depth of field', 'Shallow depth of field, soft background'],
    ['texture', 'Texture', 'Fine film grain, soft halation around lights'],
    ['grade', 'Color grade', 'Muted color, warm skin tones, cool shadows'],
  ];
  function hasCamera(project) { var c = project.camera || {}; return CAMERA.some(function (f) { return String(c[f[0]] || '').trim() !== ''; }); }
  function cameraLines(scene, project) {
    var c = project.camera || {}, k = (scene && scene.look) || {}, v = function (key) { return String(c[key] || '').trim(); }, out = [];
    var gear = [v('body'), k.lens ? '' : v('lens'), k.lens ? '' : v('focal'), k.lens ? '' : v('depth')].filter(Boolean);
    if (gear.length) out.push('Camera for the whole film, the same in every shot: ' + stop(gear.join(', ')));
    if (v('texture') && !k.style) out.push('Texture: ' + stop(v('texture')));
    if (v('grade') && !k.palette) out.push('Color grade: ' + stop(v('grade')));
    return out;
  }
  // "Start where the last scene ended": the previous scene's chosen take supplies this scene's first frame.
  function continuity(scene, project) {
    if (!scene.continueFrom) return null;
    var list = project.scenes || [], i = -1; for (var n = 0; n < list.length; n++) if (list[n].id === scene.id) i = n;
    var prev = i > 0 ? list[i - 1] : null;
    if (!prev) return { error: 'This is the first scene, so there is nothing before it to continue from.' };
    var name = prev.name || 'the scene before', t = (prev.takes || []).filter(function (x) { return x.id === prev.chosen; })[0];
    if (!t) return { error: 'Choose a take in "' + name + '" first. This scene is set to start on its last frame.', prev: prev };
    if (!t.lastFrame || !hasFile(project, t.lastFrame)) return { error: 'The last frame of "' + name + '" is not captured yet. Open that scene once and it is saved automatically.', prev: prev };
    return { frame: t.lastFrame, prev: prev };
  }

  function slug(s) { return String(s || '').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 30); }
  function cap(x) { x = String(x || ''); return x.charAt(0).toUpperCase() + x.slice(1); }
  function stop(x) { x = String(x || '').trim(); return x ? x + (/[.!?]$/.test(x) ? '' : '.') : ''; }
  // "@nene" is a tag; "a@nene.com" is not.
  function isTagAt(text, offset) { return offset === 0 || !/[A-Za-z0-9_@.]/.test(text.charAt(offset - 1)); }
  function tagMap(project) { var m = {}, s = project.subjects || {}; for (var id in s) if (s[id].tag) m[s[id].tag] = id; return m; }
  function rx(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // Every way a subject can be written in plain words: its name, the name without "the", and any other names given.
  function forms(u) {
    var out = [], add = function (x) { x = String(x || '').trim().toLowerCase(); if (x.length >= 2 && out.indexOf(x) < 0) out.push(x); };
    add(u.name); add(String(u.name || '').replace(/^(the|a|an)\s+/i, ''));
    String(u.aliases || '').split(',').forEach(add);
    return out;
  }
  // Finds subjects in a prompt, whether typed as @tag or just by name. Longer names win, so
  // "present-day NeNe" is not also read as "NeNe". Returns [{start, end, sid, how}] in order.
  function spans(prompt, project) {
    var text = String(prompt || ''), subs = project.subjects || {}, byForm = {}, list = [], map = tagMap(project), out = [], m;
    for (var id in subs) if (subs[id].named) forms(subs[id]).forEach(function (f) { if (!byForm[f]) { byForm[f] = id; list.push(f); } });
    list.sort(function (x, y) { return y.length - x.length; });
    var re = new RegExp('@([A-Za-z0-9_]+)' + (list.length ? '|(?<![A-Za-z0-9_@.])(' + list.map(rx).join('|') + ')(?![A-Za-z0-9_])' : ''), 'gi');
    while ((m = re.exec(text))) {
      if (m[1] !== undefined) { if (isTagAt(text, m.index) && map[m[1].toLowerCase()]) out.push({ start: m.index, end: m.index + m[0].length, sid: map[m[1].toLowerCase()], how: 'tag' }); }
      else out.push({ start: m.index, end: m.index + m[0].length, sid: byForm[m[2].toLowerCase()], how: 'name' });
    }
    return out;
  }
  function mentions(prompt) { // explicit @tags only, in order of first appearance
    var out = [], seen = {}, m, text = String(prompt || ''); TAG_RE.lastIndex = 0;
    while ((m = TAG_RE.exec(text))) { if (!isTagAt(text, m.index)) continue; var t = m[1].toLowerCase(); if (!seen[t]) { seen[t] = 1; out.push(t); } }
    return out;
  }
  function subjectMedia(project, sid) {
    var s = (project.subjects || {})[sid], media = project.media || {};
    return s ? (s.media || []).filter(function (m) { return media[m.id] && media[m.id].file; }) : [];
  }
  // A sequence is a run of scenes in one place and time. It fixes which references are sent and in what order, what each
  // character wears, and the lines about the set, light and sound, so every clip in it is given the same things.
  function seqOf(scene, project) { var q = (project.sequences || {})[scene.sequence]; return q || null; }
  // Subjects this scene uses: its sequence's fixed references first, in their fixed order, then the ones its prompt names,
  // then any attached by hand. Subjects removed from this scene (scene.exclude) are left out unless attached by hand.
  function attached(scene, project) {
    var subs = project.subjects || {}, out = [], skip = scene.exclude || [], q = seqOf(scene, project);
    if (q) (q.refs || []).forEach(function (id) { if (subs[id] && out.indexOf(id) < 0 && skip.indexOf(id) < 0) out.push(id); });
    spans(scene.prompt, project).forEach(function (sp) { if (out.indexOf(sp.sid) < 0 && skip.indexOf(sp.sid) < 0) out.push(sp.sid); });
    (scene.refs || []).forEach(function (id) { if (subs[id] && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  // The media that would be sent, in order, with who appears in each and its @label.
  function sendList(scene, project) {
    var media = project.media || {}, items = [], index = {}, counts = { image: 0, video: 0, audio: 0 }, dropped = [];
    attached(scene, project).forEach(function (sid) {
      subjectMedia(project, sid).forEach(function (m) {
        if (index[m.id]) { index[m.id].owners.push({ sid: sid, where: m.where || '' }); return; }
        var kind = media[m.id].kind || 'image';
        if (counts[kind] >= LIMITS[kind] || items.length >= LIMITS.total) { if (dropped.indexOf(m.id) < 0) dropped.push(m.id); return; }
        counts[kind]++;
        var it = { id: m.id, kind: kind, label: '@' + KIND_LABEL[kind] + counts[kind], owners: [{ sid: sid, where: m.where || '' }] };
        index[m.id] = it; items.push(it);
      });
    });
    return { items: items, dropped: dropped };
  }
  function hasFile(project, id) { var m = (project.media || {})[id]; return !!(m && m.file); }
  function modeOf(scene, project) {
    if (scene.mode && scene.mode !== 'auto') return scene.mode;
    if (scene.firstFrame && hasFile(project, scene.firstFrame)) return 'frames';
    return sendList(scene, project).items.length ? 'references' : 'text';
  }

  // When a short name could mean two subjects that are both in play ("NeNe" and "present-day NeNe"), ask once.
  function questions(scene, project) {
    var subs = project.subjects || {}, att = attached(scene, project), asked = scene.asked || [], out = [];
    var plain = {}; spans(scene.prompt, project).forEach(function (sp) { if (sp.how === 'name') plain[sp.sid] = 1; });
    att.forEach(function (a) {
      if (!plain[a] || asked.indexOf(a) >= 0 || (scene.refs || []).indexOf(a) >= 0) return;
      var fa = forms(subs[a]);
      att.forEach(function (b) {
        if (b === a) return; var nb = String(subs[b].name || '').toLowerCase();
        if (fa.some(function (f) { return f !== nb && new RegExp('(^|\\W)' + rx(f) + '($|\\W)').test(nb); })) out.push({ a: a, b: b });
      });
    });
    return out;
  }
  // Capitalized words used more than once that are not a known subject: possibly a character that has not been added.
  var NOT_NAMES = /^(Cut|Shot|Hold|Close|Medium|Wide|Then|Meanwhile|At|From|In|On|The|No|One|Two|Three|Dialogue|Ambience|Black|First|Last|Episode|Atlanta|Freaknik)$/;
  function unknownNames(scene, project) {
    var text = String(scene.prompt || ''), known = spans(text, project), count = {}, m, re = /(?<=[a-z,;:] )([A-Z][a-z]{2,})(?![A-Za-z])/g, ignore = project.ignoredNames || [];
    while ((m = re.exec(text))) {
      var i = m.index; if (known.some(function (k) { return i >= k.start && i < k.end; })) continue;
      if (NOT_NAMES.test(m[1]) || ignore.indexOf(m[1]) >= 0) continue;
      count[m[1]] = (count[m[1]] || 0) + 1;
    }
    // Seen mid-sentence at least once, and at least twice in all (a second use may start a sentence).
    return Object.keys(count).filter(function (k) { return (text.match(new RegExp('(?<![A-Za-z])' + k + '(?![A-Za-z])', 'g')) || []).length >= 2; }).slice(0, 3);
  }

  // Reads time ranges such as "0.0–3.0 seconds" or "Shot 2 | 3–6 seconds | title" that sit on a line of their own.
  var SEG_RE = /^[ \t]*(?:shot[ \t]*\d+[ \t]*\|[ \t]*)?(\d+(?:\.\d+)?)[ \t]*(?:s|sec|seconds)?[ \t]*[–—-][ \t]*(\d+(?:\.\d+)?)[ \t]*(?:s|sec|seconds?)?[ \t]*(?:\|.*)?$/gim;
  function timeline(prompt, duration) {
    var segs = [], m, text = String(prompt || ''), issues = []; SEG_RE.lastIndex = 0;
    while ((m = SEG_RE.exec(text))) segs.push({ start: +m[1], end: +m[2] });
    if (!segs.length) return { segments: segs, issues: issues, end: null };
    var f = function (n) { return (Math.round(n * 10) / 10) + ' s'; };
    if (segs[0].start > 0.001) issues.push('The timeline starts at ' + f(segs[0].start) + ', not at 0.');
    for (var i = 0; i < segs.length; i++) {
      if (segs[i].end <= segs[i].start) issues.push('The segment ' + f(segs[i].start) + ' to ' + f(segs[i].end) + ' has no length.');
      if (i && segs[i].start - segs[i - 1].end > 0.001) issues.push('Nothing is planned between ' + f(segs[i - 1].end) + ' and ' + f(segs[i].start) + '.');
      if (i && segs[i - 1].end - segs[i].start > 0.001) issues.push('Segments overlap between ' + f(segs[i].start) + ' and ' + f(segs[i - 1].end) + '.');
    }
    var end = segs[segs.length - 1].end, d = Number(duration);
    if (isFinite(d) && Math.abs(end - d) > 0.001) issues.push('The timeline ends at ' + f(end) + ' but the clip is set to ' + f(d) + ', so the content would be ' + (end > d ? 'compressed' : 'stretched') + ' to fit.');
    return { segments: segs, issues: issues, end: end };
  }

  // Splits a prompt into what comes before its timed shots, the shots, and what comes after, so shots can be
  // reordered or retimed as rows and written back.
  function splitShots(prompt) {
    var text = String(prompt || ''), re = /^[ \t]*(?:shot[ \t]*\d+[ \t]*\|[ \t]*)?(\d+(?:\.\d+)?)[ \t]*(?:s|sec|seconds)?[ \t]*[\u2013\u2014-][ \t]*(\d+(?:\.\d+)?)[ \t]*(?:s|sec|seconds?)?[ \t]*(?:\|.*)?$/gim, marks = [], m;
    while ((m = re.exec(text))) marks.push({ at: m.index, end: m.index + m[0].length, start: +m[1], stop: +m[2] });
    if (!marks.length) return null;
    var shots = [], post = '';
    for (var i = 0; i < marks.length; i++) {
      var body = text.slice(marks[i].end, i + 1 < marks.length ? marks[i + 1].at : text.length);
      if (i === marks.length - 1) { var cut = body.search(/\n[ \t]*\n[ \t]*\[[^\]\n]+\][ \t]*(\n|$)/); if (cut >= 0) { post = body.slice(cut); body = body.slice(0, cut); } }
      shots.push({ seconds: Math.max(marks[i].stop - marks[i].start, 0.5), text: body.replace(/^\n+|\s+$/g, '') });
    }
    return { pre: text.slice(0, marks[0].at), shots: shots, post: post };
  }
  function joinShots(parts) {
    var at = 0, f = function (n) { return (Math.round(n * 2) / 2).toFixed(1); };
    var body = parts.shots.map(function (sh) { var a = at; at += Number(sh.seconds) || 0.5; return f(a) + '\u2013' + f(at) + ' seconds\n' + String(sh.text || '').trim(); }).join('\n\n');
    return parts.pre + body + (parts.post || '');
  }

  // A mention is a "note" when it starts a line and is followed by a colon, e.g. "@nene: NeNe. Keep her face."
  function atNoteStart(text, offset, len) {
    var ls = text.lastIndexOf('\n', offset - 1) + 1;
    return /^[ \t]*(?:[-*•][ \t]*)?$/.test(text.slice(ls, offset)) && /^[ \t]*(?:\([^)\n]*\))?[ \t]*:/.test(text.slice(offset + len, offset + len + 200));
  }

  // ---------- the storyboard ----------
  // A scene with panels is sent from them: the panels become the guide's timed segments, one per shot.
  function hasPanels(scene) { return !!(scene && scene.panels && scene.panels.length); }
  function panelSeconds(scene) { return Math.round((scene.panels || []).reduce(function (n, p) { return n + (Number(p.seconds) || 0); }, 0) * 2) / 2; }
  function sayLine(d) { return d.who + (d.how ? ' (' + d.how + ')' : '') + ': "' + d.line + '"'; }
  function panelPrompt(scene, project) {
    var at = 0, f = function (n) { return (Math.round(n * 2) / 2).toFixed(1); }, ps = scene.panels || [], q = seqOf(scene, project);
    var total = panelSeconds(scene), cues = [], text = [];
    var seg = ps.map(function (p) {
      var a = at; at += Number(p.seconds) || 0;
      var cam = [p.size, p.angle, p.move].filter(Boolean).join(', ');
      var body = [cam ? stop(cam) : '', stop(p.action)].filter(Boolean).join(' ');
      var lines = (p.dialogue || []).map(sayLine);
      if (p.sound) cues.push('At ' + f(a) + ' seconds: ' + stop(p.sound));
      if (p.onscreen) text.push('At ' + f(a) + ' seconds, the exact on-screen text: "' + p.onscreen + '"');
      return f(a) + '\u2013' + f(at) + ' seconds\n' + (a ? 'Cut. ' : '') + body + (lines.length ? '\n' + lines.join('\n') : '');
    });
    var spoken = ps.some(function (p) { return (p.dialogue || []).length; });
    var overview = String(scene.overview || '').trim() || stop(String(scene.prompt || '').replace(/^\s*(?:INT\.?|EXT\.?)[^.]*\.\s*/i, '').split(/(?<=[.!?])\s/)[0] || '');
    return '[Overview]\nGenerate a ' + total + '-second vertical ' + (project.aspectRatio || '9:16') + ' clip' + (q ? ' in ' + q.name : '') + ', ' + ps.length + (ps.length === 1 ? ' shot' : ' shots') + '. ' + overview
      + '\n\n[Timeline]\n' + seg.join('\n\n')
      + '\n\n[Sound and text]\n' + (cues.length ? cues.join('\n') + '\n' : '') + (spoken ? 'Dialogue exactly as written above, at its shot.' : 'No dialogue.') + (text.length ? '\n' + text.join('\n') : ' No on-screen text.');
  }
  // The still the clip starts on: the first panel's, once it is approved.
  function startStill(scene, project) {
    if (!hasPanels(scene) || scene.startOnStill === false || scene.continueFrom) return null;
    var p = scene.panels[0]; return p.approved && p.still && hasFile(project, p.still) ? p.still : null;
  }
  // "Storyboard first": a scene can be generated only once every panel has an approved still.
  function boardState(scene) {
    var ps = scene.panels || []; return { panels: ps.length, approved: ps.filter(function (p) { return p.approved && p.still; }).length, stills: ps.filter(function (p) { return p.still; }).length };
  }
  // ---------- boards: one clip each, with 6 shot slots, 3 character slots and a set slot ----------
  function firstImage(project, sid) { var m = subjectMedia(project, sid).filter(function (x) { return (project.media[x.id] || {}).kind === 'image'; })[0]; return m ? m.id : null; }
  function looksOf(scene, project) { // what each person wears here: a board's character outfits, else its sequence's wardrobe
    if (scene.board) { var o = {}; (scene.chars || []).forEach(function (c) { if (c && c.sid && String(c.outfit || '').trim()) o[c.sid] = c.outfit; }); return o; }
    var q = seqOf(scene, project); return (q && q.looks) || {};
  }
  // The pictures a board sends, at most 10 in this order: the set, the characters, then each approved shot.
  function boardItems(scene, project) {
    var subs = project.subjects || {}, media = project.media || {}, items = [], seen = {};
    var f = function (n) { return (Math.round(n * 2) / 2).toFixed(1); };
    function add(id, note, sid) { if (!id || seen[id] || !media[id] || !media[id].file || media[id].kind !== 'image' || items.length >= LIMITS.image) return; seen[id] = 1; items.push({ id: id, kind: 'image', label: '@Image' + (items.length + 1), owners: sid ? [{ sid: sid, where: '' }] : [], note: note }); }
    var setSub = scene.setSid && subs[scene.setSid], setImg = scene.setMedia || (setSub ? firstImage(project, scene.setSid) : null);
    add(setImg, 'The set' + (setSub ? ', ' + setSub.name : '') + '. Keep the layout, furniture, props and look of this place.', setSub ? scene.setSid : null);
    (scene.chars || []).forEach(function (c) { var u = c && subs[c.sid]; if (!u) return; add(firstImage(project, c.sid), cap(u.name) + '. Keep the face, hairstyle and body proportions only; ' + (String(c.outfit || '').trim() ? 'the clothes are given in the wardrobe line.' : 'keep the clothes in the reference too.'), c.sid); });
    var at = 0; (scene.panels || []).forEach(function (p, i) { var a = at; at += Number(p.seconds) || 0; if (p.approved && p.still) add(p.still, 'The storyboard frame for shot ' + (i + 1) + ', ' + f(a) + '\u2013' + f(at) + ' seconds. Match its framing, action, faces, clothes and set.'); });
    return items;
  }
  function continuityLines(scene, project, att) {
    var q = seqOf(scene, project), subs = project.subjects || {}, out = [];
    if (scene.board) {
      if (String(scene.bset || '').trim()) out.push('Set: ' + stop(scene.bset));
      if (String(scene.blight || '').trim()) out.push('Time and light: ' + stop(scene.blight));
      var bw = (scene.chars || []).filter(function (c) { return c && subs[c.sid] && String(c.outfit || '').trim(); }).map(function (c) { return cap(subs[c.sid].name) + ': ' + stop(c.outfit); });
      if (bw.length) out.push('Wardrobe, the same in every shot. ' + bw.join(' '));
      if (String(scene.bsound || '').trim()) out.push('Sound: ' + stop(scene.bsound));
    } else if (q) {
      if (String(q.set || '').trim()) out.push('Set: ' + stop(q.set));
      if (String(q.life || '').trim()) out.push('Background life: ' + stop(q.life));
      if (String(q.light || '').trim()) out.push('Time and light: ' + stop(q.light));
      var wear = (att || attached(scene, project)).filter(function (id) { return subs[id] && (subs[id].kind || 'person') === 'person' && (q.looks || {})[id]; }).map(function (id) { return cap(subs[id].name) + ': ' + stop(q.looks[id]); });
      if (wear.length) out.push('Wardrobe, the same in every shot. ' + wear.join(' '));
      if (String(q.sound || '').trim()) out.push('Sound: ' + stop(q.sound));
    }
    String(project.always || '').split('\n').forEach(function (x) { if (x.trim()) out.push(stop(x)); });
    return out;
  }
  // The spoken lines of a scene: from its panels, or from lines written as SPEAKER (delivery): "line" in its text.
  var NOT_SPEECH = /text|caption|sign|title|card|reads|label|screen/i;
  function dialogueOf(scene, project) {
    var subs = project.subjects || {}, map = tagMap(project), lines = [], speakers = [];
    function who(name) {
      name = String(name || '').trim().toLowerCase();
      if (name.charAt(0) === '@') return map[name.slice(1)] || null;
      for (var id in subs) if (subs[id].named && forms(subs[id]).indexOf(name) >= 0) return id;
      return null;
    }
    if (hasPanels(scene)) (scene.panels || []).forEach(function (p) { (p.dialogue || []).forEach(function (d) { lines.push({ who: d.who, sid: who(d.who), line: d.line }); }); });
    else String(scene.prompt || '').split('\n').forEach(function (l) {
      var m = /^[ \t]*(?:[-*•][ \t]*)?([^:"“\n]{1,40}?)[ \t]*(?:\([^)\n]*\))?[ \t]*:[ \t]*["“]([^"”\n]+)["”]/.exec(l);
      if (m && !NOT_SPEECH.test(m[1])) lines.push({ who: m[1], sid: who(m[1]), line: m[2] });
    });
    lines.forEach(function (x) { if (x.sid && speakers.indexOf(x.sid) < 0) speakers.push(x.sid); });
    var words = lines.reduce(function (n, x) { return n + (String(x.line).match(/[A-Za-z0-9'\u2019]+/g) || []).length; }, 0);
    return { lines: lines, speakers: speakers, words: words };
  }

  // What to have ready before generating a clip (research/rourke-heath/BEFORE_YOU_GENERATE.md), checked from the
  // project. Each item says what is missing and how to fix it. Required items stop a generation while the project's
  // "checklist first" setting is on (the default); the rest are advice.
  var RANK = { place: 0, person: 1, prop: 2 }, WEARS = /outfit|wear|cloth|dress|shirt|blouse|top\b|jacket|jeans|trousers|pants|skirt|coat|suit|hoodie|uniform|sweater|sweatshirt|t-shirt/i;
  function checklist(scene, project, att) {
    var subs = project.subjects || {}, media = project.media || {}, q = seqOf(scene, project), items = [];
    att = att || attached(scene, project);
    var d = Number(scene.duration) || 0, dl = dialogueOf(scene, project);
    var kindOf = function (id) { return subs[id].kind || 'person'; }, names = function (ids, start) { return ids.map(function (id, i) { return start && !i ? cap(subs[id].name) : subs[id].name; }).join(', '); };
    var pic = function (id) { return subjectMedia(project, id).some(function (m) { return (media[m.id].kind || 'image') === 'image'; }); };
    var rank = function (id) { var r = RANK[kindOf(id)]; return r === undefined ? 3 : r; };
    function add(group, key, label, ok, detail, fix, required, soft) {
      items.push({ group: group, key: key, label: label, state: ok ? 'ok' : soft ? 'warn' : 'todo', detail: ok ? '' : detail, fix: ok ? null : fix, required: !!required });
    }
    // A board is checked from its own slots (the set, the characters and their outfits, its light line); a scene from
    // everyone and everything it names and its sequence.
    var board = !!scene.board, chars = board ? (scene.chars || []).filter(function (c) { return c && subs[c.sid]; }) : [];
    var people = board ? chars.map(function (c) { return c.sid; }).filter(function (id) { return subs[id].named && kindOf(id) === 'person'; }) : att.filter(function (id) { return subs[id].named && kindOf(id) === 'person'; });
    var places = board ? (scene.setSid && subs[scene.setSid] ? [scene.setSid] : []) : att.filter(function (id) { return subs[id].named && kindOf(id) === 'place'; });
    var props = board ? [] : att.filter(function (id) { return subs[id].named && kindOf(id) === 'prop'; });
    var setPic = board && scene.setMedia && media[scene.setMedia] && media[scene.setMedia].file;

    add('Look', 'camera', 'One camera look for the whole film', hasCamera(project),
      'Set the camera, lens, focal length and grade once. Every clip and still then gets the same look, so the shots cut together.', { type: 'camera' }, true);

    add('Story', 'shots', 'Written as timed shots', hasPanels(scene) || timeline(scene.prompt, d).segments.length > 0,
      'Break the scene into timed shots, so every beat has its seconds, its camera and its action.', { type: 'refine' }, false);
    if (dl.words) {
      var over = dl.words > d * 2.5, fit = Math.max(4, Math.ceil(dl.words / 2));
      add('Story', 'dialogue', 'Dialogue fits the clip', dl.words <= d * 2,
        dl.words + ' spoken words in ' + d + ' s. About 2 words a second fit; more and the voices speed up.' + (over ? ' Cut lines or make the clip longer.' : ''),
        fit <= 30 ? { type: 'duration', value: fit } : { type: 'split' }, over, !over);
    }

    if (people.length) {
      var faceless = people.filter(function (id) { return !pic(id); });
      add('Characters', 'people', 'A picture or sheet of everyone in it', !faceless.length,
        names(faceless, true) + (faceless.length > 1 ? ' have' : ' has') + ' no picture yet, so the face and clothes change from clip to clip.', { type: 'addphoto', sids: faceless }, true);
      // Wardrobe can be written once for a sequence, or in this scene's note for the person ("Outfit: red top").
      var unworn = board ? chars.filter(function (c) { return people.indexOf(c.sid) >= 0 && !String(c.outfit || '').trim(); }).map(function (c) { return c.sid; })
        : people.filter(function (id) { return !String(((q && q.looks) || {})[id] || '').trim() && !WEARS.test(String((scene.notes || {})[id] || '')); });
      add('Characters', 'wardrobe', 'What everyone wears is written down', !unworn.length,
        'Write what ' + names(unworn) + ' wear' + (unworn.length > 1 ? '' : 's') + (board ? ' in their character slot on this board.' : q ? ' in "' + q.name + '". It goes into every clip of the sequence.' : ': in a sequence, so every clip there gets it, or in this scene\u2019s note for them.'),
        { type: board ? 'board' : 'seq' }, true);
    }
    if (dl.speakers.length) {
      var mute = dl.speakers.filter(function (id) { return kindOf(id) === 'person' && !String(subs[id].voice || '').trim(); });
      add('Voices', 'voices', 'A voice for everyone who speaks', !mute.length,
        'Describe how ' + names(mute) + ' sound' + (mute.length > 1 ? '' : 's') + ': accent, where they are from, age. The same words go into every clip they speak in.', { type: 'voice', sids: mute }, true);
    }

    var placeless = places.filter(function (id) { return !pic(id); });
    if (board && setPic) placeless = [];
    add('Location', 'place', 'An empty picture of the place', !!setPic || (places.length > 0 && !placeless.length),
      places.length ? names(placeless, true) + (placeless.length > 1 ? ' have' : ' has') + ' no picture yet. An empty picture of the place, with no people, fixes the set and the colors.' : 'Add the place: an empty picture of the location, with no people in it, fixes the set and the colors.',
      places.length ? { type: 'addphoto', sids: placeless } : { type: 'seq' }, true);
    add('Location', 'light', 'Time of day and light', board ? !!String(scene.blight || '').trim() : !!(q && String(q.light || '').trim()),
      'Say the time of day and where the light comes from' + (board ? ', on this board' : ', in the sequence') + '. It keeps the light the same from clip to clip.', { type: board ? 'board' : 'seq' }, false);
    if (!board) add('Location', 'life', 'Background life', !!(q && String(q.life || '').trim()),
      'Say who or what moves behind the action (passers-by, traffic, other guests), or the scene feels empty.', { type: 'seq' }, false);

    if (props.length) {
      var bare = props.filter(function (id) { return !pic(id); });
      add('Props', 'props', 'A picture or sheet of every prop', !bare.length,
        names(bare, true) + (bare.length > 1 ? ' have' : ' has') + ' no picture yet, so ' + (bare.length > 1 ? 'they change' : 'it changes') + ' from clip to clip or goes missing.', { type: 'addphoto', sids: bare }, true);
    }

    var refs = q && !board ? (q.refs || []).filter(function (id) { return subs[id]; }) : [];
    if (refs.length > 1) add('Generation', 'order', 'References in order: place, people, props', refs.every(function (id, i) { return !i || rank(refs[i - 1]) <= rank(id); }),
      'Send the place first, then the people, then the props, in the same order for every clip.', { type: 'sortrefs' }, false);
    if (!board && startStill(scene, project) && (scene.panels || []).length > 1 && att.some(pic)) add('Generation', 'still', 'Pictures sent with the clip', false,
      'The clip starts on panel 1\u2019s approved still, so the reference pictures are not sent. Anyone or anything that first appears later is drawn from the text alone.', { type: 'nostill' }, false, true);
    if (project.boardFirst !== false) { var bs = boardState(scene); add('Generation', 'board', 'Storyboard stills approved', bs.panels > 0 && bs.approved === bs.panels,
      bs.panels ? bs.approved + ' of ' + bs.panels + ' panels have an approved still.' : 'Make this scene\u2019s panels and approve a still for each.', { type: 'board' }, true); }

    var open = items.filter(function (it) { return it.required && it.state === 'todo'; });
    return { items: items, done: items.filter(function (it) { return it.state === 'ok'; }).length, missing: open.length, ready: !open.length };
  }

  // A board is sent from its own slots, not from names found in its text.
  function boardResolve(scene, project) {
    var subs = project.subjects || {}, errors = [], warnings = [], tips = [], d = Number(scene.duration), ps = scene.panels || [];
    var first = scene.sendMode === 'first' && ps[0] && ps[0].approved && ps[0].still && hasFile(project, ps[0].still) ? ps[0].still : null;
    var items = first ? [] : boardItems(scene, project), mode = first ? 'frames' : items.length ? 'references' : 'text', talk = dialogueOf(scene, project);
    items.forEach(function (it) { var o = it.owners[0], u = o && subs[o.sid]; if (u && (u.kind || 'person') === 'person' && String(u.voice || '').trim() && (talk.speakers.indexOf(o.sid) >= 0 || (talk.words && !talk.speakers.length))) it.note += ' Voice: ' + stop(u.voice); });
    var lines = first ? ['First frame image: the approved storyboard frame for shot 1. Start exactly on it; keep its faces, clothes, set and light for the whole clip.'] : items.map(function (it) { return it.label + ': ' + it.note; });
    var body = ps.length ? panelPrompt(scene, project) : String(scene.prompt || '');
    var same = continuityLines(scene, project), cam = cameraLines(scene, project);
    var prompt = (lines.length ? lines.join('\n') + '\n\n' : '') + body + (cam.length ? '\n\n[Camera and look]\n' + cam.join('\n') : '') + (same.length ? '\n\n[Visual and sound continuity]\n' + same.join('\n') : '');
    if (!Number.isInteger(d) || d < 4 || d > 30) errors.push(ps.length ? 'The shots add up to ' + panelSeconds(scene) + ' s. A clip must be a whole number of seconds from 4 to 30.' : 'Duration must be a whole number from 4 to 30 seconds.');
    if (!ps.length) errors.push('Add at least one shot to this board.');
    if (ps.length > 6) errors.push('A board holds at most 6 shots; this one has ' + ps.length + '.');
    if (prompt.length > 20000) errors.push('The prompt is over 20,000 characters.');
    if (project.boardFirst !== false && ps.length) { var bs = boardState(scene); if (bs.approved < bs.panels) errors.push('Storyboard first: ' + bs.approved + ' of ' + bs.panels + ' shots have an approved still.'); }
    var chars = (scene.chars || []).map(function (c) { return c && c.sid; }).filter(function (id) { return subs[id]; });
    var named = []; ps.forEach(function (p) { spans([p.action, (p.dialogue || []).map(function (x) { return x.who + ' ' + x.line; }).join(' ')].join(' '), project).forEach(function (sp) { var u = subs[sp.sid]; if (u && (u.kind || 'person') === 'person' && chars.indexOf(sp.sid) < 0 && named.indexOf(sp.sid) < 0 && !chars.some(function (c) { return (subs[c].group || subs[c].name) === (u.group || u.name); })) named.push(sp.sid); }); });
    if (named.length) warnings.push(named.map(function (id) { return cap(subs[id].name); }).join(', ') + (named.length > 1 ? ' are' : ' is') + ' in the shots but not in a character slot, so ' + (named.length > 1 ? 'their looks' : 'the look') + ' may drift.');
    var bare = chars.filter(function (id) { return !firstImage(project, id); }); if (bare.length) tips.push({ type: 'addFile', sids: bare, text: bare.map(function (id) { return cap(subs[id].name); }).join(', ') + (bare.length > 1 ? ' have' : ' has') + ' no picture yet, so ' + (bare.length > 1 ? 'they are' : 'it is') + ' described in words only.' });
    if (scene.seed !== '' && scene.seed != null && !/^\d+$/.test(String(scene.seed))) errors.push('Seed must be a whole number or empty.');
    var tl = timeline(prompt, d); tl.issues.forEach(function (x) { warnings.push(x); });
    var att = (scene.setSid && subs[scene.setSid] ? [scene.setSid] : []).concat(chars), cl = checklist(scene, project, att);
    if (project.checklistFirst !== false) cl.items.forEach(function (it) { if (it.required && it.state === 'todo' && it.key !== 'board') errors.push('Checklist: ' + it.detail); });
    cl.items.forEach(function (it) { if (it.key === 'dialogue' && it.state === 'warn') warnings.push(it.detail); });
    return { mode: mode, prompt: prompt, media: items, errors: errors, warnings: warnings, tips: tips, fixes: [], timeline: tl, lines: lines, attached: att, firstFrame: first, lastFrame: null, continued: false, checklist: cl };
  }
  function resolve(scene, project) {
    if (scene.board) return boardResolve(scene, project);
    var cont = continuity(scene, project), original = scene, board = hasPanels(scene), still = startStill(scene, project);
    if (board) scene = Object.assign({}, scene, { prompt: panelPrompt(scene, project) });
    if (cont && cont.frame) scene = Object.assign({}, scene, { firstFrame: cont.frame, mode: 'frames' });
    else if (still) scene = Object.assign({}, scene, { firstFrame: still, mode: 'frames' });
    var subs = project.subjects || {}, media = project.media || {}, map = tagMap(project), mode = modeOf(scene, project);
    var errors = [], warnings = [], tips = [], fixes = [], src = String(scene.prompt || ''), notes = scene.notes || {};
    if (cont && cont.error) errors.push(cont.error);
    var att = attached(scene, project), sl = mode === 'references' ? sendList(scene, project) : { items: [], dropped: [] };
    var labels = {}, noted = {}, unknown = [], seq = seqOf(scene, project), looks = (seq && seq.looks) || {};
    sl.items.forEach(function (it) { it.owners.forEach(function (o) { (labels[o.sid] = labels[o.sid] || []).push(it.label); }); });
    function tagOf(sid) { return '@' + subs[sid].tag; }
    function list(ids) { return ids.map(tagOf).join(', '); }
    function frameOf(sid) { // does this subject's media include the row's first or last frame?
      var ids = (subs[sid].media || []).map(function (m) { return m.id; });
      return scene.firstFrame && ids.indexOf(scene.firstFrame) >= 0 ? 'First frame image' : scene.lastFrame && ids.indexOf(scene.lastFrame) >= 0 ? 'Last frame image' : null;
    }
    function named(name, offset) { return /(^|[.!?:]["')\]]?\s+|\n\s*(?:[-*•]\s*)?)$/.test(src.slice(Math.max(0, offset - 12), offset)) ? cap(name) : name; }

    // A hand-written note line for a subject that is not being sent loses its "@tag:" lead.
    src = src.replace(/^([ \t]*(?:[-*•][ \t]*)?)@([A-Za-z0-9_]+)[ \t]*(?:\([^)\n]*\))?[ \t]*:[ \t]*/gm, function (whole, lead, raw) {
      var sid = map[raw.toLowerCase()];
      if (!sid || labels[sid] || (mode === 'frames' && frameOf(sid))) return whole;
      noted[sid] = 1; return lead;
    });
    var prompt = src.replace(TAG_RE, function (whole, raw, offset) {
      if (!isTagAt(src, offset)) return whole;
      var sid = map[raw.toLowerCase()];
      if (!sid) { if (unknown.indexOf(raw) < 0) unknown.push(raw); return whole; }
      var name = named(subs[sid].name || subs[sid].tag, offset);
      if (atNoteStart(src, offset, whole.length)) {
        if (labels[sid]) { noted[sid] = 1; return labels[sid].join(', '); }
        if (mode === 'frames' && frameOf(sid)) { noted[sid] = 1; return frameOf(sid); }
      }
      return name;
    });

    // Note lines written from the library for everything that has no hand-written note.
    var lines = [], firstFor = {}, talk = dialogueOf(original, project);
    // How a character sounds goes with them into every clip they speak in (all of them when a line has no clear speaker).
    function voiceOf(sid) { var u = subs[sid]; return (u.kind || 'person') === 'person' && String(u.voice || '').trim() && (talk.speakers.indexOf(sid) >= 0 || (talk.words && !talk.speakers.length)) ? 'Voice: ' + stop(u.voice) : ''; }
    function keep(sid) { var first = !firstFor[sid]; firstFor[sid] = 1; return first ? [stop(subs[sid].note), stop(looks[sid] ? 'In this sequence: ' + looks[sid] : ''), stop(notes[sid]), voiceOf(sid)].filter(Boolean).join(' ') : ''; }
    sl.items.forEach(function (it) {
      var owners = it.owners.filter(function (o) { return !noted[o.sid]; });
      if (!owners.length) return;
      var who = owners.length === 1
        ? cap(subs[owners[0].sid].name) + (owners[0].where ? ', ' + owners[0].where : '')
        : owners.map(function (o, i) { var n = subs[o.sid].name; return (i ? n : cap(n)) + (o.where ? ' ' + o.where : ''); }).join('; ');
      var k = owners.map(function (o) { return keep(o.sid); }).filter(Boolean).join(' ');
      lines.push(it.label + ': ' + who + '.' + (k ? ' ' + k : ''));
    });
    att.forEach(function (sid) { // subjects that cannot send media still pass on their scene note as plain text
      if (labels[sid] || noted[sid]) return;
      var fr = mode === 'frames' ? frameOf(sid) : null, n = [stop(looks[sid] ? 'In this sequence: ' + looks[sid] : ''), stop(notes[sid]), voiceOf(sid)].filter(Boolean).join(' ');
      if (fr) lines.push(fr + ': ' + cap(subs[sid].name) + '.' + (n ? ' ' + n : ''));
      else if (n) lines.push(cap(subs[sid].name) + ': ' + n);
    });
    if (cont && cont.frame) lines.unshift('First frame image: the last frame of the previous scene. Continue the action from it with no cut.');
    else if (still) lines.unshift('First frame image: the approved storyboard frame for the first shot. Start exactly on it; keep its faces, clothes, set and light for the whole clip.');
    if (lines.length) {
      var head = /^\[Reference assets\][ \t]*$/mi.exec(prompt);
      if (head) {
        var from = head.index + head[0].length, gap = prompt.indexOf('\n\n', from), at = gap < 0 ? prompt.length : gap;
        var bullet = /^\n[ \t]*- /.test(prompt.slice(from, from + 6)) ? '- ' : '';
        prompt = prompt.slice(0, at) + '\n' + lines.map(function (x) { return bullet + x; }).join('\n') + prompt.slice(at);
      } else prompt = (/^\[[^\]\n]+\][ \t]*$/m.test(prompt) ? '[Reference assets]\n' : '') + lines.join('\n') + '\n\n' + prompt;
    }

    var lk = cameraLines(scene, project).concat(lookLines(scene));
    if (lk.length) prompt = prompt.replace(/\s+$/, '') + '\n\n[Camera and look]\n' + lk.join('\n');
    // What stays the same: the sequence's set, light, wardrobe and sound, then the line for the whole series. The guide
    // collects these under "Visual and sound continuity"; if the prompt already has that section they go into it.
    var same = continuityLines(scene, project, att);
    if (same.length) {
      var sec = /^\[Visuals? and (?:sound )?continuity\][ \t]*$/mi.exec(prompt);
      if (sec) { var after = sec.index + sec[0].length; prompt = prompt.slice(0, after) + '\n' + same.join('\n') + prompt.slice(after); }
      else prompt = prompt.replace(/\s+$/, '') + '\n\n' + (/^\[[^\]\n]+\][ \t]*$/m.test(prompt) ? '[Visual and sound continuity]\n' : 'Keep the same in every shot:\n') + same.join('\n');
    }

    // Checks. Errors block a generation; warnings are shown before you spend.
    var d = Number(scene.duration);
    if (!Number.isInteger(d) || d < 4 || d > 30) errors.push('Duration must be a whole number from 4 to 30 seconds.');
    if (prompt.length > 20000) errors.push('The prompt is over 20,000 characters once references are written in.');
    if (mode === 'frames' && !(scene.firstFrame && hasFile(project, scene.firstFrame))) errors.push('Frames input needs a first frame image.');
    if (mode === 'references' && !sl.items.length) errors.push('References input needs at least one subject with an image, video or audio.');
    if (mode !== 'frames' && !String(scene.prompt || '').trim()) errors.push('A prompt is required.');
    if (project.boardFirst !== false) {
      var bs = boardState(original);
      if (!bs.panels) errors.push('Storyboard first: make this scene\'s panels and approve a still for each before generating.');
      else if (bs.approved < bs.panels) errors.push('Storyboard first: ' + bs.approved + ' of ' + bs.panels + ' panels have an approved still.');
    }
    if (board && Math.abs(panelSeconds(original) - d) > 0.001) errors.push('The panels add up to ' + panelSeconds(original) + ' s but the clip is ' + d + ' s.');
    if (scene.seed !== '' && scene.seed != null && !/^\d+$/.test(String(scene.seed))) errors.push('Seed must be a whole number or empty.');
    var cl = checklist(original, project, att);
    if (project.checklistFirst !== false) cl.items.forEach(function (it) { if (it.required && it.state === 'todo' && it.key !== 'board') errors.push('Checklist: ' + it.detail); });
    cl.items.forEach(function (it) { if (it.key === 'dialogue' && it.state === 'warn') warnings.push(it.detail); });
    var unnamed = att.filter(function (sid) { return !subs[sid].named; });
    if (unnamed.length) errors.push((unnamed.length > 1 ? unnamed.length + ' attached references need' : 'An attached reference needs') + ' a name before ' + (unnamed.length > 1 ? 'they' : 'it') + ' can be used.');
    ['video', 'audio'].forEach(function (k) {
      var secs = sl.items.filter(function (it) { return it.kind === k; }).reduce(function (n, it) { return n + (Number(media[it.id].duration) || 0); }, 0);
      if (secs > LIMITS.mediaSeconds + 0.05) errors.push('Reference ' + k + ' adds up to ' + Math.round(secs) + ' s; the limit is ' + LIMITS.mediaSeconds + ' s in total.');
    });
    if (sl.dropped.length) warnings.push(sl.dropped.length + ' reference file' + (sl.dropped.length > 1 ? 's are' : ' is') + ' left out: a clip can carry 10 images, 5 videos and 5 audio clips, 20 in total.');
    if (unknown.length) warnings.push('Nothing is named ' + unknown.map(function (t) { return '@' + t; }).join(', ') + '. It is sent as typed.');
    var bare = att.filter(function (sid) { return subs[sid].named && !subjectMedia(project, sid).length; });
    if (bare.length && mode !== 'frames') tips.push({ type: 'addFile', sids: bare, text: bare.map(function (sid) { return cap(subs[sid].name); }).join(', ') + (bare.length > 1 ? ' have' : ' has') + ' no photo yet. Without one, the look can change from scene to scene.' });
    if (mode !== 'references') {
      var unsent = att.filter(function (sid) { return subjectMedia(project, sid).length && !(mode === 'frames' && frameOf(sid)); });
      if (unsent.length) tips.push({ type: 'unsent', sids: unsent, text: unsent.map(function (sid) { return cap(subs[sid].name); }).join(', ') + (mode === 'frames' ? ' cannot be sent together with a first frame' : ' is not sent with text-only input') + ', so only the name is used.' });
    }
    if (mode !== 'frames' && scene.lastFrame) warnings.push('The last frame is only used with frames input.');
    if (/\u2039[^\u203a\n]*\u203a/.test(prompt)) warnings.push('Template hints in \u2039angle marks\u203a are still in the prompt. Replace or delete them.');
    var tl = timeline(scene.prompt, d);
    tl.issues.forEach(function (x) { warnings.push(x); });
    if (tl.end != null && Number.isInteger(tl.end) && tl.end >= 4 && tl.end <= 30 && tl.end !== d) fixes.push({ type: 'duration', value: tl.end, label: 'Set the clip to ' + tl.end + ' s' });
    return { mode: mode, prompt: prompt, media: sl.items, errors: errors, warnings: warnings, tips: tips, fixes: fixes, timeline: tl, lines: lines, attached: att, firstFrame: scene.firstFrame || null, lastFrame: scene.lastFrame || null, continued: !!(cont && cont.frame), checklist: cl };
  }

  var api = { KEEP: KEEP, LEAVE: LEAVE, composeNote: composeNote, LOOK: LOOK, lookLines: lookLines, continuity: continuity, splitShots: splitShots, joinShots: joinShots, KINDS: KINDS, forms: forms, spans: spans, questions: questions, unknownNames: unknownNames, slug: slug, cap: cap, tagMap: tagMap, mentions: mentions, attached: attached, sendList: sendList, subjectMedia: subjectMedia, modeOf: modeOf, timeline: timeline, resolve: resolve, LIMITS: LIMITS, seqOf: seqOf, continuityLines: continuityLines, boardItems: boardItems, looksOf: looksOf, firstImage: firstImage, hasPanels: hasPanels, panelSeconds: panelSeconds, panelPrompt: panelPrompt, startStill: startStill, boardState: boardState, sayLine: sayLine, SHEET: SHEET, CAMERA: CAMERA, hasCamera: hasCamera, cameraLines: cameraLines, dialogueOf: dialogueOf, checklist: checklist };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SH = api;
})(this);
