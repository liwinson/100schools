var lakePainting = "./rain-lake.webp"
var horizonRadius = 48,
  waterLevel = -0.365,
  horizonHeight = 26,
  horizonUV = 0.178,
  tau = Math.PI * 2
export function buildGarden(THREE, scene, add, shore) {
  scene.background = new THREE.Color(0x54647a)
  let fallback = new THREE.DataTexture(new Uint8Array([78, 99, 123, 255]), 1, 1)
  fallback.colorSpace = THREE.SRGBColorSpace
  fallback.needsUpdate = true
  let texture = {
      value: fallback,
    },
    sky = new THREE.MeshBasicMaterial({
      map: fallback,
      side: THREE.BackSide,
      toneMapped: false,
    }),
    dome = new THREE.CylinderGeometry(
      horizonRadius,
      horizonRadius,
      horizonHeight - waterLevel,
      120,
      1,
      true,
    )
  dome.translate(0, (horizonHeight + waterLevel) / 2, 0)
  let uv = dome.attributes.uv
  for (let h = 0; h < uv.count; h++)
    uv.setXY(h, uv.getX(h) * 2 + 0.12, horizonUV + (1 - horizonUV) * uv.getY(h))
  sky.onBeforeCompile = (h) => {
    h.fragmentShader = h.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
 diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.089,.127,.195),smoothstep(.91,1.,vMapUv.y));`,
    )
  }
  add(dome, sky, "Painted Jiangnan lakeshore")
  let lake = new THREE.MeshBasicMaterial({
    toneMapped: false,
  })
  lake.onBeforeCompile = (h) => {
    h.uniforms.gardenPainting = texture
    h.vertexShader =
      `varying vec3 lakePosition;
` +
      h.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 lakePosition = (modelMatrix * vec4(position,1.)).xyz;`,
      )
    h.fragmentShader =
      `uniform sampler2D gardenPainting; varying vec3 lakePosition;
` + h.fragmentShader.replace("#include <color_fragment>", reflectionShader)
  }
  let water = new THREE.CircleGeometry(horizonRadius + 0.1, 128).rotateX(-Math.PI / 2)
  water.translate(0, waterLevel - 0.002, 0)
  add(water, lake, "Jade lake")
  typeof document !== "undefined" &&
    new THREE.TextureLoader().load(lakePainting, (h) => {
      h.colorSpace = THREE.SRGBColorSpace
      h.wrapS = THREE.MirroredRepeatWrapping
      h.anisotropy = 2
      sky.map = h
      texture.value = h
      fallback.dispose()
      scene.dispatchEvent({
        type: "artready",
        asset: "garden",
      })
    })
  buildShore(THREE, shore)
}
var reflectionShader = `
    #include <color_fragment>
    vec3 eyeRay = normalize(lakePosition-cameraPosition);
    vec2 site = lakePosition.xz;
    // Small wind ripples break the reflections without a second render pass.
    float ripple = sin(site.x * 4.4 + site.y * 8.0 + sin(site.x*1.7)) * .0065
                 + sin(site.x * 2.8 - site.y * 12.4) * .0031;
    float crosswind = sin(site.y * 5.3 - site.x * 1.6) * .0041;
    vec3 ray = reflect(eyeRay, normalize(vec3(ripple,1.,crosswind)));
    float a = max(dot(ray.xz,ray.xz), .0001);
    float b = dot(site,ray.xz);
    float stride = (sqrt(max(0.,b*b + a*(48.*48. - dot(site,site))))-b)/a;
    vec3 farShore = lakePosition + ray*stride;
    float longitude = atan(farShore.x,farShore.z)/6.2831853;
    float latitude = clamp(0.178 + max(0.,farShore.y+0.365) * 0.03119, 0., .995);
    vec3 hills = texture2D(gardenPainting,vec2(longitude*2.+0.12,latitude)).rgb;
    float fresnel = pow(1.-clamp(-eyeRay.y,0.,1.),2.);
    diffuseColor.rgb = mix(vec3(.030,.074,.087), hills*vec3(.91,.95,1.), .36 + .59*fresnel);
`
function buildShore(THREE, batch) {
  let seed = 34079,
    random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    pick = (x) => x[Math.floor(random() * x.length)],
    tint = new THREE.Color(),
    vector = (x, g, p) => new THREE.Vector3(x, g, p),
    vertex = (x, g, p = 1) => {
      let M = batch.v.length / 3
      tint.setHex(g)
      batch.v.push(x.x, x.y, x.z)
      batch.c.push(tint.r * p, tint.g * p, tint.b * p)
      return M
    },
    face = (x, g, p) => batch.i.push(x, g, p, p, g, x)
  function leaf(x, g, p, M) {
    let S = g.clone().sub(x),
      y = vector(-S.z, 0, S.x).normalize().multiplyScalar(p),
      v = x.clone().lerp(g, 0.43),
      A = vertex(v.clone().add(y), M, 0.8),
      w = vertex(v.clone().sub(y), M, 1.08),
      R = vertex(v.clone().add(vector(0, p * 0.45, 0)), M, 1.15),
      T = vertex(x, M, 0.61),
      b = vertex(g, M, 0.92)
    face(T, A, R)
    face(T, R, w)
    face(A, b, R)
    face(R, b, w)
  }
  function twig(x, g, p, M, S) {
    let y = g.clone().sub(x).normalize(),
      v = vector(0, 0, 1).cross(y).normalize(),
      A = y.clone().cross(v),
      w = batch.v.length / 3
    for (let R = 0; R < 6; R++) {
      let T = (tau * R) / 6,
        b = v.clone().multiplyScalar(Math.cos(T)).addScaledVector(A, Math.sin(T)),
        I = 0.85 + 0.21 * b.y - 0.12 * b.x
      vertex(x.clone().addScaledVector(b, p), S, I)
      vertex(g.clone().addScaledVector(b, M), S, I)
    }
    for (let R = 0; R < 6; R++) {
      let T = w + R * 2,
        b = w + ((R + 1) % 6) * 2
      batch.i.push(T, b, T + 1, b, b + 1, T + 1)
    }
  }
  function stone(x, g, p, M) {
    let S = random() * tau,
      y = pick([9600870, 9208177, 8945773, 7831156]),
      v = pick([7830862, 7634001, 8947539]),
      A = 8,
      w = batch.v.length / 3
    for (let T = 0; T < A; T++) {
      let b = S + (tau * T) / A,
        I = p * (0.83 + 0.27 * random()),
        C = I * Math.cos(b),
        L = I * 0.79 * Math.sin(b)
      vertex(vector(x + C * 0.77, waterLevel - 0.07, g + L * 0.8), 6054745, 0.83)
      vertex(
        vector(x + C, waterLevel + M * (0.22 + 0.27 * random()), g + L),
        y,
        0.88 + 0.13 * Math.sin(b),
      )
      vertex(
        vector(x + C * 0.69, waterLevel + M * (0.77 + 0.15 * random()), g + L * 0.69),
        random() < 0.64 ? v : y,
        1.05,
      )
    }
    let R = vertex(vector(x - p * 0.08, waterLevel + M, g + p * 0.12), v, 1.04)
    for (let T = 0; T < A; T++) {
      let b = w + T * 3,
        I = w + ((T + 1) % A) * 3
      for (let C = 0; C < 2; C++) batch.i.push(b + C, b + C + 1, I + C, I + C, b + C + 1, I + C + 1)
      batch.i.push(b + 2, R, I + 2)
    }
  }
  function blossom(x, g, p) {
    let M = p ? 16308939 : pick([15246770, 15384519, 13142433])
    for (let S = 0; S < 5; S++) {
      let y = (tau * S) / 5 + 0.08,
        v = Math.cos(y),
        A = Math.sin(y),
        w = x.clone().add(vector(v * g, g * 0.38, A * g))
      leaf(x, w, g * 0.35, M)
    }
  }
  function lilies(x, g) {
    for (let p = 0; p < 19; p++) {
      let M = random() * tau,
        S = random() * 2.6,
        y = 0.08 + random() * 0.14,
        v = vector(x + Math.sin(M) * S, waterLevel + 0.006 + random() * 0.006, g + Math.cos(M) * S),
        A = pick([6717517, 7442264, 9345893, 6388822]),
        w = vertex(v, A, 0.72),
        R = random() * tau,
        T = []
      for (let b = 0; b <= 10; b++) {
        let I = R + (tau * b) / 10.7
        T.push(
          vertex(
            v.clone().add(vector(y * Math.sin(I), 0.007 + 0.01 * random(), y * Math.cos(I))),
            A,
            1.02,
          ),
        )
      }
      for (let b = 0; b < 10; b++) batch.i.push(w, T[b], T[b + 1])
      p % 8 === 0 && blossom(v.clone().add(vector(0, 0.052, 0)), 0.077, false)
    }
  }
  function tree(x, g, p, M) {
    let S = vector(x, waterLevel + 0.22, g),
      y = S.clone().add(vector(0.17 * p, 1.26 * p, -0.18 * p))
    twig(S, y, 0.17 * p, 0.1 * p, 7427650)
    for (let v = 0; v < 6; v++) {
      let A = (tau * v) / 6 + 0.34 * random(),
        w = (0.53 + 0.51 * random()) * p,
        R = y.clone().add(vector(w * Math.sin(A), (0.29 + 0.32 * random()) * p, w * Math.cos(A)))
      twig(y, R, 0.077 * p, 0.041 * p, 7428933)
      for (let T = 0; T < 4; T++) {
        let b = A + (T - 1.5) * 0.46,
          I = R.clone().add(
            vector(0.56 * p * Math.sin(b), (0.15 + 0.35 * random()) * p, 0.56 * p * Math.cos(b)),
          )
        twig(R, I, 0.036 * p, 0.011 * p, 8545868)
        for (let C = 0; C < 7; C++) {
          let L = I.clone().lerp(R, random() * 0.86),
            V = random() * tau,
            z = (0.13 + 0.18 * random()) * p,
            W = L.clone().add(vector(z * Math.sin(V), -(0.07 + random() * 0.12) * p, z * Math.cos(V)))
          leaf(L, W, z * 0.245, pick([6648908, 8557659, 9279585, 10725224, 5663571]))
          M && C % 3 === 0 && blossom(W, (0.042 + 0.025 * random()) * p, random() < 0.27)
        }
      }
    }
  }
  for (let [x, g, p] of [
    [-9.5, 1.2, 1.5],
    [9.2, -2.9, 1.4],
    [-6.9, 11.15, 0.75],
    [6.9, 12.15, 0.9],
    [-5.5, 13.3, 0.74],
  ]) {
    stone(x, g, 1.23 * p, 0.91 * p)
    for (let M = 0; M < 9; M++) {
      let S = random() * tau,
        y = p * (0.41 + random() * 1.5)
      stone(
        x + Math.sin(S) * y,
        g + Math.cos(S) * y,
        (0.28 + 0.59 * random()) * p,
        (0.19 + 0.38 * random()) * p,
      )
    }
  }
  tree(-9.45, 1.2, 1.62, true)
  tree(9.2, -2.9, 1.56, true)
  tree(-6.9, 11.15, 1.22, false)
  for (let [x, g] of [
    [-8.2, -1.7],
    [8.05, 1.8],
    [2.9, 12.95],
    [-5.1, 10.9],
  ])
    lilies(x, g)
}
