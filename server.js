const express = require('express');
const gen = require('./gen');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 8080;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const QFILE = path.join(DATA, 'questions.json');
const HFILE = path.join(DATA, 'history.json');
if (!fs.existsSync(DATA)) fs.mkdirSync(DATA, { recursive: true });
if (!fs.existsSync(QFILE)) fs.copyFileSync(path.join(__dirname, 'data', 'questions.json'), QFILE);

// ---------- question bank ----------
let QS = JSON.parse(fs.readFileSync(QFILE, 'utf8'));
// Merge new questions shipped with the repo into a persistent data volume (once per id; admin deletions stay deleted).
(function mergeSeed() {
  const SEED = path.join(__dirname, 'data', 'questions.json');
  if (path.resolve(SEED) === path.resolve(QFILE)) return;
  const SF = path.join(DATA, 'seeded.json');
  let seeded; const first = !fs.existsSync(SF);
  try { seeded = new Set(JSON.parse(fs.readFileSync(SF, 'utf8'))); } catch { seeded = new Set(); }
  const have = new Set(QS.map(q => q.id)), texts = new Set(QS.map(q => q.q.toLowerCase())); let n = 0;
  for (const q of JSON.parse(fs.readFileSync(SEED, 'utf8'))) {
    if (seeded.has(q.id)) continue; seeded.add(q.id);
    if (first && q.id[0] !== 'x') continue;            // original starter set was already in the volume
    if (have.has(q.id) || texts.has(q.q.toLowerCase())) continue;
    QS.push(q); n++;
  }
  fs.writeFileSync(SF, JSON.stringify([...seeded]));
  if (n) { fs.writeFileSync(QFILE, JSON.stringify(QS, null, 1)); console.log('Merged ' + n + ' new seed questions'); }
})();
const saveQs = () => { fs.writeFileSync(QFILE + '.tmp', JSON.stringify(QS, null, 1)); fs.renameSync(QFILE + '.tmp', QFILE); };
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const words = s => new Set(norm(s).split(' ').filter(w => w.length > 2));
function findDup(q, list = QS, ignoreId) {
  const n = norm(q.q), w = words(q.q);
  for (const x of list) {
    if (x.id === ignoreId) continue;
    if (norm(x.q) === n) return x;
    if (x.cat === q.cat) {
      const w2 = words(x.q); let inter = 0; w.forEach(t => w2.has(t) && inter++);
      const uni = w.size + w2.size - inter;
      if (uni && inter / uni >= 0.85 && norm(x.a) === norm(q.a)) return x;
    }
  }
  return null;
}
function validQ(b) {
  const q = { cat: String(b.cat || '').trim(), sub: String(b.sub || 'General').trim(), diff: String(b.diff || '').toLowerCase(), q: String(b.q || '').trim(), a: String(b.a || '').trim(), w: (b.w || []).map(x => String(x).trim()), fact: String(b.fact || '').trim() };
  if (!q.cat || !q.q || !q.a) return 'cat, q and a are required';
  if (!['easy', 'medium', 'hard'].includes(q.diff)) return 'diff must be easy, medium or hard';
  if (q.w.length !== 3 || q.w.some(x => !x)) return 'exactly 3 wrong answers required';
  if (new Set([q.a, ...q.w].map(norm)).size !== 4) return 'answers must all be different';
  return q;
}
const newId = () => 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

// ---------- history (per device) ----------
let HIST = { devices: {} };
try { HIST = JSON.parse(fs.readFileSync(HFILE, 'utf8')); } catch {}
let hTimer;
const saveHist = () => { clearTimeout(hTimer); hTimer = setTimeout(() => fs.writeFile(HFILE, JSON.stringify(HIST), () => {}), 2000); };

// ---------- app ----------
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));
const server = http.createServer(app);
const io = new Server(server, { pingInterval: 10000, pingTimeout: 8000 });

app.get('/api/meta', (req, res) => {
  const cats = {};
  for (const q of QS) { const c = cats[q.cat] || (cats[q.cat] = { total: 0, easy: 0, medium: 0, hard: 0, subs: {} }); c.total++; c[q.diff]++; c.subs[q.sub] = (c.subs[q.sub] || 0) + 1; }
  res.json({ cats });
});
const adm = (req, res, next) => req.get('x-admin-token') === ADMIN_PASSWORD ? next() : res.status(401).json({ error: 'Wrong admin password' });
app.get('/api/admin/questions', adm, (req, res) => res.json(QS));
app.post('/api/admin/questions', adm, (req, res) => {
  const q = validQ(req.body); if (typeof q === 'string') return res.status(400).json({ error: q });
  const d = findDup(q); if (d) return res.status(409).json({ error: 'Duplicate of: ' + d.q, duplicate: d });
  q.id = newId(); QS.push(q); saveQs(); res.json(q);
});
app.put('/api/admin/questions/:id', adm, (req, res) => {
  const i = QS.findIndex(x => x.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'Not found' });
  const q = validQ(req.body); if (typeof q === 'string') return res.status(400).json({ error: q });
  const d = findDup(q, QS, req.params.id); if (d) return res.status(409).json({ error: 'Duplicate of: ' + d.q });
  q.id = req.params.id; QS[i] = q; saveQs(); res.json(q);
});
app.delete('/api/admin/questions/:id', adm, (req, res) => {
  const n = QS.length; QS = QS.filter(x => x.id !== req.params.id); saveQs(); res.json({ deleted: n - QS.length });
});
app.post('/api/admin/import', adm, (req, res) => {   // bulk add (also usable for AI-generated batches)
  const list = Array.isArray(req.body) ? req.body : [];
  const added = [], rejected = [];
  for (const b of list) {
    const q = validQ(b); if (typeof q === 'string') { rejected.push({ q: b.q, reason: q }); continue; }
    const d = findDup(q); if (d) { rejected.push({ q: b.q, reason: 'duplicate of ' + d.id }); continue; }
    q.id = newId(); QS.push(q); added.push(q.id);
  }
  if (added.length) saveQs(); res.json({ added: added.length, rejected });
});

// ---------- AI question generation (keeps the bank evolving) ----------
let genBusy = false, lastGen = {};
async function topUp({ cat, sub, diff = 'any', n = 10 }) {
  const existing = shuffle(QS.filter(q => q.cat === cat && (!sub || q.sub === sub))).slice(0, 60).map(q => q.q);
  const list = await gen.generate({ cat, sub, diff, n, existing });
  const added = [], rejected = [];
  for (const b of list) {
    b.cat = cat; if (sub) b.sub = sub;
    const q = validQ(b); if (typeof q === 'string') { rejected.push(q); continue; }
    if (findDup(q)) { rejected.push('duplicate'); continue; }
    q.id = newId(); q.src = 'ai'; QS.push(q); added.push(q.id);
  }
  if (added.length) saveQs();
  console.log(`AI top-up ${cat}${sub ? '/' + sub : ''}: +${added.length}, rejected ${rejected.length}`);
  return { added: added.length, rejected: rejected.length };
}
async function autoTopUp(cats, perCat = 8) {   // fire-and-forget; one run at a time, 10 min cooldown per category
  if (!gen.enabled() || genBusy) return; genBusy = true;
  try { for (const cat of cats) { if (Date.now() - (lastGen[cat] || 0) < 600e3) continue; lastGen[cat] = Date.now(); await topUp({ cat, n: perCat }).catch(e => console.error('top-up failed', e.message)); } }
  finally { genBusy = false; }
}
function scheduledTopUp() {   // every AUTO_HOURS: grow the least-stocked categories
  const count = {}; QS.forEach(q => count[q.cat] = (count[q.cat] || 0) + 1);
  autoTopUp(Object.keys(count).sort((a, b) => count[a] - count[b]).slice(0, 3), 10);
}
if (gen.enabled()) { setTimeout(scheduledTopUp, 30e3); setInterval(scheduledTopUp, (+process.env.AUTO_HOURS || 6) * 3600e3); }
app.get('/api/ai', (req, res) => res.json({ enabled: gen.enabled() }));
app.post('/api/admin/generate', adm, async (req, res) => {
  try { const { cat, sub, diff, n } = req.body; if (!cat) return res.status(400).json({ error: 'cat required' }); res.json(await topUp({ cat, sub, diff, n: Math.min(20, +n || 10) })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ---------- game ----------
const rooms = new Map();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const genCode = () => { let c; do { c = Array.from({ length: 5 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); } while (rooms.has(c)); return c; };
const key = n => n.trim().toLowerCase();
const TEAMS = ['Simba', 'Chui'];
const EMOJI = ['😂', '🔥', '👏', '😮', '😭', '💯', '🇰🇪', '🎉'];

function makeRoom(sid) {
  const r = { code: genCode(), hostToken: Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), hostSid: sid, players: new Map(), phase: 'lobby', used: new Set(), settings: { cats: ['Mixed'], diff: 'any', count: 10, time: 15, mode: 'classic' }, main: null, run: null, cur: null, timer: null, paused: false, left: 0, poll: null, ret: null, last: Date.now() };
  rooms.set(r.code, r); return r;
}
function schedule(r, ms, fn) { clearTimeout(r.timer && r.timer.id); r.timer = { id: setTimeout(() => { r.timer = null; fn(); }, ms), endsAt: Date.now() + ms, fn }; }
function clearTimer(r) { if (r.timer) clearTimeout(r.timer.id); r.timer = null; }
const active = r => [...r.players.values()];
const eligible = (r, p) => r.run && (r.run.participants ? r.run.participants.has(p.key) : !p.eliminated);
const catsOf = r => (r.settings.cats.includes('Mixed') || !r.settings.cats.length) ? [...new Set(QS.map(q => q.cat))] : r.settings.cats;

function pickQuestions(r, cats, diff, n) {
  let pool = QS.filter(q => cats.includes(q.cat) && (diff === 'any' || q.diff === diff));
  const banned = new Set(r.used);
  for (const p of r.players.values()) (HIST.devices[p.deviceId] || []).forEach(id => banned.add(id));
  let avail = pool.filter(q => !banned.has(q.id));
  if (avail.length < n) { // nearly exhausted: reset history for this pool and reshuffle
    const ids = new Set(pool.map(q => q.id));
    ids.forEach(id => r.used.delete(id));
    for (const p of r.players.values()) if (HIST.devices[p.deviceId]) HIST.devices[p.deviceId] = HIST.devices[p.deviceId].filter(id => !ids.has(id));
    avail = pool;
  }
  // de-dupe by text, rotate sub-categories so similar questions don't follow each other
  const seen = new Set(), groups = new Map();
  for (const q of shuffle(avail)) { const t = norm(q.q); if (seen.has(t)) continue; seen.add(t); const k = q.cat + '/' + q.sub; (groups.get(k) || groups.set(k, []).get(k)).push(q); }
  const out = []; let lastK = null;
  while (out.length < n && groups.size) {
    let keys = shuffle([...groups.keys()]); if (keys.length > 1) keys = keys.filter(k => k !== lastK);
    // prefer the biggest remaining groups so small ones are not exhausted instantly
    keys.sort((a, b) => groups.get(b).length - groups.get(a).length + (Math.random() - .5) * 3);
    const k = keys[0]; out.push(groups.get(k).pop()); lastK = k; if (!groups.get(k).length) groups.delete(k);
  }
  out.forEach(q => r.used.add(q.id));
  for (const p of r.players.values()) { const h = HIST.devices[p.deviceId] || (HIST.devices[p.deviceId] = []); out.forEach(q => h.push(q.id)); if (h.length > 3000) h.splice(0, h.length - 3000); }
  saveHist();
  return out;
}

function newRun(r, kind, questions, timeSec, participants, title) {
  return { kind, title, questions, idx: -1, timeSec, participants, scores: {}, streaks: {}, prev: {}, lastElim: null };
}
function startMain(r) {
  const s = r.settings;
  const time = s.mode === 'quick' ? 5 : s.time;
  const qs = pickQuestions(r, catsOf(r), s.diff, s.count);
  if (!qs.length) return 'No questions match those settings';
  autoTopUp(catsOf(r).filter(c => QS.filter(q => q.cat === c).length - r.used.size < 40).slice(0, 2));
  r.main = newRun(r, 'main', qs, time, null, 'Main game');
  for (const p of r.players.values()) { p.eliminated = false; p.team = null; r.main.scores[p.key] = 0; r.main.streaks[p.key] = 0; }
  if (s.mode === 'team') shuffle(active(r)).forEach((p, i) => p.team = TEAMS[i % 2]);
  r.run = r.main; r.ret = null; nextQuestion(r); return null;
}
function nextQuestion(r) {
  const run = r.run; run.idx++;
  if (run.idx >= run.questions.length) return finishRun(r);
  const q = run.questions[run.idx];
  const order = shuffle([0, 1, 2, 3]), all = [q.a, ...q.w];
  const opts = order.map(i => all[i]);
  r.cur = { q, opts, correct: order.indexOf(0), startedAt: Date.now(), ms: run.timeSec * 1000, answers: new Map() };
  r.phase = 'question'; r.paused = false;
  schedule(r, r.cur.ms + 400, () => endQuestion(r));
  broadcast(r);
}
function endQuestion(r) {
  if (r.phase !== 'question') return;
  clearTimer(r);
  for (const p of r.players.values()) if (eligible(r, p) && !r.cur.answers.has(p.key)) r.run.streaks[p.key] = 0;
  r.phase = 'reveal';
  schedule(r, r.run.timeSec <= 5 ? 3500 : 5000, () => showBoard(r));
  broadcast(r);
}
function ranking(r) {
  const run = r.run;
  const rows = active(r).filter(p => run.participants ? run.participants.has(p.key) : true).map(p => ({ name: p.name, key: p.key, score: run.scores[p.key] || 0, team: p.team, out: !!p.eliminated }));
  rows.sort((a, b) => (a.out - b.out) || b.score - a.score || a.name.localeCompare(b.name));
  rows.forEach((x, i) => { x.rank = i + 1; x.prev = run.prev[x.key] || null; });
  return rows;
}
function showBoard(r) {
  const run = r.run, last = run.idx >= run.questions.length - 1;
  run.lastElim = null;
  if (run.kind === 'main' && r.settings.mode === 'elimination' && (run.idx + 1) % 3 === 0 && !last) {
    const alive = active(r).filter(p => !p.eliminated);
    if (alive.length > 2) {
      const min = Math.min(...alive.map(p => run.scores[p.key] || 0));
      const low = shuffle(alive.filter(p => (run.scores[p.key] || 0) === min))[0];
      low.eliminated = true; run.lastElim = low.name;
    }
  }
  r.phase = 'board'; r.boardRows = ranking(r);
  r.paused = false;
  schedule(r, last ? 6000 : 5000, () => advance(r));
  broadcast(r);
  r.boardRows.forEach(x => run.prev[x.key] = x.rank);
}
function advance(r) { r.run.idx >= r.run.questions.length - 1 ? finishRun(r) : nextQuestion(r); }
function finishRun(r) {
  clearTimer(r); r.cur = null; r.paused = false;
  r.boardRows = ranking(r);
  if (r.run.kind === 'main') { r.phase = 'final'; return broadcast(r); }
  r.phase = 'cdone'; broadcast(r);
  schedule(r, 9000, () => returnFromChallenge(r));
}
function returnFromChallenge(r) {
  r.run = r.main; r.cur = null; r.paused = false; r.boardRows = ranking(r);
  const ret = r.ret || { phase: r.main ? 'final' : 'lobby' }; r.ret = null;
  if (ret.phase === 'board' && r.main) { r.phase = 'board'; r.boardRows = ranking(r); broadcast(r); schedule(r, 2500, () => advance(r)); }
  else { r.phase = ret.phase; broadcast(r); }
}

function teamScores(r) {
  if (!r.run || r.settings.mode !== 'team' || r.run.kind !== 'main') return null;
  const t = { Simba: 0, Chui: 0 }; for (const p of r.players.values()) if (p.team) t[p.team] += r.run.scores[p.key] || 0;
  return TEAMS.map(n => ({ team: n, score: t[n], members: active(r).filter(p => p.team === n).length }));
}
function viewFor(r, sid) {
  const isHost = sid === r.hostSid, p = active(r).find(x => x.sid === sid);
  const run = r.run, c = r.cur, ph = r.phase;
  const left = r.paused ? r.left : r.timer ? Math.max(0, r.timer.endsAt - Date.now()) : 0;
  const v = { code: r.code, role: isHost ? 'host' : 'player', phase: ph, paused: r.paused, settings: r.settings, left,
    players: active(r).map(x => ({ name: x.name, connected: x.connected, team: x.team, out: !!x.eliminated })),
    me: p ? { name: p.name, team: p.team, out: !!p.eliminated, score: run ? run.scores[p.key] || 0 : 0, streak: run ? run.streaks[p.key] || 0 : 0, plays: !!(run && eligible(r, p)) } : null,
    run: run ? { kind: run.kind, title: run.title, n: run.idx + 1, total: run.questions.length, names: run.participants ? [...run.participants].map(k => r.players.get(k)?.name) : null } : null,
    poll: r.poll ? { id: r.poll.id, from: r.poll.from, cat: r.poll.cat, count: r.poll.count, to: r.poll.to ? r.players.get(r.poll.to)?.name : null, mine: p ? r.poll.votes[p.key] : undefined, yes: Object.values(r.poll.votes).filter(Boolean).length, voters: r.poll.voters.length } : null };
  if (c && (ph === 'question' || ph === 'reveal')) {
    v.q = { text: c.q.q, opts: c.opts, cat: c.q.cat, sub: c.q.sub, diff: c.q.diff, ms: c.ms };
    v.answered = c.answers.size; v.expect = active(r).filter(x => eligible(r, x) && x.connected).length;
    const mine = p && c.answers.get(p.key); v.choice = mine ? mine.i : null;
    if (ph === 'reveal') {
      v.reveal = { correct: c.correct, fact: c.q.fact, counts: [0, 1, 2, 3].map(i => [...c.answers.values()].filter(a => a.i === i).length), pts: mine ? mine.pts : 0, streak: mine ? mine.streak : 0 };
      if (run.participants) v.reveal.picks = [...c.answers.entries()].map(([k, a]) => ({ name: r.players.get(k)?.name, i: a.i, pts: a.pts }));
    }
  }
  if (ph === 'board' || ph === 'final' || ph === 'cdone') { v.board = r.boardRows; v.teams = teamScores(r); v.elim = run && run.lastElim; }
  return v;
}
function broadcast(r) {
  r.last = Date.now();
  if (r.hostSid) io.to(r.hostSid).emit('view', viewFor(r, r.hostSid));
  for (const p of r.players.values()) if (p.sid && p.connected) io.to(p.sid).emit('view', viewFor(r, p.sid));
}
function earlyEnd(r) {
  if (r.phase !== 'question') return;
  const els = active(r).filter(p => eligible(r, p) && p.connected);
  if (els.length && els.every(p => r.cur.answers.has(p.key))) endQuestion(r);
}

// ---- challenges ----
function startPoll(r, from, cat, count, to) {
  const voters = to ? [to.key] : active(r).filter(p => p.connected && p.key !== from.key).map(p => p.key);
  if (!voters.length) return 'Nobody else to challenge';
  const poll = { id: Math.random().toString(36).slice(2), from: from.name, fromKey: from.key, cat, count, to: to && to.key, votes: { [from.key]: true }, voters };
  r.poll = poll;
  poll.t = setTimeout(() => resolvePoll(r, poll, true), 15000);
  broadcast(r); return null;
}
function resolvePoll(r, poll, timeout) {
  if (r.poll !== poll) return;
  const yes = Object.values(poll.votes).filter(Boolean).length, no = Object.values(poll.votes).filter(v => v === false).length;
  const total = poll.to ? 1 : poll.voters.length + 1;
  let ok = null;
  if (poll.to) { if (poll.votes[poll.to] === true) ok = true; else if (poll.votes[poll.to] === false || timeout) ok = false; }
  else if (yes > total / 2) ok = true; else if (timeout || no >= total / 2) ok = false;
  if (ok === null) return broadcast(r);
  clearTimeout(poll.t); r.poll = null;
  io.to(r.code).emit('toast', ok ? 'Challenge accepted!' : 'Challenge declined');
  if (!ok || !['lobby', 'board', 'final'].includes(r.phase)) return broadcast(r);
  const parts = new Set(Object.keys(poll.votes).filter(k => poll.votes[k] && r.players.has(k)));
  const qs = pickQuestions(r, [poll.cat === 'Mixed' ? null : poll.cat].filter(Boolean).length ? [poll.cat] : catsOf(r), 'any', poll.count);
  const title = poll.to ? `${poll.from} vs ${r.players.get(poll.to).name}` : `${poll.from}'s challenge`;
  const run = newRun(r, poll.to ? 'h2h' : 'challenge', qs, r.settings.mode === 'quick' ? 5 : Math.min(r.settings.time, 15), parts, title);
  parts.forEach(k => { run.scores[k] = 0; run.streaks[k] = 0; });
  r.ret = { phase: r.phase }; clearTimer(r); r.run = run; nextQuestion(r);
}

io.on('connection', sock => {
  let room = null, me = null;
  const on = (ev, fn) => sock.on(ev, (d, cb) => { try { fn(d || {}, typeof cb === 'function' ? cb : () => {}); } catch (e) { console.error(ev, e); } });
  const isHost = () => room && room.hostSid === sock.id;

  on('create', (d, cb) => { room = makeRoom(sock.id); sock.join(room.code); cb({ ok: true, code: room.code, token: room.hostToken }); broadcast(room); });
  on('hostRejoin', (d, cb) => {
    const r = rooms.get(String(d.code || '').toUpperCase());
    if (!r || r.hostToken !== d.token) return cb({ ok: false, error: 'Room not found' });
    room = r; r.hostSid = sock.id; sock.join(r.code); cb({ ok: true }); broadcast(r);
  });
  on('join', (d, cb) => {
    const r = rooms.get(String(d.code || '').toUpperCase().trim());
    if (!r) return cb({ ok: false, error: 'Room not found. Check the code.' });
    const name = String(d.name || '').trim().slice(0, 16), dev = String(d.deviceId || sock.id).slice(0, 40);
    if (!name) return cb({ ok: false, error: 'Enter a nickname' });
    const k = key(name); let p = r.players.get(k);
    if (p) {
      if (p.connected && p.deviceId !== dev) return cb({ ok: false, error: 'That nickname is taken in this room' });
      if (p.sid && p.sid !== sock.id) io.sockets.sockets.get(p.sid)?.disconnect?.(true);
      p.sid = sock.id; p.connected = true;
    } else {
      if (r.players.size >= 60) return cb({ ok: false, error: 'Room is full' });
      p = { key: k, name, deviceId: dev, sid: sock.id, connected: true, team: null, eliminated: false };
      r.players.set(k, p);
      if (r.run) { r.run.scores[k] = r.run.scores[k] ?? 0; r.run.streaks[k] = 0; if (r.main && r.main !== r.run) { r.main.scores[k] = 0; r.main.streaks[k] = 0; } if (r.main) { r.main.scores[k] ??= 0; r.main.streaks[k] ??= 0; } if (r.settings.mode === 'team') p.team = TEAMS[r.players.size % 2]; }
    }
    room = r; me = p; sock.join(r.code); cb({ ok: true, code: r.code, name: p.name }); broadcast(r);
  });
  on('answer', d => {
    if (!room || !me || room.phase !== 'question' || room.paused) return;
    const r = room, c = r.cur, p = r.players.get(me.key);
    if (!p || !eligible(r, p) || c.answers.has(p.key)) return;
    const i = d.i | 0; if (i < 0 || i > 3) return;
    const el = Date.now() - c.startedAt, frac = Math.max(0, 1 - el / c.ms), ok = i === c.correct;
    const run = r.run, rec = { i, pts: 0, prevScore: run.scores[p.key] || 0, prevStreak: run.streaks[p.key] || 0, streak: 0 };
    if (ok) {
      run.streaks[p.key] = rec.prevStreak + 1; const st = run.streaks[p.key];
      rec.pts = 100 + Math.round(50 * frac) + (st >= 3 ? Math.min(100, 25 * (st - 2)) : 0); rec.streak = st;
    } else run.streaks[p.key] = 0;
    run.scores[p.key] = rec.prevScore + rec.pts; c.answers.set(p.key, rec);
    sock.emit('answered', { ok });  // only confirms receipt, not correctness
    broadcast(r); earlyEnd(r);
  });
  on('react', d => {
    if (!room || !EMOJI.includes(d.e)) return;
    const who = me ? me.name : 'Host', now = Date.now(); const s = sock.data;
    if (s.lr && now - s.lr < 600) return; s.lr = now;
    io.to(room.code).emit('react', { name: who, e: d.e });
  });
  on('challenge', (d, cb) => {
    if (!room || !me || room.poll || !['lobby', 'board', 'final'].includes(room.phase)) return cb({ ok: false, error: 'Not possible right now' });
    if (room.phase !== 'lobby' && !room.main) return cb({ ok: false, error: 'Not possible right now' });
    const count = [5, 10, 15].includes(d.count) ? d.count : 5;
    const cats = new Set(QS.map(q => q.cat)); const cat = cats.has(d.cat) ? d.cat : 'Mixed';
    let to = null; if (d.to) { to = room.players.get(key(d.to)); if (!to || to.key === me.key || !to.connected) return cb({ ok: false, error: 'Player unavailable' }); }
    const err = startPoll(room, me, cat, count, to); cb({ ok: !err, error: err });
  });
  on('vote', d => {
    if (!room || !me || !room.poll || room.poll.id !== d.id || !room.poll.voters.includes(me.key)) return;
    room.poll.votes[me.key] = !!d.accept; resolvePoll(room, room.poll, false);
  });

  // ---- host ----
  on('settings', (d, cb) => {
    if (!isHost() || !['lobby', 'final'].includes(room.phase)) return cb({ ok: false });
    const s = room.settings;
    if (Array.isArray(d.cats)) s.cats = d.cats.slice(0, 10).map(String);
    if (['any', 'easy', 'medium', 'hard'].includes(d.diff)) s.diff = d.diff;
    if (d.count) s.count = Math.max(3, Math.min(50, d.count | 0));
    if (d.time) s.time = Math.max(5, Math.min(60, d.time | 0));
    if (['classic', 'quick', 'elimination', 'team'].includes(d.mode)) s.mode = d.mode;
    broadcast(room); cb({ ok: true });
  });
  on('start', (d, cb) => {
    if (!isHost() || room.phase !== 'lobby') return cb({ ok: false });
    if (room.players.size < 1) return cb({ ok: false, error: 'Need at least one player' });
    if (room.settings.mode === 'team' && room.players.size < 2) return cb({ ok: false, error: 'Team mode needs 2+ players' });
    const err = startMain(room); cb({ ok: !err, error: err });
  });
  on('pause', () => {
    if (!isHost()) return; const r = room;
    if (!r.paused && r.timer && ['question', 'reveal', 'board', 'cdone'].includes(r.phase)) { r.left = Math.max(0, r.timer.endsAt - Date.now()); r.pfn = r.timer.fn; r.pausedAt = Date.now(); clearTimer(r); r.paused = true; }
    else if (r.paused) { r.paused = false; if (r.phase === 'question' && r.cur) r.cur.startedAt += Date.now() - r.pausedAt; schedule(r, r.left, r.pfn); }
    broadcast(r);
  });
  on('skip', () => {
    if (!isHost() || !room.run) return; const r = room;
    if (r.paused) { r.paused = false; }
    if (r.phase === 'question') {
      for (const [k, a] of r.cur.answers) { r.run.scores[k] = a.prevScore; r.run.streaks[k] = a.prevStreak; }
      clearTimer(r); r.cur.answers.clear(); io.to(r.code).emit('toast', 'Question skipped'); nextQuestion(r);
    } else if (r.timer) { const fn = r.timer.fn; clearTimer(r); fn(); }
    else if (r.pfn) { const fn = r.pfn; r.pfn = null; fn(); }
  });
  on('kick', d => {
    if (!isHost()) return; const p = room.players.get(key(d.name || '')); if (!p) return;
    room.players.delete(p.key); if (room.run?.participants) room.run.participants.delete(p.key);
    if (p.sid) { io.to(p.sid).emit('kicked'); io.sockets.sockets.get(p.sid)?.leave(room.code); }
    broadcast(room); earlyEnd(room);
  });
  on('again', (d, cb) => {
    if (!isHost() || !['final', 'lobby'].includes(room.phase)) return cb({ ok: false });
    clearTimer(room); room.main = null; room.run = null; room.cur = null; room.phase = 'lobby'; room.paused = false;
    for (const p of room.players.values()) { p.eliminated = false; p.team = null; }
    if (d.start) {
      const err = room.settings.mode === 'team' && room.players.size < 2 ? 'Team mode needs 2+ players' : startMain(room);
      if (err) { broadcast(room); return cb({ ok: false, error: err }); }
    } else broadcast(room);
    cb({ ok: true });
  });
  on('closeRoom', () => { if (!isHost()) return; clearTimer(room); io.to(room.code).emit('closed'); rooms.delete(room.code); room = null; });
  on('leave', () => { if (room && me) { me.connected = false; broadcast(room); room.players.delete(me.key); broadcast(room); room = null; } });

  sock.on('disconnect', () => {
    if (!room) return;
    if (me && room.players.get(me.key)?.sid === sock.id) { me.connected = false; broadcast(room); earlyEnd(room); }
    else if (room.hostSid === sock.id) { /* host may rejoin with token */ }
  });
});

setInterval(() => { const now = Date.now(); for (const [c, r] of rooms) if (now - r.last > 6 * 3600e3) { clearTimer(r); rooms.delete(c); } }, 600e3);
server.listen(PORT, '0.0.0.0', () => console.log('Maswali Arena on :' + PORT + ' (admin password ' + (process.env.ADMIN_PASSWORD ? 'set' : 'is "admin" - set ADMIN_PASSWORD') + ')'));
