export function placeAtlas(THREE, add, cx, height, cz) {
  let texture = null
  if (typeof document !== "undefined") {
    let d = document.createElement("canvas")
    d.width = 512
    d.height = 320
    let f = d.getContext("2d")
    f.fillStyle = "#e3c7a1"
    f.fillRect(0, 0, 512, 320)
    for (let x = 0; x < 1300; x++) {
      f.fillStyle = x % 2 ? "rgba(124,86,53,.11)" : "rgba(255,241,199,.36)"
      f.fillRect((x * 67) % 512, (x * 271 + (x % 31) * 13) % 320, 1 + (x % 4), 1)
    }
    f.strokeStyle = "#9c7961"
    f.lineWidth = 1
    for (let x of [15, 268]) f.strokeRect(x, 18, 229, 278)
    f.fillStyle = "#533f36"
    f.font = "17px serif"
    f.fillText("\u5C71\u6C34\u5716", 32, 43)
    f.fillText("\u661F\u5716", 287, 43)
    for (let x = 0; x < 4; x++) {
      f.beginPath()
      f.moveTo(22, 220)
      for (let g = 0; g <= 200; g++) {
        let p =
          126 +
          x * 21 +
          19 * Math.sin(g * 0.053 + x * 2) +
          11 * Math.sin(g * 0.117 + x) +
          5 * Math.sin(g * 0.231)
        f.lineTo(22 + g, p)
      }
      f.lineTo(222, 230)
      f.lineTo(22, 230)
      f.fillStyle = ["#b3a58d", "#978f7b", "#7b7b6b", "#575c54"][x]
      f.fill()
    }
    for (let x of [16, 34, 54, 78, 84]) {
      f.beginPath()
      f.arc(380, 159, x, 0, Math.PI * 2)
      f.stroke()
    }
    for (let x = 0; x < 24; x++) {
      let g = (x * Math.PI) / 12
      f.beginPath()
      f.moveTo(380 + 78 * Math.cos(g), 159 + 78 * Math.sin(g))
      f.lineTo(380 + 88 * Math.cos(g), 159 + 88 * Math.sin(g))
      f.stroke()
    }
    let m = [
      [319, 144],
      [343, 153],
      [354, 128],
      [385, 140],
      [401, 116],
      [425, 149],
      [403, 165],
    ]
    f.beginPath()
    for (let [x, g] of m) f.lineTo(x, g)
    f.stroke()
    for (let [x, g] of m) {
      f.beginPath()
      f.arc(x, g, 3, 0, Math.PI * 2)
      f.fill()
    }
    for (let x of [38, 293])
      for (let g = 0; g < 4; g++) {
        f.beginPath()
        f.moveTo(x, 250 + 5 * g)
        f.lineTo(x + 117 - g * 13, 250 + 5 * g)
        f.stroke()
      }
    f.fillStyle = "#a34938"
    f.fillRect(204, 253, 17, 20)
    texture = new THREE.CanvasTexture(d)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
  }
  let binding = new THREE.BoxGeometry(0.458, 0.017, 0.305).translate(cx, height + 0.011, cz)
  add(
    binding,
    new THREE.MeshBasicMaterial({
      color: 3489088,
    }),
    "Atlas binding",
  )
  let pages = new THREE.PlaneGeometry(2 * 0.215, 0.285, 20, 1).rotateX(-Math.PI / 2),
    vertices = pages.attributes.position
  for (let d = 0; d < vertices.count; d++) {
    let f = Math.abs(vertices.getX(d)) / 0.215
    vertices.setXYZ(
      d,
      cx + vertices.getX(d),
      height + 0.027 + 0.025 * Math.sin(Math.PI * f) + 0.005 * f,
      cz + vertices.getZ(d),
    )
  }
  pages.computeVertexNormals()
  add(
    pages,
    new THREE.MeshBasicMaterial({
      map: texture,
      color: texture ? 15658731 : 14467479,
      side: THREE.DoubleSide,
    }),
    "Open star atlas",
  )
  let ribbon = new THREE.PlaneGeometry(0.014, 0.118)
    .rotateX(-Math.PI / 2)
    .rotateY(-0.14)
    .translate(cx + 0.004, height + 0.03, cz + 0.182)
  add(
    ribbon,
    new THREE.MeshBasicMaterial({
      color: 10043443,
      side: THREE.DoubleSide,
    }),
    "Red silk bookmark",
  )
}
