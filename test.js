// Simulated game: node test.js  (server must be running on :8080)
const { io } = require('socket.io-client');
const url = 'http://localhost:8080', N = 10;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mk = () => io(url, { transports: ['websocket'] });
const call = (s, e, d) => new Promise(r => s.emit(e, d, r));
(async () => {
  const fail = m => { console.log('FAIL', m); process.exit(1); };
  const host = mk(); let hv; host.on('view', v => hv = v);
  const { code } = await call(host, 'create', {});
  const ps = [];
  for (let i = 0; i < N; i++) { const s = mk(); s.v = null; s.on('view', v => s.v = v); s.name = 'P' + i; const r = await call(s, 'join', { code, name: s.name, deviceId: 'd' + i }); if (!r.ok) fail('join'); ps.push(s); }
  if ((await call(mk(), 'join', { code, name: 'p0', deviceId: 'x' })).ok) fail('dup name allowed');
  await sleep(200); console.log('lobby players', hv.players.length);
  await call(host, 'settings', { mode: 'elimination', count: 6, time: 10, cats: ['Mixed'] });
  console.log('start', await call(host, 'start', {}));
  const seen = new Set(); let boards = 0, elim = [];
  for (let q = 0; q < 6; q++) {
    await sleep(300);
    if (ps[0].v.phase !== 'question') fail('phase ' + ps[0].v.phase);
    const text = ps[0].v.q.text; if (seen.has(text)) fail('repeat'); seen.add(text);
    if (JSON.stringify(ps[0].v).includes('"correct"')) fail('correct leaked');
    ps.forEach((s, i) => { if (s.v.me.plays) setTimeout(() => s.emit('answer', { i: (i + q) % 4 }), 100 + i * 50); });
    while (!['reveal'].includes(ps[0].v.phase)) await sleep(100);
    console.log('Q' + (q + 1), 'answered', ps[0].v.answered + '/' + ps[0].v.expect, 'correct', ps[0].v.reveal.correct);
    while (ps[0].v.phase !== 'board') await sleep(100);
    if (ps[0].v.elim) elim.push(ps[0].v.elim);
    boards++;
    if (q === 0) { // reconnect test
      const old = ps[3]; old.disconnect(); await sleep(200);
      const n = mk(); n.on('view', v => n.v = v); n.name = old.name; ps[3] = n;
      const r = await call(n, 'join', { code, name: 'P3', deviceId: 'd3' }); if (!r.ok) fail('rejoin');
    }
    while (!['question', 'final'].includes(ps[0].v.phase)) await sleep(100);
  }
  await sleep(300); const b = ps[1].v.board;
  console.log('final phase', ps[1].v.phase, 'top', b.slice(0, 3).map(r => r.name + ':' + r.score), 'eliminated', elim);
  // challenge flow
  host.emit('again'); await sleep(200);
  console.log('challenge', await call(ps[0], 'challenge', { cat: 'Kenyan', count: 5 }));
  await sleep(200);
  ps.slice(1, 7).forEach(s => s.emit('vote', { id: s.v.poll.id, accept: true }));
  await sleep(500); console.log('after votes phase', ps[0].v.phase, ps[0].v.run && ps[0].v.run.kind, ps[0].v.run && ps[0].v.run.names.length);
  console.log('ALL OK'); process.exit(0);
})();
