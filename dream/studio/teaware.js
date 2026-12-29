import { getRainAtlas, pavilionLighting } from './surfaces.js'

var tau = Math.PI * 2,
  clamp = (s, t = 0, e = 1) => Math.max(t, Math.min(e, s))
function hashNoise(s, t) {
  let e = Math.imul(s + 33, 374761393) + Math.imul(t + 91, 668265263)
  e = Math.imul(e ^ (e >>> 13), 1274126177)
  return ((e ^ (e >>> 16)) >>> 0) / 4294967296
}
function colorTexture(THREE, width, height, pixels) {
  let i = new THREE.DataTexture(pixels, width, height)
  i.colorSpace = THREE.SRGBColorSpace
  i.generateMipmaps = true
  i.magFilter = THREE.LinearFilter
  i.minFilter = THREE.LinearMipmapLinearFilter
  i.anisotropy = 4
  i.needsUpdate = true
  return i
}
var tileSize = 192
function makeGlazes(THREE) {
  let size = tileSize * 2,
    pixels = new Uint8Array(size * size * 4)
  function paint(c, l, u, h, d) {
    if (u < 0 || u >= tileSize) return
    l = ((l % tileSize) + tileSize) % tileSize
    let f = 4 * (((c >> 1) * tileSize + u) * size + (c % 2) * tileSize + l)
    for (let m = 0; m < 3; m++) pixels[f + m] = clamp(pixels[f + m] * (1 - d) + h[m] * d, 0, 255)
    pixels[f + 3] = 255
  }
  function crackle(c, l) {
    let u = c / (tileSize / 18) + 0.1 * Math.sin((tau * l) / 83) + 0.045 * Math.sin((tau * c) / 24),
      h = l / 12 + 0.11 * Math.cos((tau * c) / 64),
      d = 4,
      f = 6
    for (let m = Math.floor(h) - 1; m <= Math.floor(h) + 1; m++)
      for (let x = Math.floor(u) - 1; x <= Math.floor(u) + 1; x++) {
        let g = (x + 36) % 18,
          p = x + 0.17 + 0.66 * hashNoise(g, m) - u,
          M = m + 0.17 + 0.66 * hashNoise(g + 25, m + 31) - h,
          S = p * p + M * M
        S < d ? ((f = d), (d = S)) : S < f && (f = S)
      }
    return clamp(1 - (f - d) * 10) * 0.14
  }
  for (let c = 0; c < tileSize; c++)
    for (let l = 0; l < tileSize; l++) {
      let u = hashNoise(l, c) - 0.5,
        h = l / tileSize,
        d = c / tileSize,
        f = Math.sin(c * 0.83 + Math.sin(h * tau * 2)) * 1.8,
        m = Math.sin(tau * h * 3 + 0.62 * Math.sin(d * 5)) * 3 + 4 * Math.cos(tau * d)
      paint(0, l, c, [243 + u * 9 + f, 238 + u * 9 + f, 222 + u * 12], 1)
      let x = crackle(l, c)
      paint(
        1,
        l,
        c,
        [179 + u * 10 + m, 193 + u * 9 + m, 165 + u * 8 + m].map((g) => g * (1 - x)),
        1,
      )
      paint(2, l, c, [236 + u * 12 + f, 232 + u * 13 + f, 224 + u * 13 + f], 1)
      paint(3, l, c, [242 + u * 5, 239 + u * 5, 229 + u * 5], 1)
    }
  function motif(c, l, u, h, d, f, m) {
    let x = Math.ceil(Math.max(u, h) + 1),
      g = Math.sin(d),
      p = Math.cos(d)
    for (let M = Math.floor(l) - x; M <= l + x; M++)
      for (let S = Math.floor(c) - x; S <= c + x; S++) {
        let y = (S + 0.5 - c) * p + (M + 0.5 - l) * g,
          v = -(S + 0.5 - c) * g + (M + 0.5 - l) * p,
          A = Math.sqrt((y / u) ** 2 + (v / h) ** 2)
        A < 1 && paint(0, S, M, f, m * clamp((1 - A) * 4) * (1 - 0.13 * hashNoise(S, M)))
      }
  }
  let o = [32, 70, 110],
    a = [78, 119, 153]
  for (let c = 0; c < tileSize; c++) {
    for (let [u, h] of [
      [21, 2],
      [28, 1],
      [158, 2],
      [165, 1],
    ])
      motif(c, u + 0.9 * Math.sin((c * tau) / tileSize), 1.1, h, 0, o, 1)
    let l = 92 + 18 * Math.sin(((c * tau) / tileSize) * 3)
    if ((motif(c, l, 1.45, 1.7, 0, a, 0.85), c % 21 === 5)) {
      let u = Math.floor(c / 21) % 2 ? 1 : -1
      motif(c + 3, l + u * 7, 10, 3.5, u * 0.71, o, 0.91)
      motif(c - 2, l - u * 5, 7, 2.7, u * 0.77, a, 0.81)
    }
  }
  for (let c of [28, 90, 155]) {
    let l = 91 + 16 * Math.sin(((c * tau) / tileSize) * 3)
    for (let u = 0; u < tau - 0.01; u += tau / 5) {
      motif(c + 6.7 * Math.cos(u), l + 7.8 * Math.sin(u), 7, 4.6, u, a, 0.86)
      motif(c + 4.2 * Math.cos(u), l + 4.2 * Math.sin(u), 3.6, 2.2, u, o, 0.83)
    }
    motif(c, l, 2.5, 2.5, 0, [189, 155, 102], 1)
  }
  return colorTexture(THREE, size, size, pixels)
}
function weave(THREE) {
  let pixels = new Uint8Array(393216)
  for (let i = 0; i < 96; i++)
    for (let r = 0; r < 1024; r++) {
      let o = Math.min(95 - i, i),
        a = 4 * Math.sin(r * 0.31 + Math.sin(i * 0.12)) + 2 * Math.sin(i * 0.47),
        c = (((r >> 1) + (i >> 1)) % 2 ? 5 : -4) + (hashNoise(r, i) - 0.5) * 9 + a,
        l = [46 + c, 78 + c, 82 + c]
      ;((o >= 5 && o <= 8) || (o >= 12 && o < 14)) && (l = [190 + c, 147 + c, 78 + c])
      let u = Math.abs(r - (r < 1024 / 2 ? 37 : 986)),
        h = i - 96 * 0.5,
        d = ((u - 9) / 8) ** 2 + ((h - 5 + 0.43 * u) / 10) ** 2,
        f = ((u - 7) / 5.8) ** 2 + ((h - 7 - 0.25 * u) / 6.4) ** 2
      ;((d < 1 && d > 0.62) ||
        (f < 1 && f > 0.51) ||
        (u < 1.3 && h > -10 && h < 14) ||
        (h < -7 && h > -16 && Math.abs(u - 0.6 * (-h - 8)) < 1.2)) &&
        (l = [214 + c, 165 + c, 85 + c])
      let m = (i * 1024 + r) * 4
      for (let x = 0; x < 3; x++) pixels[m + x] = l[x]
      pixels[m + 3] = 255
    }
  return colorTexture(THREE, 1024, 96, pixels)
}
export function makeTeaware(THREE, add) {
  let positions = [],
    normals = [],
    uv = [],
    colors = [],
    sheen = [],
    indices = [],
    tint = new THREE.Color()
  function vertex(px, py, pz, nx, ny, nz, uCoord, vCoord, glaze, shine) {
    positions.push(px, py, pz)
    normals.push(nx, ny, nz)
    uv.push(
      ((glaze % 2) * tileSize + 1 + uCoord * (tileSize - 2)) / (tileSize * 2),
      ((glaze >> 1) * tileSize + 1 + clamp(vCoord) * (tileSize - 2)) / (tileSize * 2),
    )
    colors.push(tint.r, tint.g, tint.b)
    sheen.push(shine)
  }
  function grid(profile, sides, addPoint) {
    let start = positions.length / 3,
      stride = sides + 1
    for (let w = 0; w < profile.length; w++)
      for (let R = 0; R <= sides; R++) addPoint(profile[w], w, R / sides)
    for (let w = 0; w < profile.length - 1; w++)
      for (let R = 0; R < sides; R++) {
        let T = start + w * stride + R,
          b = T + 1,
          I = T + stride,
          C = I + 1
        indices.push(T, b, I, b, C, I)
      }
  }
  function revolve(xPosition, height, depth, profile, sides, glaze, color, shine, edgeColor) {
    tint.setHex(color)
    let edge = edgeColor ? new THREE.Color(edgeColor) : null,
      top = Math.max(...profile.map((L) => L[1]))
    grid(profile, sides, ([L, V], z, W) => {
      let tt = profile[Math.max(0, z - 1)],
        q = profile[Math.min(z + 1, profile.length - 1)],
        ut = q[1] - tt[1],
        gt = q[0] - tt[0],
        Mt = Math.hypot(ut, gt) || 1,
        kt = Math.sin(tau * W),
        Bt = Math.cos(tau * W)
      edge && tint.setHex(color).lerp(edge, clamp((L / profile[0][0]) ** 3))
      vertex(
        xPosition + L * kt,
        height + V,
        depth + L * Bt,
        (kt * ut) / Mt,
        -gt / Mt,
        (Bt * ut) / Mt,
        W,
        V / (top || 1),
        glaze,
        shine,
      )
    })
  }
  function tube(xPosition, height, depth, profile, sides, glaze, color, shine) {
    tint.setHex(color)
    grid(profile, sides, ([b, I, C], L, V) => {
      let z = profile[Math.max(0, L - 1)],
        W = profile[Math.min(L + 1, profile.length - 1)],
        tt = W[0] - z[0],
        q = W[1] - z[1],
        ut = Math.hypot(tt, q) || 1,
        gt = Math.sin(tau * V),
        Mt = Math.cos(tau * V),
        kt = (q / ut) * Mt,
        Bt = (-tt / ut) * Mt,
        _t = -gt
      vertex(
        xPosition + b + C * kt,
        height + I + C * Bt,
        depth + C * _t,
        kt,
        Bt,
        _t,
        V,
        L / (profile.length - 1),
        glaze,
        shine,
      )
    })
  }
  function cup(xPosition, height, depth, v, size = 0.058) {
    let scaleProfile = (R) => R.map(([T, b]) => [size * T, size * b])
    revolve(
      xPosition,
      height,
      depth,
      scaleProfile([
        [0.66, 0.013],
        [1.3, 0.06],
        [1.45, 0.118],
        [1.48, 0.15],
        [1.46, 0.175],
        [1.38, 0.167],
        [1.21, 0.139],
        [0.75, 0.1],
        [0, 0.1],
      ]),
      24,
      3,
      16777215,
      0.56,
    )
    revolve(
      xPosition,
      height,
      depth,
      scaleProfile([
        [1.455, 0.173],
        [1.43, 0.174],
        [1.404, 0.17],
      ]),
      24,
      2,
      5009810,
      0.62,
    )
    revolve(
      xPosition,
      height,
      depth,
      scaleProfile([
        [0.54, 0.105],
        [0.58, 0.19],
        [0.54, 0.25],
        [0.75, 0.42],
        [0.9, 0.7],
        [1.015, 1.14],
        [1.01, 1.3],
        [0.965, 1.33],
      ]),
      18,
      0,
      16777215,
      0.84,
    )
    revolve(
      xPosition,
      height,
      depth,
      scaleProfile([
        [0.965, 1.33],
        [0.916, 1.2],
        [0.844, 0.91],
        [0.62, 0.43],
        [0, 0.38],
      ]),
      18,
      3,
      16777215,
      0.65,
    )
    revolve(
      xPosition,
      height,
      depth,
      scaleProfile([
        [0.862, 0.983],
        [0.838, 0.967],
        [0.71, 0.963],
        [0, 0.963],
      ]),
      18,
      2,
      8930065,
      0.98,
      13273913,
    )
  }
  function pot(xPosition, height, depth, color) {
    let celadon = color === 4679024 || color === 3232884 || color === 3176052,
      glaze = celadon ? 1 : 2,
      bodyColor = celadon ? 16318457 : color === 12931633 ? 10111018 : color,
      shine = celadon ? 0.85 : 0.41
    revolve(
      xPosition,
      height,
      depth,
      [
        [0.082, 0.005],
        [0.09, 0.014],
        [0.09, 0.025],
        [0.124, 0.04],
        [0.165, 0.08],
        [0.178, 0.126],
        [0.173, 0.167],
        [0.154, 0.196],
        [0.121, 0.218],
        [0.095, 0.224],
        [0.097, 0.235],
        [0.089, 0.24],
      ],
      24,
      glaze,
      bodyColor,
      shine,
    )
    revolve(
      xPosition,
      height,
      depth,
      [
        [0.098, 0.233],
        [0.103, 0.238],
        [0.101, 0.246],
        [0.086, 0.247],
        [0.072, 0.257],
        [0.03, 0.27],
        [0.02, 0.273],
        [0.017, 0.281],
        [0.026, 0.294],
        [0.025, 0.302],
        [0.014, 0.312],
        [0, 0.313],
      ],
      24,
      glaze,
      bodyColor,
      shine,
    )
    tube(
      xPosition,
      height,
      depth,
      [
        [-0.123, 0.101, 0.054],
        [-0.17, 0.113, 0.054],
        [-0.196, 0.142, 0.04],
        [-0.212, 0.182, 0.026],
        [-0.223, 0.209, 0.025],
        [-0.237, 0.226, 0.029],
        [-0.245, 0.233, 0.031],
      ],
      14,
      glaze,
      bodyColor,
      shine,
    )
    tube(
      xPosition,
      height,
      depth,
      [
        [-0.245, 0.233, 0.029],
        [-0.235, 0.219, 0.02],
        [-0.226, 0.204, 0.013],
      ],
      14,
      2,
      3682080,
      0.24,
    )
    tube(
      xPosition,
      height,
      depth,
      [
        [0.122, 0.183, 0.029],
        [0.157, 0.207, 0.026],
        [0.199, 0.222, 0.024],
        [0.23, 0.211, 0.023],
        [0.245, 0.188, 0.022],
        [0.245, 0.152, 0.022],
        [0.231, 0.113, 0.022],
        [0.207, 0.082, 0.024],
        [0.167, 0.073, 0.028],
        [0.131, 0.087, 0.033],
      ],
      10,
      glaze,
      bodyColor,
      shine,
    )
  }
  function jar(xPosition, height, depth, radius, bodyHeight, color, variant, open = false) {
    let shape = Math.abs(variant) % 4,
      scaleProfile = (ut) => ut.map(([gt, Mt]) => [radius * gt, bodyHeight * Mt]),
      profile = [
        [
          [0.78, 0],
          [0.77, 0.06],
          [1.06, 0.2],
          [1.03, 0.85],
          [0.8, 0.95],
          [0.8, 1],
        ],
        [
          [0.65, 0],
          [0.72, 0.05],
          [1.1, 0.4],
          [1.06, 0.65],
          [0.69, 0.93],
          [0.69, 1],
        ],
        [
          [0.81, 0],
          [0.87, 0.05],
          [0.96, 0.22],
          [0.96, 0.81],
          [0.82, 0.92],
          [0.82, 1],
        ],
        [
          [0.74, 0],
          [0.78, 0.05],
          [0.98, 0.18],
          [1.02, 0.44],
          [0.91, 0.76],
          [0.68, 0.9],
          [0.68, 1],
        ],
      ][shape],
      jade = shape === 1,
      cobalt = shape === 3 && variant % 3 === 0,
      glaze = cobalt ? 0 : jade ? 1 : 2,
      bodyColor = cobalt ? 16777215 : jade ? 16184526 : color
    revolve(
      xPosition,
      height,
      depth,
      scaleProfile(profile),
      12,
      glaze,
      bodyColor,
      shape === 2 ? 0.4 : 0.69,
    )
    let q = profile.at(-1)[0]
    open
      ? revolve(
          xPosition,
          height,
          depth,
          scaleProfile([
            [q, 1],
            [q - 0.07, 1.01],
            [q - 0.1, 0.91],
            [q * 0.65, 0.77],
            [0, 0.77],
          ]),
          14,
          2,
          6771511,
          0.37,
        )
      : revolve(
          xPosition,
          height,
          depth,
          scaleProfile([
            [q * 1.01, 0.985],
            [q * 1.12, 1.015],
            [q * 1.13, 1.09],
            [q * 1.03, 1.12],
            [q * 0.17, 1.15],
            [q * 0.15, 1.19],
            [0, 1.19],
          ]),
          12,
          shape === 1 ? glaze : 2,
          shape === 1 ? bodyColor : shape === 2 ? 5654078 : 10385482,
          0.56,
        )
  }
  function runner(xPosition, height, depth, width, length) {
    let material = new THREE.MeshBasicMaterial({
        map: weave(THREE),
        toneMapped: false,
      }),
      cloth = new THREE.PlaneGeometry(width, length)
        .rotateX(-Math.PI / 2)
        .translate(xPosition, height, depth)
    add(cloth, material, "Indigo woven runner with embroidered butterflies")
  }
  function finish() {
    let geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3))
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
    geometry.setAttribute("sheen", new THREE.Float32BufferAttribute(sheen, 1))
    geometry.setIndex(indices)
    let ceramics = new THREE.ShaderMaterial({
      vertexColors: true,
      toneMapped: false,
      uniforms: {
        uRainMaterials: getRainAtlas(THREE),
        pigments: {
          value: makeGlazes(THREE),
        },
      },
      vertexShader: `
        attribute float sheen;
        varying vec2 tex;
        varying vec3 surface, normalW, pigment;
        varying float polish;
        void main() {
          vec4 point=modelMatrix*vec4(position,1.);
          surface=point.xyz; normalW=mat3(modelMatrix)*normal;
          pigment=color; polish=sheen; tex=uv;
          gl_Position=projectionMatrix*viewMatrix*point;
        }`,
      fragmentShader: pavilionLighting + `
        uniform sampler2D pigments;
        varying vec2 tex;
        varying vec3 surface,normalW,pigment;
        varying float polish;
        void main(){
          vec3 N=normalize(normalW), V=normalize(cameraPosition-surface);
          vec3 base=texture2D(pigments,tex).rgb*pigment;
          float jade=step(.5,tex.x)*(1.-step(.5,tex.y));
          vec3 crackle=pavilionSwatch(uRainMaterials,vec2(0.,.5),tex*vec2(3.8,3.1));
          float mineral=dot(crackle,vec3(.24,.58,.18));
          // Crackle darkens the clay under the clear coat. The gloss above stays continuous.
          base*=mix(vec3(1.),clamp((crackle+vec3(.16))/vec3(.78,.86,.79),vec3(.57),vec3(1.26)),.67*jade);
          float contact=.75+.25*smoothstep(-.75,.21,N.y);
          vec3 diffuse=base*pavilionDiffuse(surface,N)*contact;
          float rough=clamp(.47-.32*polish+.058*jade*(1.-mineral),.115,.49);
          float edge=pow(1.-clamp(dot(N,V),0.,1.),4.0);
          vec3 coat=pavilionProbe(surface,reflect(-V,N),rough)*polish*(.104+.64*edge);
          gl_FragColor=vec4(diffuse+coat,1.);
          #include <colorspace_fragment>
        }`,
    })
    add(geometry, ceramics, "Wheel-thrown tea service and glazed caddies")
  }
  return {
    cup: cup,
    pot: pot,
    jar: jar,
    runner: runner,
    finish: finish,
  }
}
