// Browser boundary for the seated hall. The host never computes a legal
// destination. Blood decides both whether a point is clear and where we land.
export async function setupXR({
  THREE, renderer, camera, rig, scene, targets, snapshot, dispatch, button,
  announce, pourTea, floorOK, chat, xrChat, tier = () => 'balanced'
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
  let faceButtons = new WeakMap()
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
    const beam = new THREE.Line(line, new THREE.LineBasicMaterial())
    const dot = new THREE.Mesh(bead, new THREE.MeshBasicMaterial())
    beam.visible = dot.visible = false
    scene.add(beam, dot)
    return { beam, dot }
  })
  function hide() {
    for (const { beam, dot } of pointers) beam.visible = dot.visible = false
  }
  function aim(source, frame, pointer) {
    if (source.targetRayMode !== 'tracked-pointer') return
    const pose = frame.getPose(source.targetRaySpace, space)
    if (!pose) return
    const { position, orientation } = pose.transform
    ray.ray.origin.copy(position).applyMatrix4(rig.matrixWorld)
    quat.copy(orientation).premultiply(rig.quaternion)
    ray.ray.direction.set(0, 0, -1).applyQuaternion(quat)
    hits.length = 0
    const modal = !!(xrChat && chat?.state.open)
    if (modal) {
      if (xrChat.mesh.visible) ray.intersectObject(xrChat.mesh, false, hits)
    } else ray.intersectObjects(targets, false, hits)
    const hit = hits.find(h => h.object.visible)
    const tag = hit?.object.userData
    const seat = tag?.seats?.[hit.instanceId] ?? tag?.seat
    const x = hit ? Math.round(hit.point.x * 100) : 0
    const z = hit ? Math.round(hit.point.z * 100) : 0
    const floor = tag?.floor && (!floorOK || floorOK(x, z))
    if (pointer) {
      const { beam, dot } = pointer
      beam.visible = true
      beam.material.depthTest = dot.material.depthTest = !modal
      beam.renderOrder = modal ? 6 : 0
      dot.renderOrder = modal ? 7 : 0
      beam.position.copy(ray.ray.origin)
      beam.quaternion.copy(quat)
      beam.scale.z = hit ? hit.distance : 2
      beam.material.color.setHex(modal ? (hit ? 0xffd78e : 0xb8aca0) : tag?.pourTea ? 0x9bdec6 : seat ? 0xffc359 : floor ? 0x6cffe1 : 0xb8aca0)
      dot.visible = !!hit
      if (hit) {
        dot.position.copy(hit.point)
        dot.scale.setScalar(Math.max(0.016, 0.005 * hit.distance))
        dot.material.color.copy(beam.material.color)
      }
    } else if (modal) {
      if (hit) xrChat.activate(hit.uv)
    } else if (tag?.pourTea) pourTea()
    else if (seat) dispatch(3, seat)
    else if (floor) dispatch(2, x, z)
  }
  function select(event) {
    if (session?.visibilityState === 'visible' && previous) aim(event.inputSource, event.frame)
  }
  function squeeze() {
    if (session?.visibilityState === 'visible' && previous && !(xrChat && chat?.state.open)) dispatch(5)
  }

  // Recenter once on entry and reference resets. Never cancel normal tracking
  // by subtracting a fresh viewer pose each frame. A snap pivots at the head.
  function center() { previous = null }
  function place(s, pose) {
    const { position: p, orientation: q } = pose.transform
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
    if (!pose) { latched = exitPressed = true; faceButtons = new WeakMap(); return }

    const wasOpen = !!(xrChat && chat?.state.open)
    let stick = 0, exit = false, toggle = false
    for (const source of session.inputSources) {
      const pad = source.gamepad
      if (pad?.mapping !== 'xr-standard') continue
      const face = !!pad.buttons[4]?.pressed // Quest A or X
      if (face && faceButtons.get(source) === false) toggle = true
      faceButtons.set(source, face)
      if (pad.buttons[5]?.pressed) exit = true // Quest B or Y
      const axis = pad.axes[2] || 0
      if (Math.abs(axis) > Math.abs(stick)) stick = axis
    }
    if (exit && !exitPressed) {
      exitPressed = true
      if (wasOpen) chat.close()
      else { end(); return }
    } else if (toggle && xrChat && chat) chat.toggle()
    exitPressed = exit
    if (wasOpen || (xrChat && chat?.state.open)) latched = true
    else if (Math.abs(stick) < 0.35) latched = false
    if (!latched && Math.abs(stick) > 0.72 && time >= nextTurn) {
      dispatch(4, stick > 0 ? -1 : 1)
      latched = true
      nextTurn = time + 300
    }
    place(snapshot(), pose)
    if (xrChat) {
      const { position, orientation } = pose.transform
      point.copy(position).applyMatrix4(rig.matrixWorld)
      quat.copy(orientation).premultiply(rig.quaternion)
      dir.set(0, 0, -1).applyQuaternion(quat)
      xrChat.update(point, dir)
    }
    let n = 0
    for (const source of session.inputSources) {
      if (source.targetRayMode === 'tracked-pointer' && n < 2) aim(source, xrFrame, pointers[n++])
    }
  }

  async function end() {
    try { await session?.end() }
    catch { announce('Use the headset menu to exit VR.') }
  }
  function stop() {
    hide()
    xrChat?.hide()
    // Three updates the supplied perspective camera during XR rendering.
    camera.fov = desktopFov
    camera.zoom = desktopZoom
    camera.updateProjectionMatrix()
    space?.removeEventListener('reset', center)
    session.removeEventListener('select', select)
    session.removeEventListener('squeeze', squeeze)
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
      s.addEventListener('end', stop, { once: true })
      let type = 'local-floor'
      try { await s.requestReferenceSpace(type) } catch { type = 'local' }
      if (s !== session) return
      const quality = tier()
      const scale = quality === 'comfort' ? 0.75 : quality === 'detail' ? 1 : 0.9
      xr.setFramebufferScaleFactor(scale)
      xr.setReferenceSpaceType(type)
      await xr.setSession(s)
      if (s !== session) return
      space = xr.getReferenceSpace()
      space.addEventListener('reset', center)
      s.addEventListener('select', select)
      s.addEventListener('squeeze', squeeze)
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
  return { frame, end }
}
