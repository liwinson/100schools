import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createChatModel } from '../chat-model.js';
import { createXRChat } from '../immersive-chat.js';
import { setupXR } from '../xr.js';

function setGlobal(t, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { configurable: true, value });
  t.after(() => original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name]);
}

function panelFixture(t,tools={}) {
  const text = [], posted = [];
  setGlobal(t, 'document', { createElement: () => ({ getContext: () => ({
    measureText: str => ({ width: str.length * 11 }), fillText: str => text.push(str), drawImage(){}, fillRect() {}, strokeRect() {}
  }) }) });
  const rooms = Array.from({ length: 9 }, (_, i) => ({ id: 'table' + i, title: 'Table ' + i, phase: 'open' }));
  const messages = Array.from({ length: 28 }, (_, i) => ({ id: i, name: 'Reader', text: 'Line ' + i }));
  const model = createChatModel({ online: true, schedule: () => 1, unschedule() {},
    async fetcher(url, { headers, body }) {
      const route = url.slice('/chat-api/'.length), payload = JSON.parse(body);
      if (route === 'rooms') return Response.json({ rooms });
      if (route === 'session') {
        assert.equal(headers.Authorization, 'Bearer q');
        return Response.json({ member: { id: 'person', name: 'Guest One' } });
      }
      if (route.endsWith('/attendance')) { posted.push(payload.state); return Response.json({}); }
      assert(route.endsWith('/messages'));
      if (payload.text) posted.push(payload.text);
      return Response.json({ messages });
    }
  });
  const scene = new THREE.Scene(), panel = createXRChat(THREE, scene, model,tools);
  const eye = new THREE.Vector3(0, 1.6, 0), forward = new THREE.Vector3(0, 0, -1);
  const tap = (x, y) => panel.activate(new THREE.Vector2(x / 1024, 1 - y / 720));
  const redraw = () => panel.update(eye, forward);
  const settled = async () => { await new Promise(resolve => setImmediate(resolve)); redraw(); };
  return { scene, panel, model, eye, forward, text, posted, tap, redraw, settled };
}

test('guest and member controls, masked passcode, stationary panel and revision-based uploads', async t => {
  const { panel, model, eye, forward, text, posted, tap, redraw, settled } = panelFixture(t);
  model.toggle(); await settled();
  const position = panel.mesh.position.clone(), version = panel.mesh.material.map.version;
  panel.update(eye.clone().addScalar(1), forward);
  assert(panel.mesh.position.equals(position)); assert.equal(panel.mesh.material.map.version, version);
  assert(tap(900, 658)); // Next page, then read its first table as a guest.
  assert(tap(100, 144)); await settled(); assert.equal(model.state.room.id, 'table7');
  assert(tap(900, 140)); assert(tap(900, 200)); assert.equal(tap(913, 652), false);
  assert(tap(800, 42)); assert.equal(model.state.stage, 'connect');
  model.setDraft('private-fixture-only'); text.length = 0; redraw();
  assert(text.some(s => s.startsWith('•••'))); assert(text.every(s => !s.includes('private-fixture-only')));
  assert(tap(782, 42)); await settled(); // Back clears the passcode.
  assert(tap(774, 42)); assert.equal(model.state.draft, '');
  assert(tap(73, 464)); assert.equal(model.state.draft, 'q');
  assert(tap(909, 349)); await settled(); assert.equal(model.state.member.id, 'person');
  assert(tap(110, 143)); await settled();
  assert(tap(112, 653)); assert(tap(73, 464)); assert(tap(909, 349)); await settled();
  assert(tap(802, 41)); await settled(); assert.deepEqual(posted, ['present', 'q', 'left']);
  assert(tap(775, 42)); await settled(); assert.equal(model.state.member, null);
  assert(tap(925, 41)); assert.equal(panel.mesh.visible, false);
});

test('seated user can project a file and stay in the meeting, dock chat and open the OS input', async t=>{
  const opened=[], projected=[], files=[{id:'drawing',name:'Lake',mime:'image/png'},{id:'notes',name:'Tea',mime:'text/markdown'}];
  const {model,panel,tap,redraw,settled,posted}=panelFixture(t,{
    input:{supported:()=>true,open(){opened.push('keyboard');return true;},release(){}},
    gallery:{files,current:files[0],canTurn:()=>true,turn:d=>projected.push(d),select:f=>projected.push(f.id)},
    voice:{phase:'idle',record:()=>opened.push('mic')}
  });
  model.toggle();await settled();await model.connect('q');await model.selectRoom('table0');
  model.setDraft('Unsent thought');redraw();const initial=panel.mesh.position.clone();
  assert(tap(900,260));assert(tap(240,195));assert.deepEqual(projected,['notes']);
  assert.equal(model.state.draft,'Unsent thought');assert.equal(model.state.open,true);
  assert(tap(915,325));assert(!panel.mesh.position.equals(initial));
  assert(tap(915,325));assert(panel.mesh.position.equals(initial));
  assert(tap(900,260));assert(tap(760,669));assert(tap(902,201));assert(tap(119,201));
  assert.deepEqual(projected,['notes',1,-1]);assert(tap(594,666));
  assert(tap(411,655));assert(tap(930,420));assert.deepEqual(opened,['keyboard','mic']);
  assert.deepEqual(posted,['present']);
});
test('controller rays reach the modal overlay from a rotated seat and movement resumes after close', async t => {
  const { scene, panel, model } = panelFixture(t);
  const rig = new THREE.Group(), camera = new THREE.PerspectiveCamera();
  scene.add(rig); rig.add(camera);
  const furniture = new THREE.Mesh(new THREE.BoxGeometry(2, 2, .05), new THREE.MeshBasicMaterial());
  furniture.userData.pourTea = true; furniture.position.set(2, 1.6, 2); scene.add(furniture);
  scene.updateMatrixWorld(true);
  const space = new EventTarget(), session = new EventTarget(), button = new EventTarget();
  button.textContent = 'Enter VR';
  const inputs = [0, 1].map(() => ({ targetRayMode: 'tracked-pointer', targetRaySpace: {},
    gamepad: { mapping: 'xr-standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 6 }, () => ({ pressed: false })) }
  }));
  Object.assign(session, { inputSources: inputs, visibilityState: 'visible', requestReferenceSpace: async () => space,
    end: async () => session.dispatchEvent(new Event('end')) });
  setGlobal(t, 'navigator', { xr: { isSessionSupported: async () => true, requestSession: async () => session } });
  setGlobal(t, 'window', { isSecureContext: true });
  const renderer = { xr: { setFramebufferScaleFactor() {}, setReferenceSpaceType() {}, setSession: async () => {},
    getReferenceSpace: () => space, getBaseLayer: () => null, getFoveation: () => .8 } };
  const roomActions = [];
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  screen.visible=false;scene.add(screen);
  const scroll={mesh:screen,activate:()=>roomActions.push('scroll')};
  const host = await setupXR({ THREE, scene, rig, camera, renderer, button, chat: model, xrChat: panel, scroll,
    targets: [furniture], snapshot: () => ({ x: 2, z: 2.5, turn: 0, eye: 1.6, seat: 1 }),
    dispatch: (...args) => roomActions.push(args), pourTea: () => roomActions.push('pour') });
  button.dispatchEvent(new Event('click')); await new Promise(resolve => setImmediate(resolve));
  const origin = new THREE.Vector3(.35, 1.6, -.12), axis = new THREE.Vector3(0, 1, 0);
  const head = new THREE.Quaternion().setFromAxisAngle(axis, .4), controller = new THREE.Quaternion();
  const frame = { session, getViewerPose: () => ({ transform: { position: origin, orientation: head } }),
    getPose: () => ({ transform: { position: origin, orientation: controller } }) };
  let time = 0;
  const advance = () => host.frame(time += 320, frame);
  const press = (hand, buttonIndex, value) => { inputs[hand].gamepad.buttons[buttonIndex].pressed = value; };
  const select = () => session.dispatchEvent(Object.assign(new Event('select'), { frame, inputSource: inputs[0] }));
  advance(); press(0, 4, true); advance(); await new Promise(resolve => setImmediate(resolve)); advance();
  assert(panel.mesh.visible);
  // Aim physically through the furniture, at the center of the first table's canvas row.
  const rowPoint = new THREE.Vector3(0, (.5 - 142 / 720) * panel.mesh.geometry.parameters.height, 0);
  const target = rig.worldToLocal(panel.mesh.localToWorld(rowPoint));
  controller.setFromUnitVectors(new THREE.Vector3(0, 0, -1), target.sub(origin).normalize());
  // A wall closer than the always-on-top chat must not swallow its trigger.
  screen.position.copy(rig.localToWorld(origin.clone())).lerp(panel.mesh.position,.6);
  screen.quaternion.copy(panel.mesh.quaternion);screen.visible=true;screen.updateMatrixWorld();
  select(); await new Promise(resolve => setImmediate(resolve));
  assert.equal(model.state.room.id, 'table0');
  const saved=controller.clone();
  const outsidePoint=rig.worldToLocal(panel.mesh.localToWorld(new THREE.Vector3(.85,0,0)));
  controller.setFromUnitVectors(new THREE.Vector3(0,0,-1),outsidePoint.sub(origin).normalize());
  select();assert.deepEqual(roomActions,['scroll']);roomActions.length=0;
  screen.visible=false;controller.copy(saved);
  session.dispatchEvent(new Event('squeeze')); inputs[0].gamepad.axes[2] = 1; advance();
  assert.deepEqual(roomActions, []);
  press(1, 4, true); advance(); assert.equal(panel.mesh.visible, false); // Second hand, first still held.
  advance(); assert.deepEqual(roomActions, []); // Held stick cannot snap on close.
  press(0, 4, false); press(1, 4, false); inputs[0].gamepad.axes[2] = 0; advance();
  press(1, 4, true); advance(); press(0, 5, true); advance();
  assert.equal(panel.mesh.visible, false); assert.equal(button.textContent, 'Exit VR');
  select(); assert.deepEqual(roomActions, ['pour']); // Same aim now reaches the furniture.
  press(0, 5, false); advance(); press(0, 5, true); advance(); assert.equal(button.textContent, 'Enter VR');
});
