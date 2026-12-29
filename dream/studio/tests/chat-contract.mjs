import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleChat } from '../dream-chat-worker.mjs';
import { createChatModel } from '../chat-model.js';

const dream = 'https://dream.example';
const tea = 'https://tea.hundredschools.org';
const key = 'fixture-member-code';
const hall = {id: 'hall', title: 'Hall', scope: 'public', phase: 'open'};
const patio = {id: 'patio', title: 'Patio', scope: 'public', phase: 'open'};
const invited = {id: 'night-school', title: 'Night School', scope: 'restricted', phase: 'grace'};
const future = {id: 'tomorrow', title: 'Tomorrow', scope: 'members', phase: 'upcoming'};

function setup() {
  const calls = [];
  const log = new Map();
  const nonces = new Map();
  const options = {invitation: true, closedHall: false, loseNextReceipt: false, delayRead: null};
  async function upstream(url, init) {
    const target = new URL(url);
    assert.equal(target.origin, tea);
    assert.equal(init.redirect, 'manual');
    assert.equal(init.headers.get('Cookie'), null);
    const auth = init.headers.get('Authorization');
    assert.ok(auth === null || auth === 'Bearer ' + key);
    const path = target.pathname.replace(/^\/api\/v1\//, '');
    calls.push({path, method: init.method, auth, nonce: init.headers.get('Idempotency-Key')});
    if (path === 'me') return Response.json({id: 'test-id', name: 'Test member', role: 'member'});
    if (path === 'meetings') {
      const meetings = [hall, patio];
      if (auth) meetings.push(future);
      if (auth && options.invitation) meetings.push({...invited, invites: ['other-member']});
      return Response.json({meetings, closedHall: options.closedHall});
    }
    const [,room,action] = path.split('/');
    if (room === invited.id && (!auth || !options.invitation)) return Response.json({error: 'unavailable'}, {status: 404});
    if (action === 'attendance' && auth) {
      assert.ok(['present','observing','left'].includes(init.body.get('state')));
      return Response.json({ok: true});
    }
    if (action !== 'messages') return Response.json({error: 'unavailable'}, {status: 404});
    const entries = log.get(room) || [];
    if (init.method === 'GET') {
      assert.equal(target.searchParams.get('limit'), '12');
      if (options.delayRead) await options.delayRead;
      return Response.json({meeting: room, next: entries.length, latest: entries.length, messages: entries.slice(-12)});
    }
    assert.ok(auth);
    const token = init.headers.get('Idempotency-Key');
    const dedupe = room + ':' + token;
    if (nonces.has(dedupe)) return Response.json({ok: true, duplicate: true, id: nonces.get(dedupe)});
    const id = entries.length + 1;
    entries.push({id, name: 'Test member', text: init.body.get('text'), at: 1, files: []});
    log.set(room, entries);
    nonces.set(dedupe, id);
    if (options.loseNextReceipt) {
      options.loseNextReceipt = false;
      return Response.json({error: 'upstream receipt unavailable'}, {status: 503});
    }
    return Response.json({ok: true, id});
  }
  const fetcher = (path, init) => {
    const headers = new Headers(init.headers);
    headers.set('Origin', dream);
    // Simulate an unrelated browser cookie. Only the supplied bearer is forwarded.
    headers.set('Cookie', 'unrelated=dream');
    return handleChat(new Request(dream + path, {...init, headers}), upstream);
  };
  const model = createChatModel({fetcher, online: true, schedule: () => 1, unschedule: () => {}});
  return {model, calls, log, options, fetcher};
}

test('a guest reads public chat, with no attendance or posting', async () => {
  const {model, calls} = setup();
  await model.refresh();
  assert.deepEqual(model.state.rooms.map(r => r.id), ['hall', 'patio']);
  await model.selectRoom('patio');
  assert.equal(model.state.stage, 'chat');
  model.setDraft('Tea for two');
  await model.send();
  assert.ok(calls.every(c => c.method === 'GET' && c.auth === null));
});

test('sign-in, joining, and refresh keep Wui’s nonclosed tables and hide a reserved hall', async () => {
  const {model, calls, options} = setup();
  await model.connect(key);
  assert.deepEqual(model.state.member, {id: 'test-id', name: 'Test member'});
  assert.deepEqual(model.state.rooms.map(r => r.id), ['hall', 'patio', 'tomorrow', 'night-school']);
  assert.equal(Object.hasOwn(model.state.rooms.at(-1), 'invites'), false);
  options.closedHall = true;
  await model.refresh();
  assert.deepEqual(model.state.rooms.map(r => r.id), ['patio', 'tomorrow', 'night-school']);
  await model.selectRoom(invited.id);
  assert.deepEqual(calls.slice(-2).map(c => [c.path, c.method]), [
    ['meetings/night-school/attendance', 'POST'], ['meetings/night-school/messages', 'GET'],
  ]);
});

test('an ambiguous send can be retried once after posting to another room', async () => {
  const {model, calls, options, log} = setup();
  await model.connect(key);
  await model.selectRoom(hall.id);
  model.setDraft('Steeping');
  options.loseNextReceipt = true;
  await model.send();
  assert.equal(model.state.draft, 'Steeping');
  await model.back();
  await model.selectRoom(patio.id);
  model.setDraft('Ready');
  await model.send();
  await model.back();
  await model.selectRoom(hall.id);
  assert.equal(model.state.draft, 'Steeping');
  await model.send();
  const hallSends = calls.filter(c => c.path === 'meetings/hall/messages' && c.method === 'POST');
  assert.equal(hallSends.length, 2);
  assert.equal(hallSends[0].nonce, hallSends[1].nonce);
  assert.equal(log.get('hall').length, 1);
  assert.equal(model.state.draft, '');
  assert.equal(model.state.entries[0].text, 'Steeping');
});

test('revoking an invitation clears private entries on the next read', async () => {
  const {model, options, log} = setup();
  log.set(invited.id, [{id: 1, name: 'An invitee', text: 'Private fixture', at: 1, files: []}]);
  await model.connect(key);
  await model.selectRoom(invited.id);
  assert.equal(model.state.entries[0].text, 'Private fixture');
  options.invitation = false;
  await model.refresh();
  assert.deepEqual(model.state.entries, []);
  assert.equal(model.state.room, null);
  assert.equal(model.state.stage, 'rooms');
  assert.equal(model.state.rooms.some(r => r.id === invited.id), false);
});

test('a late private response after disconnect cannot restore member state', async () => {
  const {model, options, log} = setup();
  log.set(invited.id, [{id: 1, name: 'An invitee', text: 'Private fixture', at: 1, files: []}]);
  await model.connect(key);
  await model.selectRoom(invited.id);
  let resume;
  options.delayRead = new Promise(resolve => {resume = resolve;});
  const inFlight = model.refresh();
  await model.disconnect();
  resume();
  await inFlight;
  assert.equal(model.state.member, null);
  assert.deepEqual(model.state.entries, []);
  assert.deepEqual(model.state.rooms, []);
});
