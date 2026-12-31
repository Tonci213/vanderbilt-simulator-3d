// Run with node --experimental-strip-types test-multiplayer.mjs. No live traffic.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { multiplayer } from './worker/multiplayer.ts';

const sql = new DatabaseSync(':memory:');
sql.exec('PRAGMA foreign_keys=ON');
const migrations = new URL('./drizzle/', import.meta.url);
for (const name of readdirSync(migrations).filter(n => n.endsWith('.sql')).sort()) {
  sql.exec(readFileSync(new URL(name, migrations), 'utf8'));
}
assert.equal(sql.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);

// Execute the Worker SQL verbatim, including the transactional D1 batch.
const db = {
  prepare(query) {
    const statement = sql.prepare(query);
    function bind(...args) {
      return {
        bind,
        all: () => ({ results: statement.all(...args) }),
        run: () => statement.run(...args)
      };
    }
    return bind();
  },
  batch(queries) {
    sql.exec('BEGIN');
    try {
      const result = queries.map(q => q.all());
      sql.exec('COMMIT');
      return result;
    } catch (error) {
      sql.exec('ROLLBACK');
      throw error;
    }
  }
};

const pages = 'https://tonci213.github.io';
const server = 'https://campus.test';
async function request(path, body, expected = 200, {
  origin = pages, method = 'POST', extra = {}
} = {}) {
  const same = origin === server;
  const headers = new Headers({ 'Sec-Fetch-Site': same ? 'same-origin' : 'cross-site', ...extra });
  if (origin !== null) headers.set('Origin', origin);
  if (body) headers.set('Content-Type', same ? 'application/json' : 'text/plain;charset=UTF-8');
  const res = await multiplayer(new Request(server + '/api/' + path, {
    method, headers, credentials: 'omit', body: JSON.stringify(body)
  }), db);
  assert.equal(res.status, expected, method + ' /api/' + path + ' ' + (body?.op ?? '') + ' from ' + origin);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), origin === pages ? pages : null);
  assert.equal(res.headers.get('Access-Control-Allow-Credentials'), null);
  assert.match(res.headers.get('Vary'), /\borigin\b/i);
  assert.match(res.headers.get('Cache-Control'), /no-store/i);
  if (res.status === 204) return res.headers;
  return res.json();
}

let clock = 1_800_000_000_000;
const advance = (ms = 900) => { clock += ms; };
const count = table => sql.prepare('SELECT count(*) AS n FROM ' + table).get().n;
const position = (x, z = 2) => ({ space: 'campus', x, z, yaw: 0, below: false, wave: false });
const join = (nickname, x, origin = pages) =>
  request('presence', { op: 'join', ...position(x), nickname }, 200, { origin });
const move = (player, x, details = {}, status = 200) => request('presence', {
  op: 'move', ticket: player.ticket, ...position(x),
  nickname: player.roster.find(p => p.sid === player.sid).nickname, ...details
}, status);
const leave = player => request('presence', { op: 'leave', ticket: player.ticket });
const chat = (from, to, op, status = 200, text) =>
  request('whisper', { ticket: from.ticket, peer: to.sid, op, text }, status);
const near = (snapshot, player) => snapshot.peers.find(p => p.sid === player.sid);

async function run() {
  for (const path of ['presence', 'whisper']) {
    const preflight = {
      method: 'OPTIONS',
      extra: { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }
    };
    const headers = await request(path, undefined, 204, preflight);
    assert.equal(headers.get('Access-Control-Allow-Methods'), 'POST');
    assert.match(headers.get('Access-Control-Allow-Headers'), /^content-type$/i);
    await request(path, undefined, 403, { ...preflight, origin: 'https://other.test' });
    for (const origin of [null, 'null', 'https://other.test', pages + '.other.test']) {
      await request(path, { op: 'join', ...position(1) }, 403, { origin });
    }
  }
  assert.equal(count('visitors'), 0);
  const a = await join('Mira', 5);
  const b = await join('Sam', 48, server);
  assert.notEqual(a.ticket, b.ticket);
  assert.equal(b.roster.length, 2);
  assert.equal(b.peers.length, 0);
  assert.equal(b.chat, null);
  advance();
  await move(a, 15, { yaw: 1.25 });
  const approaching = await move(b, 30);
  assert.equal(near(approaching, a).x, 15);
  assert.equal(near(approaching, a).yaw, 1.25);
  await chat(a, b, 'invite', 409); // Visible but still too far apart.
  advance();
  const greeting = await move(b, 18, { wave: true, yaw: -1.5 });
  assert.equal(greeting.wave, true);
  const meeting = await move(a, 16);
  assert.equal(near(meeting, b).wave, true);
  assert.equal(near(meeting, b).x, 18);
  assert.equal(near(meeting, b).nickname, 'Sam');
  const c = await join('Jo', 17);
  assert.equal(c.peers.length, 2);

  const invitation = await chat(a, b, 'invite');
  assert.equal(invitation.chat.status, 'outgoing');
  assert.equal(invitation.chat.peer, b.sid);
  await chat(a, b, 'send', 409, 'Waiting for consent');
  await chat(a, b, 'accept', 409);
  await chat(c, a, 'accept', 409);
  advance();
  const incoming = (await move(b, 18)).chat;
  assert.equal(incoming.status, 'incoming');
  assert.equal(incoming.peer, a.sid);
  assert.deepEqual(incoming.messages, []);
  assert.equal((await chat(b, a, 'accept')).chat.status, 'active');
  const first = 'Sampai di Old Gym 👋';
  const second = 'Meet me beside the gate.';
  await chat(a, b, 'send', 200, first);
  await chat(a, b, 'send', 429, 'Too soon');
  await chat(b, a, 'send', 200, second);
  await chat(c, b, 'send', 409, 'Uninvited');
  advance();
  const fromA = await move(a, 16);
  const fromB = await move(b, 18);
  const observer = await move(c, 17);
  for (const [viewer, peer, sentFirst] of [[fromA, b, true], [fromB, a, false]]) {
    assert.equal(viewer.chat.status, 'active');
    assert.equal(viewer.chat.peer, peer.sid);
    assert.equal(viewer.chat.near, true);
    assert.deepEqual(viewer.chat.messages.map(m => [m.text, m.mine]), [[first, sentFirst], [second, !sentFirst]]);
    assert(!JSON.stringify(viewer).includes(peer.ticket));
  }
  assert.equal(observer.chat, null);
  assert.equal(observer.peers.length, 2);
  for (const secret of [a.ticket, b.ticket, first, second]) assert(!JSON.stringify(observer).includes(secret));

  advance();
  assert.equal((await move(b, 18, { below: true })).chat.near, false);
  await chat(a, b, 'send', 409, 'Different bridge levels');
  advance();
  assert.equal((await move(b, 18)).chat.near, true);
  for (const space of ['wellness', 'hank/hank-dorm']) await move(a, 0, { space }, 400);
  await leave(a);
  assert.equal(count('whispers'), 0);
  assert.equal(count('whisper_limits'), 0);
  advance();
  const left = await move(b, 18);
  assert.equal(left.chat, null);
  assert(!left.roster.some(p => p.sid === a.sid));
  await leave(b);
  await leave(c);

  // A disconnected guest is removed along with the conversation and its limits.
  const host = await join('Ira', 2);
  const guest = await join('Ari', 3);
  await chat(host, guest, 'invite');
  await chat(guest, host, 'accept');
  await chat(guest, host, 'send', 200, 'Bye');
  advance(8000);
  await move(host, 2);
  advance(6000);
  assert.equal((await move(host, 2)).chat, null);
  await leave(host);
  for (const table of ['visitors', 'whispers', 'whisper_limits']) assert.equal(count(table), 0);
  assert.deepEqual(sql.prepare('PRAGMA foreign_key_check').all(), []);
}

async function checkPrivateRecords(){
 const key=crypto.randomUUID(),other=crypto.randomUUID(),path='visitor-record';
 const profile={nickname:'Rina',major:'vu-example',appearance:{hair:3,gender:'female'},study:{role:'graduate',year:1,program:'Example program',country:'discard'}};
 await request(path,{op:'visit',key},204);
 await request(path,{op:'visit',key},204);
 await request(path,{op:'profile',key:other,version:2,profile},204,{origin:server});
 await request(path,{op:'profile',key:other,version:1,profile:{...profile,nickname:'Old'}},204);
 await request(path,{op:'profile',key:other,version:2,profile},204);
 const totals=sql.prepare('SELECT unique_browsers,saved_profiles FROM private_game_totals').get();
 assert.deepEqual({...totals},{unique_browsers:2,saved_profiles:1});
 const saved=sql.prepare('SELECT nickname,study,browser_id FROM private_game_profiles').get();
 assert.equal(saved.nickname,'Rina');assert(!('country' in JSON.parse(saved.study)));assert.notEqual(saved.browser_id,other);
 await request(path,{op:'list',key},400);await request(path,{op:'totals',key},400);
 await request(path,undefined,403,{method:'GET'});await request(path,{op:'visit',key},403,{origin:'https://other.example'});
 assert.equal(count('visitors'),0);
}
const actualNow = Date.now;
try {
  Date.now = () => clock;
  await run();
  await checkPrivateRecords();
  console.log('Passed multiplayer dispatcher, Pages CORS, movement, greeting, consent, two-way chat, third-party isolation, private spaces, leave and expiry.');
} finally {
  Date.now = actualNow;
  sql.close();
}
