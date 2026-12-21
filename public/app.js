const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = {
  get(k) { try { return JSON.parse(localStorage.getItem('ma_' + k)); } catch { return null; } },
  set(k, v) { v == null ? localStorage.removeItem('ma_' + k) : localStorage.setItem('ma_' + k, JSON.stringify(v)); }
};
const deviceId = L.get('dev') || (() => { const d = Math.random().toString(36).slice(2) + Date.now().toString(36); L.set('dev', d); return d; })();
let V = null, META = {}, endsAt = 0, M = null, muted = !!L.get('mute'), lastKey = '', sess = L.get('sess'), cdlg = { type: 'group', cat: 'Mixed', count: 5, to: '' };
const MODES = { classic: ['Classic', 'Everyone answers at once'], quick: ['Quick Fire', '5-second questions'], elimination: ['Elimination', 'Lowest scorer out every 3 questions'], team: ['Teams', 'Simba vs Chui, scores combined'] };
const CI = { 'Kenyan': ['🇰🇪', '#bb0a1e'], 'African': ['🌍', '#e07b00'], 'Worldwide': ['🌐', '#1e88e5'], 'Movies & TV': ['🎬', '#8e24aa'], 'Music': ['🎵', '#d81b60'], 'Comedy': ['😂', '#f9a825'], 'Pop Culture': ['🔥', '#ff5722'], 'Sports': ['⚽', '#2e9e4f'], 'General Knowledge': ['🧠', '#00acc1'], 'Science & Nature': ['🔬', '#43a047'], 'Animals': ['🦒', '#a1887f'], 'Technology': ['💻', '#5c6bc0'], 'History': ['🏛️', '#8d6e63'], 'Geography': ['🗺️', '#00897b'], 'Food & Drink': ['🍲', '#e64a19'], 'Books & Art': ['🎨', '#7e57c2'], 'Mixed': ['🎲', '#f2c200'] };
const ci = c => CI[c] || ['❓', '#888'];
function confetti() { const cols = ['#d7261e', '#0a8a3a', '#f2c200', '#fff', '#1e88e5']; for (let i = 0; i < 70; i++) { const d = document.createElement('i'); d.className = 'cf'; d.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2.4 + Math.random() * 2}s;transform:rotate(${Math.random() * 360}deg)`; $('#react').appendChild(d); setTimeout(() => d.remove(), 5500); } }
const SHAPES = ['▲', '◆', '●', '■'], EMOJI = ['😂', '🔥', '👏', '😮', '😭', '💯', '🇰🇪', '🎉'];
document.documentElement.dataset.theme = L.get('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

// ---------- sound ----------
let AC; function tone(f, d = .12, type = 'sine', v = .15, when = 0) {
  if (muted) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(AC.destination); const t = AC.currentTime + when; g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .02); } catch {}
}
const sfx = { start: () => [523, 659, 784].forEach((f, i) => tone(f, .12, 'triangle', .15, i * .09)), tick: () => tone(880, .05, 'square', .06), good: () => [660, 880, 1100].forEach((f, i) => tone(f, .14, 'triangle', .18, i * .08)), bad: () => { tone(200, .25, 'sawtooth', .12); tone(150, .3, 'sawtooth', .12, .15); }, win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .2, i * .12)), pop: () => tone(740, .06, 'sine', .1), ping: () => { tone(988, .1, 'sine', .2); tone(1319, .2, 'sine', .2, .1); } };
$('#mute').textContent = muted ? '🔇' : '🔊';
$('#mute').onclick = () => { muted = !muted; L.set('mute', muted); $('#mute').textContent = muted ? '🔇' : '🔊'; };
$('#theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; L.set('theme', t); };
$('#logo').onclick = () => { if (!V) location.href = '/'; };

// ---------- socket ----------
const sock = io({ transports: ['websocket', 'polling'] });
sock.on('connect', () => {
  if (!sess) return;
  const done = r => { if (!r.ok) { sess = null; L.set('sess', null); V = null; render(); if (r.error) toast(r.error); } };
  if (sess.host) sock.emit('hostRejoin', { code: sess.code, token: sess.token }, done);
  else sock.emit('join', { code: sess.code, name: sess.name, deviceId }, done);
});
sock.on('view', v => { V = v; endsAt = Date.now() + v.left; onView(); render(); });
sock.on('toast', toast);
sock.on('closed', () => { sess = null; L.set('sess', null); V = null; toast('The host closed the room'); render(); });
sock.on('kicked', () => { sess = null; L.set('sess', null); V = null; toast('You were removed by the host'); render(); });
sock.on('react', ({ name, e }) => {
  const d = document.createElement('div'); d.className = 'fl'; d.style.left = (8 + Math.random() * 80) + '%'; d.innerHTML = e + '<small>' + esc(name) + '</small>'; $('#react').appendChild(d); setTimeout(() => d.remove(), 2700); sfx.pop();
});
function toast(t) { const d = document.createElement('div'); d.className = 'tst'; d.textContent = t; $('#toast').appendChild(d); setTimeout(() => d.remove(), 2600); }
fetch('/api/meta').then(r => r.json()).then(m => { META = m.cats; if (!V) render(); });

function onView() {
  const k = V.phase + ':' + (V.run ? V.run.kind + V.run.n : '');
  if (k === lastKey) return; lastKey = k;
  if (V.phase === 'question') sfx.start();
  else if (V.phase === 'reveal' && V.me?.plays) (V.reveal.pts > 0 ? sfx.good : sfx.bad)();
  else if (V.phase === 'final') { sfx.win(); confetti(); }
}
setInterval(() => {
  if (!V || V.phase !== 'question') return;
  const left = Math.max(0, (V.paused ? V.left : endsAt - Date.now()) - 400), tot = V.q.ms, b = $('#tbar'), n = $('#tnum');
  if (!b) return; const f = Math.min(1, left / tot); b.style.width = (f * 100) + '%'; b.style.background = f < .25 ? 'var(--red)' : f < .5 ? 'var(--ac)' : 'var(--grn)';
  const s = Math.ceil(left / 1000); if (n.textContent != s) { n.textContent = s; if (s > 0 && s <= 3 && !V.paused) sfx.tick(); }
}, 100);

// ---------- views ----------
const isHost = () => V && V.role === 'host';
const reactBar = () => `<div class="rbar">${EMOJI.map(e => `<button data-act="react" data-e="${e}">${e}</button>`).join('')}</div>`;
const tagTeam = t => t ? `<span class="tag ${t.toLowerCase()}">${t}</span>` : '';

function home() {
  const j = new URLSearchParams(location.search).get('join') || '';
  return `<div class="hero"><span class="lion">🦁</span><h1>Maswali Arena</h1><p>Live trivia with your friends. No signup, just play.</p></div>
  <div class="card"><h3>Join a game</h3><input class="code" id="jc" maxlength="5" placeholder="CODE" value="${esc(j)}" autocapitalize="characters" autocomplete="off">
  <input id="jn" maxlength="16" placeholder="Your nickname" value="${esc(L.get('name') || '')}"><button class="btn" data-act="join">Join</button></div>
  <div class="card"><h3>Host a game</h3><p class="mut">Get a room code and share the link. Players join from any phone, tablet or laptop.</p><button class="btn red" data-act="create">Create room</button></div>
  <p class="c mut"><a href="/admin.html" style="color:var(--mut)">Admin</a></p>`;
}
function playersBox() {
  return `<div class="players">${V.players.map(p => `<span class="pl ${p.connected ? '' : 'off'}">${esc(p.name)} ${tagTeam(p.team)}${isHost() ? `<button data-act="kick" data-n="${esc(p.name)}" title="Kick">✕</button>` : ''}</span>`).join('') || '<span class="mut">Waiting for players…</span>'}</div>`;
}
function settingsPanel(s) {
  const cats = Object.keys(META), sel = s.cats;
  return `<div class="card"><label>Categories</label><div class="chips"></div><div class="cgrid">${['Mixed', ...cats].map(c => `<button class="cc ${sel.includes(c) ? 'on' : ''}" style="--cc:${ci(c)[1]}" data-act="cat" data-c="${esc(c)}"><span class="ico">${ci(c)[0]}</span><b>${c === 'Mixed' ? 'Mixed (all)' : esc(c)}</b><small>${c === 'Mixed' ? cats.reduce((a, k) => a + META[k].total, 0) : META[c].total} Qs</small></button>`).join('')}</div>
    <label>Mode</label><div class="chips">${Object.entries(MODES).map(([k, [n]]) => `<button class="chip ${s.mode === k ? 'on' : ''}" data-act="mode" data-m="${k}">${n}</button>`).join('')}</div><p class="mut" style="margin:0">${MODES[s.mode][1]}</p>
    <div class="row"><div><label>Difficulty</label><select data-set="diff">${['any', 'easy', 'medium', 'hard'].map(d => `<option value="${d}" ${s.diff === d ? 'selected' : ''}>${d[0].toUpperCase() + d.slice(1)}${d === 'any' ? ' (mixed)' : ''}</option>`).join('')}</select></div>
    <div><label>Questions</label><select data-set="count">${[5, 10, 15, 20, 30].map(n => `<option ${s.count === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div><label>Seconds</label><select data-set="time" ${s.mode === 'quick' ? 'disabled' : ''}>${[10, 15, 20, 30, 45].map(n => `<option ${s.time === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div></div>`;
}
function lobby() {
  const link = location.origin + '/?join=' + V.code, s = V.settings;
  let h = `<div class="card c"><label>Room code</label><div class="big">${[...V.code].map(c => `<b>${c}</b>`).join('')}</div><p class="mut" style="word-break:break-all">${esc(link)}</p>`;
  if (isHost()) h += `<div class="row"><button class="btn dark sm" data-act="copy">📋 Copy link</button><button class="btn dark sm" data-act="shareLink">📤 Share</button></div>`;
  h += `</div><div class="card"><h3>Players (${V.players.length})</h3>${playersBox()}</div>`;
  if (isHost()) {
    h += settingsPanel(s) + `
    <button class="btn red" data-act="start">▶ Start game</button><p class="c"><button class="btn dark sm" data-act="closeRoom">🏠 Close room</button></p>`;
  } else {
    h += `<div class="banner">Waiting for the host to start…<br><small class="mut">${s.cats.join(', ')} · ${MODES[s.mode][0]} · ${s.count} questions</small></div><button class="btn dark" data-act="challengeOpen">⚔️ Challenge the group</button><p class="c"><button class="btn dark sm" data-act="leave">Leave room</button></p>`;
  }
  return h;
}
function hostBar() {
  if (!isHost()) return '';
  return `<div class="ctl"><button class="btn dark sm" data-act="pause">${V.paused ? '▶ Resume' : '⏸ Pause'}</button><button class="btn dark sm" data-act="skip">⏭ Skip</button></div>`;
}
function head() {
  const r = V.run, q = V.q;
  let sub = r.kind === 'main' ? MODES[V.settings.mode][0] : r.kind === 'h2h' ? '⚔️ Head-to-head' : '⚔️ Challenge';
  return `<div class="qhead"><span>${r.kind !== 'main' ? esc(r.title) + ' · ' : ''}Q ${r.n}/${r.total}</span><span class="cb" style="--cc:${ci(q.cat)[1]}">${ci(q.cat)[0]} ${esc(q.cat)} · ${q.diff}</span><span>${sub}</span></div>`;
}
function status() {
  if (isHost()) return `<p class="c mut">${V.phase === 'question' ? V.answered + ' / ' + V.expect + ' answered' : ''}</p>`;
  const m = V.me; if (!m) return '';
  if (!m.plays) return `<div class="banner">${m.out ? '☠️ You are out — spectating' : '👀 Watching' + (V.run.names ? ': ' + V.run.names.map(esc).join(' vs ') : '')}</div>`;
  return `<p class="c mut">${m.streak >= 2 ? '🔥 Streak ' + m.streak + ' · ' : ''}${V.answered} / ${V.expect} answered</p>`;
}
function question() {
  const q = V.q, can = V.me?.plays && V.choice == null && !V.paused, rev = V.phase === 'reveal', R = V.reveal;
  let h = (V.paused ? '<div class="banner">⏸ Game paused by host</div>' : '') + head();
  h += rev ? '' : `<div class="timer"><i id="tbar"></i></div><div class="tnum" id="tnum">${Math.ceil(Math.max(0, V.left - 400) / 1000)}</div>`;
  h += `<div class="q" style="--cc:${ci(q.cat)[1]}"><span>${esc(q.text)}</span></div><div class="ans">${q.opts.map((o, i) => {
    let c = 'a a' + i;
    if (rev) c += i === R.correct ? ' right' : i === V.choice ? ' wrong mine' : ' dim'; else if (V.choice === i) c += ' mine'; else if (V.choice != null) c += ' dim';
    return `<button class="${c}" ${can ? `data-act="answer" data-i="${i}"` : 'disabled'}><b>${SHAPES[i]}</b><span>${esc(o)}</span>${rev ? `<span class="cnt">${R.counts[i]}</span>` : ''}</button>`;
  }).join('')}</div>`;
  if (rev) {
    if (V.me?.plays) h += V.choice == null ? `<div class="pts bad">⏱ Too slow · +0</div>` : R.pts > 0 ? `<div class="pts good">+${R.pts}${R.streak >= 3 ? ` 🔥 ${R.streak} streak` : ''}</div>` : `<div class="pts bad">Wrong · +0</div>`;
    h += `<div class="fact">💡 ${esc(R.fact || 'Nice one!')}</div>`;
    if (R.picks) h += R.picks.map(p => `<p class="c">${esc(p.name)} chose ${SHAPES[p.i]} · +${p.pts}</p>`).join('');
  } else h += V.choice != null ? '<p class="c mut">Locked in! Waiting for others…</p>' + status() : status();
  return h + hostBar();
}
function rows(rowsArr, showMove) {
  const me = V.me?.name;
  return `<div class="lb">${rowsArr.map(r => {
    const d = r.prev ? r.prev - r.rank : 0, off = showMove && d ? `style="transform:translateY(${d * 62}px)" data-flip` : '';
    return `<div class="lr ${r.name === me ? 'me' : ''} ${r.out ? 'out' : ''}" ${off}><span class="rk">${['🥇', '🥈', '🥉'][r.rank - 1] || r.rank}</span><span class="nm">${esc(r.name)} ${tagTeam(r.team)}</span><span class="mv ${d > 0 ? 'up' : 'dn'}">${showMove && d ? (d > 0 ? '▲' : '▼') + Math.abs(d) : ''}</span><span class="sc">${r.score}</span></div>`;
  }).join('')}</div>`;
}
function teamsBox() { return V.teams ? `<div class="teams">${V.teams.map(t => `<div class="team ${t.team.toLowerCase()}">${t.team}<b>${t.score}</b><small>${t.members} players</small></div>`).join('')}</div>` : ''; }
function board() {
  const r = V.run; let h = `<h2 class="c">${r.kind === 'main' ? '🏆 Leaderboard' : '⚔️ ' + esc(r.title)}</h2><p class="c mut">After question ${r.n} of ${r.total}</p>${teamsBox()}`;
  if (V.elim) h += `<div class="banner">☠️ ${esc(V.elim)} was eliminated!</div>`;
  if (V.me?.out) h += `<div class="banner">You're out — keep watching and cheering</div>`;
  return h + rows(V.board, true) + hostBar();
}
function final(ch) {
  const b = V.board, top = [b[1], b[0], b[2]].filter(Boolean), cls = { 0: 'p2', 1: 'p1', 2: 'p3' };
  const idx = b.length >= 3 ? [1, 0, 2] : b.length === 2 ? [1, 0] : [0];
  let h = `<h2 class="c">${ch ? '⚔️ ' + esc(V.run.title) + ' — result' : '🎉 Final results'}</h2>${ch ? '' : teamsBox()}<div class="podium">${idx.map(i => { const p = b[i]; return `<div class="pd p${p.rank}">${p.rank === 1 ? '<div class="crown">👑</div>' : ''}<div class="n">${esc(p.name)}</div><div class="bar">${p.rank}</div><div class="sc">${p.score}</div></div>`; }).join('')}</div>`;
  h += rows(b, false);
  if (!ch) {
    if (isHost()) h += `<div class="card"><h3>🎮 Next game</h3><p class="mut" style="margin:0 0 10px">Same players, fresh questions, scores reset. Change settings below or start right away.</p><button class="btn red" data-act="again" data-start="1">▶ Start next game now</button>${settingsPanel(V.settings).replace('<div class="card">', '<div>')}</div>
      <div class="ctl"><button class="btn dark" data-act="again">⚙️ Back to lobby</button><button class="btn dark" data-act="share">📤 Share results</button></div>`;
    else h += `<div class="banner">⏳ Host is setting up the next game…<br><small class="mut">${V.settings.cats.join(', ')} · ${MODES[V.settings.mode][0]} · ${V.settings.count} questions</small></div><div class="ctl"><button class="btn dark" data-act="share">📤 Share results</button></div>`;
    if (!isHost()) h += `<button class="btn dark" data-act="challengeOpen">⚔️ Challenge the group</button>`;
    h += `<button class="btn dark" data-act="${isHost() ? 'closeRoom' : 'leave'}">🏠 Back to home</button>`;
  }
  return h;
}
function render() {
  if (!V) { app.innerHTML = home(); renderModal(); return; }
  let h = '';
  if (V.phase === 'lobby') h = lobby();
  else if (V.phase === 'question' || V.phase === 'reveal') h = question();
  else if (V.phase === 'board') h = board();
  else if (V.phase === 'cdone') h = final(true);
  else if (V.phase === 'final') h = final(false);
  if (V.poll && V.phase !== 'question') { const p = V.poll; h = `<div class="banner">⚔️ ${esc(p.from)} challenged ${p.to ? esc(p.to) : 'the group'} · ${p.cat} · ${p.count} Qs${p.to ? '' : ` · ${p.yes}/${p.voters + 1} accepted`}</div>` + h; }
  const keepY = scrollY; app.innerHTML = h + reactBar(); scrollTo(0, keepY);
  if (['board', 'final', 'cdone'].includes(V.phase)) requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('[data-flip]').forEach(e => e.style.transform = 'none')));
  renderModal();
}
function renderModal() {
  const m = $('#modal'), p = V?.poll;
  const forMe = p && V.me && p.mine === undefined && p.from !== V.me.name && (!p.to || p.to === V.me.name);
  if (forMe) {
    if (m.dataset.k !== 'poll' + p.id) { sfx.ping(); }
    m.dataset.k = 'poll' + p.id; m.innerHTML = `<div class="dlg c"><h2>⚔️ Challenge!</h2><p><b>${esc(p.from)}</b> challenges ${p.to ? 'you' : 'the group'} to <b>${p.count}</b> questions in <b>${esc(p.cat)}</b>.</p><div class="ctl"><button class="btn" data-act="vote" data-a="1" data-id="${p.id}">Accept</button><button class="btn red" data-act="vote" data-a="0" data-id="${p.id}">Decline</button></div></div>`; return;
  }
  if (M === 'challenge' && V) {
    if (m.dataset.k === 'challenge') return; m.dataset.k = 'challenge';
    const others = V.players.filter(x => x.name !== V.me.name && x.connected);
    m.innerHTML = `<div class="dlg"><h2>⚔️ Challenge</h2><div class="chips"><button class="chip on" data-act="ctype" data-t="group">The whole group</button><button class="chip" data-act="ctype" data-t="h2h">Head-to-head</button></div>
    <div id="h2hSel" hidden><label>Opponent</label><select id="cto">${others.map(o => `<option>${esc(o.name)}</option>`).join('')}</select></div>
    <label>Category</label><select id="ccat"><option>Mixed</option>${Object.keys(META).map(c => `<option value="${esc(c)}">${ci(c)[0]} ${esc(c)}</option>`).join('')}</select>
    <label>Questions</label><div class="chips" id="ccount">${[5, 10, 15].map(n => `<button class="chip ${n === 5 ? 'on' : ''}" data-act="ccount" data-n="${n}">${n}</button>`).join('')}</div>
    <div class="ctl"><button class="btn" data-act="csend">Send</button><button class="btn dark" data-act="cclose">Cancel</button></div></div>`; return;
  }
  m.dataset.k = ''; m.innerHTML = '';
}

// ---------- actions ----------
const emit = (ev, d, cb) => sock.emit(ev, d, cb);
function shareText() {
  const me = V.board?.find(r => r.name === V.me?.name);
  return me ? `I finished #${me.rank} with ${me.score} points on Maswali Arena! 🦁🇰🇪 Can you beat me?` : 'Come play Maswali Arena!';
}
const acts = {
  create() { emit('create', {}, r => { sess = { host: true, code: r.code, token: r.token }; L.set('sess', sess); }); },
  join() {
    const code = $('#jc').value.trim().toUpperCase(), name = $('#jn').value.trim();
    if (code.length !== 5 || !name) return toast('Enter the 5-letter code and a nickname');
    emit('join', { code, name, deviceId }, r => { if (!r.ok) return toast(r.error); L.set('name', r.name); sess = { code: r.code, name: r.name }; L.set('sess', sess); });
  },
  closeRoom() { if (!confirm('Close this room and go home?')) return; emit('closeRoom'); sess = null; L.set('sess', null); V = null; render(); },
  leave() { emit('leave'); sess = null; L.set('sess', null); V = null; render(); },
  start() { emit('start', {}, r => !r.ok && toast(r.error || 'Cannot start')); },
  answer(e) { const i = +e.dataset.i; V.choice = i; render(); emit('answer', { i }); },
  pause() { emit('pause'); }, skip() { emit('skip'); }, again(e) { emit('again', { start: !!e.dataset.start }, r => r && r.error && toast(r.error)); },
  againWait() { toast('Waiting for the host to start another game'); },
  kick(e) { if (confirm('Remove ' + e.dataset.n + '?')) emit('kick', { name: e.dataset.n }); },
  react(e) { emit('react', { e: e.dataset.e }); },
  copy() { navigator.clipboard?.writeText(location.origin + '/?join=' + V.code); toast('Link copied'); },
  shareLink() { const u = location.origin + '/?join=' + V.code, t = 'Join my Maswali Arena trivia game! Code ' + V.code; navigator.share ? navigator.share({ title: 'Maswali Arena', text: t, url: u }).catch(() => {}) : (navigator.clipboard?.writeText(t + ' ' + u), toast('Link copied')); },
  share() { const t = shareText(); navigator.share ? navigator.share({ title: 'Maswali Arena', text: t, url: location.origin }).catch(() => {}) : (navigator.clipboard?.writeText(t + ' ' + location.origin), toast('Results copied')); },
  cat(e) {
    let s = [...V.settings.cats]; const c = e.dataset.c;
    if (c === 'Mixed') s = ['Mixed']; else { s = s.filter(x => x !== 'Mixed'); s = s.includes(c) ? s.filter(x => x !== c) : [...s, c]; if (!s.length) s = ['Mixed']; }
    emit('settings', { cats: s });
  },
  mode(e) { emit('settings', { mode: e.dataset.m }); },
  challengeOpen() { M = 'challenge'; cdlg = { type: 'group', count: 5 }; render(); },
  cclose() { M = null; $('#modal').dataset.k = ''; renderModal(); },
  ctype(e) { cdlg.type = e.dataset.t; document.querySelectorAll('[data-act=ctype]').forEach(b => b.classList.toggle('on', b === e)); $('#h2hSel').hidden = cdlg.type !== 'h2h'; },
  ccount(e) { cdlg.count = +e.dataset.n; document.querySelectorAll('[data-act=ccount]').forEach(b => b.classList.toggle('on', b === e)); },
  csend() {
    const d = { cat: $('#ccat').value, count: cdlg.count }; if (cdlg.type === 'h2h') { d.to = $('#cto').value; if (!d.to) return toast('No opponent available'); }
    emit('challenge', d, r => { if (!r.ok) toast(r.error || 'Not possible right now'); else toast('Challenge sent'); });
    acts.cclose();
  },
  vote(e) { emit('vote', { id: e.dataset.id, accept: e.dataset.a === '1' }); $('#modal').dataset.k = ''; $('#modal').innerHTML = ''; }
};
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (t && acts[t.dataset.act]) { e.preventDefault(); acts[t.dataset.act](t); } });
document.addEventListener('change', e => { const t = e.target.dataset?.set; if (t) emit('settings', { [t]: t === 'diff' ? e.target.value : +e.target.value }); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !V && (e.target.id === 'jn' || e.target.id === 'jc')) acts.join(); });
render();
