import {createXRQuality} from './studio-quality.js';
// Browser boundary for the seated hall. The host never computes a legal
// destination. Blood decides both whether a point is clear and where we land.
export async function setupXR({
  THREE, renderer, camera, rig, scene, targets, snapshot, dispatch, button,
  pickTargets=()=>targets, activeService=()=>true, useTag=()=>false, pointersTo=(...objects)=>scene.add(...objects),
  announce, pourTea, floorOK, chat, xrChat, palm, scroll, voice, service, qualityDetail, tier = () => 'balanced'
}) {
  const xr = renderer.xr
  const label = button.textContent
  const unavailable = reason => {
    button.disabled = true
    button.title = reason
    button.setAttribute('aria-label', reason)
    return { frame() {}, end() {} }
  }
  button.disabled = true
  if (!window.isSecureContext || !navigator.xr) return unavailable('VR needs WebXR and a secure connection')
  try {
    if (!await navigator.xr.isSessionSupported('immersive-vr')) return unavailable('Immersive VR unavailable here')
  } catch {
    return unavailable('Unable to check VR support')
  }

  xr.enabled = true
  let session = null, space, previous, baseY, heading, latched, nextTurn, exitPressed
  let faceButtons = new WeakMap(), consumed = new WeakSet(), adaptive
  let desktopFov, desktopZoom
  const step = Math.PI / 6
  const point = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const quat = new THREE.Quaternion()
  const ray = new THREE.Raycaster(undefined, undefined, 0.02, 17)
  ray.firstHitOnly = true
  const hits = []
  const line = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)])
  const bead = new THREE.SphereGeometry(1, 10, 6)
  // Two small world-space pointers. Both use the *same* nearest-hit test as
  // select, so furniture and the other side of a closed wall block the ray.
  const pointers = [0, 1].map(() => {
    const beam = new THREE.Line(line, new THREE.LineBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false }))
    const dot = new THREE.Mesh(bead, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false }))
    beam.visible = dot.visible = false
    pointersTo(beam, dot)
    return { beam, dot }
  })
  function hide() {
    for (const { beam, dot } of pointers) beam.visible = dot.visible = false
  }
  function aim(source, frame, pointer, probeOnly=false) {
    if (source.targetRayMode !== 'tracked-pointer') return
    const pose = frame.getPose(source.targetRaySpace, space)
    if (!pose) return
    const { position, orientation } = pose.transform
    ray.ray.origin.copy(position).applyMatrix4(rig.matrixWorld)
    quat.copy(orientation).premultiply(rig.quaternion)
    ray.ray.direction.set(0, 0, -1).applyQuaternion(quat)
    hits.length = 0
    const modal = palm?.visible || !!(xrChat && chat?.state.open)
    if (palm?.visible) {
      if (palm.mesh.visible) ray.intersectObject(palm.mesh, false, hits)
    } else if (modal) {
      if (xrChat.mesh.visible) ray.intersectObject(xrChat.mesh, false, hits)
      if (!hits.length && activeService() && scroll?.mesh.visible) ray.intersectObject(scroll.mesh, false, hits)
    } else ray.intersectObjects(pickTargets(), false, hits)
    const hit = hits.find(h => h.object.visible)
    const tag = hit?.object.userData
    const seat = tag?.seats?.[hit.instanceId] ?? tag?.seat
    const x = hit ? Math.round(hit.point.x * 100) : 0
    const z = hit ? Math.round(hit.point.z * 100) : 0
    const floor = tag?.floor && (!floorOK || floorOK(x, z))
    if (probeOnly) return hit;
    if (pointer) {
      const { beam, dot } = pointer
      beam.visible = true
      beam.material.depthTest = dot.material.depthTest = !modal
      beam.renderOrder = modal ? 10001 : 0
      dot.renderOrder = modal ? 10002 : 0
      beam.position.copy(ray.ray.origin)
      beam.quaternion.copy(quat)
      beam.scale.z = hit ? hit.distance : 2
      beam.material.color.setHex(modal ? (hit ? 0xffd78e : 0xb8aca0) : tag?.kiln || tag?.companion || tag?.portal || tag?.to || tag?.shelf || tag?.folio || tag?.map || tag?.destination!=null || tag?.art || tag?.drawer || tag?.pourTea ? 0x9bdec6 : seat ? 0xffc359 : floor ? 0x6cffe1 : 0xb8aca0)
      dot.visible = !!hit
      if (hit) {
        dot.position.copy(hit.point)
        dot.scale.setScalar(Math.max(0.016, 0.005 * hit.distance))
        dot.material.color.copy(beam.material.color)
      }
      return !modal && tag?.kiln ? 'Make a cup' : !modal && tag?.companion ? tag.talkName : undefined
    } else if (modal) {
      if (hit && hit.object===palm?.mesh) palm.activate(hit.uv)
      else if (hit && hit.object===scroll?.mesh) scroll.activate(hit.uv)
      else if (hit) xrChat.activate(hit.uv)
    } else if (tag && useTag(tag)) return
    else if (tag?.pourTea) pourTea()
    else if (seat) dispatch(3, seat)
    else if (floor) dispatch(2, x, z)
  }
  function select(event) {
    if (session?.visibilityState === 'visible' && previous) aim(event.inputSource, event.frame)
  }
  function gripPose(source,frame){
    const pose=frame?.getPose(source.gripSpace||source.targetRaySpace,space);
    if(!pose)return null;
    return {point:new THREE.Vector3().copy(pose.transform.position).applyMatrix4(rig.matrixWorld),
      rotation:new THREE.Quaternion().copy(pose.transform.orientation).premultiply(rig.quaternion)};
  }
  function grabStart(event){
    const hand=event.inputSource;
    if(!activeService()||!service||!hand||palm?.visible||chat?.state.open||session?.visibilityState!=='visible'||!previous)return;
    consumed.delete(hand);
    const hit=aim(hand,event.frame,null,true), pose=gripPose(hand,event.frame);
    if(hit&&hit.distance<=2.2&&pose&&service.begin(hand,hit,pose.point,pose.rotation,performance.now()))consumed.add(hand);
  }
  function grabEnd(event){if(event.inputSource)service?.end(event.inputSource);}
  function squeeze(event) {
    if(event.inputSource&&consumed.has(event.inputSource))return;
    if (session?.visibilityState === 'visible' && previous && !palm?.visible && !(xrChat && chat?.state.open)) dispatch(5)
  }
  function inputsChanged(event){for(const hand of event.removed)service?.end(hand,false);}

  // Recenter once on entry and reference resets. Never cancel normal tracking
  // by subtracting a fresh viewer pose each frame. A snap pivots at the head.
  function center() { previous = null; palm?.reset(); service?.releaseAll(); adaptive?.reset(); }
  function place(s, pose) {
    const { position: p, orientation: q } = pose.transform
    if(previous && (previous.campus!==s.campus||previous.room!==s.room)){previous=null;palm?.reset()}
    if (!previous) baseY = p.y
    const arrived = !previous || s.x !== previous.x || s.z !== previous.z || s.seat !== previous.seat
    if (!previous || (arrived && s.seat)) {
      dir.set(0, 0, -1).applyQuaternion(quat.copy(q))
      heading = Math.hypot(dir.x, dir.z) > 0.001 ? Math.atan2(-dir.x, -dir.z) : 0
    }
    if (arrived || s.turn !== previous.turn) {
      const offset = point.set(p.x, 0, p.z).applyQuaternion(rig.quaternion)
      const x = arrived ? s.x : rig.position.x + offset.x
      const z = arrived ? s.z : rig.position.z + offset.z
      rig.rotation.set(0, s.turn * step - heading, 0)
      offset.set(p.x, 0, p.z).applyQuaternion(rig.quaternion)
      rig.position.set(x - offset.x, s.eye - baseY, z - offset.z)
    } else if (s.eye !== previous.eye) rig.position.y = s.eye - baseY
    rig.updateMatrixWorld(true)
    previous = s
  }

  function frame(time, xrFrame) {
    if (!session || !space || !xrFrame || xrFrame.session !== session) return
    hide()
    const pose = session.visibilityState === 'visible' && xrFrame.getViewerPose(space)
    if (!pose) { service?.releaseAll(); adaptive?.reset(); latched = exitPressed = true; faceButtons = new WeakMap(); return }

    adaptive?.frame(time,pose,session);
    const wasOpen = !!(xrChat && chat?.state.open)
    const wasPalm = palm?.visible
    let stick = 0, exit = false, toggle = false, folio = false
    for (const source of session.inputSources) {
      const pad = source.gamepad
      if (pad?.mapping !== 'xr-standard') continue
      const face = !!pad.buttons[4]?.pressed // Quest A or X
      if (face && faceButtons.get(source) === false) {
        if (palm && (!palm.talkOnly||wasPalm) && (source.handedness==='left'||!xrChat)) folio=true
        else toggle=true
      }
      faceButtons.set(source, face)
      if (pad.buttons[5]?.pressed) exit = true // Quest B or Y
      const axis = pad.axes[2] || 0
      if (Math.abs(axis) > Math.abs(stick)) stick = axis
    }
    if (exit && !exitPressed) {
      exitPressed = true
      if (wasOpen) chat.close()
      else if (wasPalm) palm.close()
      else { end(); return }
    } else if (folio && !wasOpen) palm.toggle()
    else if (toggle && xrChat && chat) { palm?.close();chat.toggle() }
    exitPressed = exit
    if (wasOpen || wasPalm || palm?.visible || (xrChat && chat?.state.open)) latched = true
    else if (Math.abs(stick) < 0.35) latched = false
    if (!latched && Math.abs(stick) > 0.72 && time >= nextTurn) {
      dispatch(4, stick > 0 ? -1 : 1)
      latched = true
      nextTurn = time + 300
    }
    const next=snapshot();
    if(palm?.visible || chat?.state.open || (previous&&(next.seat!==previous.seat||next.turn!==previous.turn||next.x!==previous.x||next.z!==previous.z)))service?.releaseAll();
    place(next, pose)
    if (xrChat || palm) {
      const { position, orientation } = pose.transform
      point.copy(position).applyMatrix4(rig.matrixWorld)
      quat.copy(orientation).premultiply(rig.quaternion)
      dir.set(0, 0, -1).applyQuaternion(quat)
      xrChat?.update(point, dir)
      palm?.update(point,dir)
    }
    let n = 0, cue
    for (const source of session.inputSources) {
      if(service?.holding(source)){const contact=gripPose(source,xrFrame);if(contact)service.move(source,contact.point,contact.rotation,time);else service.end(source,false);}
      if (source.targetRayMode === 'tracked-pointer' && n < 2) {
        const label=aim(source,xrFrame,pointers[n++])
        cue??=label
      }
    }
    palm?.pointing?.(cue)
  }

  async function end() {
    try { await session?.end() }
    catch { announce('Use the headset menu to exit VR.') }
  }
  function visibility(){
    if(session?.visibilityState==='hidden'){voice?.suspend();palm?.suspend()}
  }
  function stop() {
    session.removeEventListener('visibilitychange',visibility)
    hide()
    xrChat?.hide()
    palm?.suspend()
    // Three updates the supplied perspective camera during XR rendering.
    camera.fov = desktopFov
    camera.zoom = desktopZoom
    camera.updateProjectionMatrix()
    space?.removeEventListener('reset', center)
    session.removeEventListener('select', select)
    session.removeEventListener('squeeze', squeeze)
    session.removeEventListener('squeezestart',grabStart);session.removeEventListener('squeezeend',grabEnd);session.removeEventListener('inputsourceschange',inputsChanged);
    service?.releaseAll();qualityDetail?.(true);
    session = space = previous = null
    button.textContent = label
    button.disabled = false
  }
  async function enter() {
    if (session) return end()
    button.disabled = true
    try {
      const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] })
      session = s
      desktopFov = camera.fov
      desktopZoom = camera.zoom
      nextTurn = 0
      faceButtons = new WeakMap()
      latched = exitPressed = true // require controls neutral on arrival
      s.addEventListener('visibilitychange',visibility)
      s.addEventListener('end', stop, { once: true })
      let type = 'local-floor'
      try { await s.requestReferenceSpace(type) } catch { type = 'local' }
      if (s !== session) return
      const quality = tier()
      adaptive=createXRQuality(xr,quality,qualityDetail);
      const scale=adaptive.maxScale;
      consumed=new WeakSet();
      xr.setFramebufferScaleFactor(scale)
      xr.setReferenceSpaceType(type)
      await xr.setSession(s)
      if (s !== session) return
      space = xr.getReferenceSpace()
      space.addEventListener('reset', center)
      s.addEventListener('select', select)
      s.addEventListener('squeeze', squeeze)
      s.addEventListener('squeezestart',grabStart);s.addEventListener('squeezeend',grabEnd);s.addEventListener('inputsourceschange',inputsChanged);
      button.textContent = 'Exit VR'
      button.disabled = false
      const rates = Array.from(s.supportedFrameRates || [])
      const requested = (quality === 'comfort' ? [72, 90] : [90, 72]).find(r => rates.includes(r))
      if (requested && requested !== s.frameRate && s.updateTargetFrameRate) {
        try { await s.updateTargetFrameRate(requested) }
        catch { console.info('XR rate change unavailable, retaining runtime rate.') }
      }
      if (s !== session) return
      const layer = xr.getBaseLayer()
      console.info('Tea House XR session', {
        type, rates, activeHz: s.frameRate, scale, foveation: xr.getFoveation(),
        width: layer?.textureWidth ?? layer?.framebufferWidth,
        height: layer?.textureHeight ?? layer?.framebufferHeight
      })
    } catch (e) {
      if (session) await end()
      announce('VR could not start. The room is still available on screen.')
      console.warn('XR entry failed', e.name)
      button.disabled = false
    }
  }
  button.addEventListener('click', enter)
  button.disabled = false
  return { frame, end, detail:()=>adaptive?.state??null }
}
