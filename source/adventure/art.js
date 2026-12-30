// Shared 3D toolkit: materials, primitives, painted textures, sky, sea and vegetation. All original, built in code.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const P = Math.PI, Q = P * 2
export const quality = { low: false, flat: false }

const mats = new Map()
export function mat(color, options) {
  const o = options || {}
  const key = color + '|' + JSON.stringify([o.rough, o.metal, o.glow, o.opacity, o.flat, o.side, o.tex, o.vertex])
  let m = mats.get(key)
  if (!m) {
    m = new T.MeshStandardMaterial({ color, roughness: o.rough ?? 0.62, metalness: o.metal ?? 0.04, flatShading: !!o.flat, vertexColors: !!o.vertex })
    if (o.glow) { m.emissive.setHex(color); m.emissiveIntensity = o.glow }
    if (o.opacity != null) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false }
    if (o.side) m.side = o.side
    if (o.tex) { m.map = o.tex.map; if (o.tex.bump) { m.bumpMap = o.tex.bump; m.bumpScale = o.tex.strength ?? 0.6 } }
    m.userData.shared = true
    mats.set(key, m)
  }
  return m
}

export function add(parent, geo, color, x = 0, y = 0, z = 0, o) {
  const m = new T.Mesh(geo, color.isMaterial ? color : mat(color, o))
  m.position.set(x, y, z)
  m.castShadow = !(o?.opacity != null)
  m.receiveShadow = true
  parent.add(m)
  return m
}
export function node(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
const seg = (hi, lo) => (quality.low || quality.flat ? lo : hi)
export const box = (p, x, y, z, w, h, d, c, o) => add(p, new T.BoxGeometry(w, h, d), c, x, y, z, o)
export const rbox = (p, x, y, z, w, h, d, c, r = 0.08, o) =>
  add(p, quality.flat ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, seg(Math.max(w, h, d) > 1 ? 3 : 2, 1), Math.min(r, w / 2.1, h / 2.1, d / 2.1)), c, x, y, z, o)
export const cyl = (p, x, y, z, rt, rb, h, c, o, n) => add(p, new T.CylinderGeometry(rt, rb, h, n || (Math.max(rt, rb) < 0.08 ? 8 : seg(Math.max(rt, rb) < 0.25 ? 14 : 24, 10))), c, x, y, z, o)
// A disc facing the camera (axis along z).
export function disc(p, x, y, z, r, h, c, o, n) {
  const g = new T.CylinderGeometry(r, r, h, n || seg(r < 0.12 ? 14 : r < 0.3 ? 24 : 40, r < 0.12 ? 8 : 16))
  g.rotateX(P / 2)
  return add(p, g, c, x, y, z, o)
}
// Small things get fewer triangles: nobody can tell, and phones draw far less.
const round = size => {
  const [w, h] = size < 0.07 ? [8, 6] : size < 0.18 ? [12, 9] : size < 0.6 ? [18, 13] : [26, 18]
  return quality.low || quality.flat ? [Math.ceil(w * 0.55), Math.ceil(h * 0.55)] : [w, h]
}
export const sph = (p, x, y, z, r, c, o) => add(p, new T.SphereGeometry(r, ...round(r)), c, x, y, z, o)
export function egg(p, x, y, z, w, h, d, c, o) {
  const m = add(p, new T.SphereGeometry(1, ...round(Math.max(w, h, d))), c, x, y, z, o)
  m.scale.set(w, h, d)
  return m
}
export const cone = (p, x, y, z, r, h, c, o, n) => add(p, new T.ConeGeometry(r, h, n || seg(20, 8)), c, x, y, z, o)
export const torus = (p, x, y, z, r, t, c, o, arc = Q) => add(p, new T.TorusGeometry(r, t, seg(t < 0.06 ? 6 : 12, 5), seg(r < 0.4 ? 24 : r < 1.2 ? 40 : 56, 18), arc), c, x, y, z, o)
export const capsule = (p, x, y, z, r, len, c, o) => add(p, new T.CapsuleGeometry(r, len, seg(r < 0.12 ? 3 : 6, 2), seg(r < 0.12 ? 10 : 16, 8)), c, x, y, z, o)
export function tube(p, pts, r, c, o, closed = false) {
  const curve = new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a)), closed, 'catmullrom', 0.3)
  return add(p, new T.TubeGeometry(curve, seg(96, 32), r, seg(10, 5), closed), c, 0, 0, 0, o)
}
// A bar between two points; call .set() to move its ends.
export function strut(p, a, b, w, c, o) {
  const m = rbox(p, 0, 0, 0, 1, w, w, c, w / 2.4, o)
  const va = new T.Vector3(), vb = new T.Vector3(), dir = new T.Vector3(), X = new T.Vector3(1, 0, 0)
  m.set = (from, to) => {
    va.set(...from); vb.set(...to); dir.subVectors(vb, va)
    const len = dir.length() || 0.001
    m.position.addVectors(va, vb).multiplyScalar(0.5)
    m.scale.x = len
    m.quaternion.setFromUnitVectors(X, dir.normalize())
  }
  m.set(a, b)
  m.userData.dynamic = true
  return m
}

export function dispose(root) {
  root.traverse(o => {
    o.geometry?.dispose()
    if (o.material && !o.material.userData?.shared) o.material.dispose()
  })
  root.clear()
}

// Merge every still mesh under `group` into one mesh per material, so a detailed island costs few draw calls.
export function bake(group) {
  if (quality.flat) return group
  group.updateMatrixWorld(true)
  const inverse = group.matrixWorld.clone().invert()
  const bins = new Map(), used = []
  const walk = o => {
    if (o.userData.dynamic) return
    if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) {
      let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld))
      for (const name of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(name)) geo.deleteAttribute(name)
      geo.morphAttributes = {}
      const key = o.material.uuid + (geo.attributes.color ? 'c' : '') + (geo.attributes.uv ? 'u' : '')
      if (!bins.has(key)) bins.set(key, { material: o.material, list: [] })
      bins.get(key).list.push(geo)
      used.push(o)
    }
    o.children.forEach(walk)
  }
  group.children.forEach(walk)
  for (const o of used) { o.geometry.dispose(); o.removeFromParent() }
  for (const { material, list } of bins.values()) {
    const merged = mergeGeometries(list, false)
    list.forEach(g => g.dispose())
    if (!merged) continue
    const m = new T.Mesh(merged, material)
    m.castShadow = m.receiveShadow = true
    group.add(m)
  }
  return group
}

export function rng(seed) {
  let s = (seed * 9301 + 49297) % 233280
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}

// ---------- painted textures ----------
const textures = new Map()
export function texture(kind) {
  if (textures.has(kind)) return textures.get(kind)
  const c = document.createElement('canvas'), n = 256
  c.width = c.height = n
  const x = c.getContext('2d'), r = rng(kind.length * 17 + 3)
  x.fillStyle = '#fff'; x.fillRect(0, 0, n, n)
  if (kind === 'wood') {
    for (let i = 0; i < 90; i++) {
      x.strokeStyle = `rgba(95,48,14,${0.07 + r() * 0.2})`; x.lineWidth = 1 + r() * 3
      const y = r() * n
      x.beginPath(); x.moveTo(0, y)
      x.bezierCurveTo(80, y + r() * 14 - 7, 170, y + r() * 14 - 7, n, y); x.stroke()
    }
    x.fillStyle = 'rgba(80,40,12,.35)'
    for (let i = 1; i < 4; i++) x.fillRect(0, i * 64, n, 2)
  } else if (kind === 'metal') {
    for (let i = 0; i < 700; i++) {
      x.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '70,90,105'},${r() * 0.18})`
      x.fillRect(r() * n, r() * n, 20 + r() * 60, 1)
    }
  } else if (kind === 'peg') {
    x.fillStyle = 'rgba(60,35,10,.34)'
    for (let i = 16; i < n; i += 32) for (let j = 16; j < n; j += 32) { x.beginPath(); x.arc(i, j, 4, 0, Q); x.fill() }
  } else if (kind === 'speckle') {
    for (let i = 0; i < 2600; i++) {
      x.fillStyle = `rgba(30,60,30,${r() * 0.16})`
      x.beginPath(); x.arc(r() * n, r() * n, 0.6 + r() * 2.2, 0, Q); x.fill()
    }
  }
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  const out = { map: t, bump: t, strength: kind === 'peg' ? 2 : 0.5 }
  textures.set(kind, out)
  return out
}

// A flat label drawn on a canvas, used for signs in the world.
export function label(text, { bg = '#fff8e6', fg = '#3a2a16', w = 256, h = 128, size = 46 } = {}) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const x = c.getContext('2d')
  x.fillStyle = bg; x.fillRect(0, 0, w, h)
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'
  let px = size
  do { x.font = `800 ${px}px system-ui, sans-serif`; px -= 2 } while (x.measureText(text).width > w - 20 && px > 14)
  x.fillText(text, w / 2, h / 2)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  const m = new T.MeshBasicMaterial({ map: t, toneMapped: false })
  return m
}

// ---------- sky, sea, clouds ----------
export function sky(scene, top, horizon, sunDir = [-0.4, 0.55, -0.7]) {
  scene.background = new T.Color(horizon)
  if (quality.flat) return null
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color(top) }, horizon: { value: new T.Color(horizon) }, sun: { value: new T.Vector3(...sunDir).normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top, horizon, sun; varying vec3 d;
      void main(){
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(horizon, top, pow(h, 0.55));
        float s = max(dot(normalize(d), sun), 0.0);
        c += vec3(1.0, 0.86, 0.55) * (pow(s, 600.0) * 1.2 + pow(s, 14.0) * 0.22);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(180, 32, 20), m)
  dome.userData.dynamic = true
  dome.frustumCulled = false
  dome.renderOrder = -1
  scene.add(dome)
  return dome
}

// Animated water with shallows and a foam line around each island (x, z, radius).
export function sea(scene, shores, { deep = 0x1b86c4, shallow = 0x62e0d2, y = -0.55, horizon = 0xcdeeff } = {}) {
  if (quality.flat) {
    const m = box(scene, 0, y - 0.5, 0, 90, 0.5, 90, deep)
    return { mesh: m, tick() {} }
  }
  const list = Array.from({ length: 16 }, (_, i) => new T.Vector3(...(shores[i] || [9999, 9999, 0])))
  const m = new T.ShaderMaterial({
    fog: false,
    uniforms: {
      time: { value: 0 }, deep: { value: new T.Color(deep) }, shallow: { value: new T.Color(shallow) },
      horizon: { value: new T.Color(horizon) }, shores: { value: list },
    },
    vertexShader: `uniform float time; varying vec3 w;
      void main(){
        vec4 p = modelMatrix * vec4(position, 1.0);
        p.y += sin(p.x * 0.9 + time * 1.3) * 0.045 + cos(p.z * 1.1 + time * 1.1) * 0.045;
        w = p.xyz;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `uniform float time; uniform vec3 deep, shallow, horizon; uniform vec3 shores[16]; varying vec3 w;
      void main(){
        float near = 99.0;
        for (int i = 0; i < 16; i++) near = min(near, length(w.xz - shores[i].xy) - shores[i].z);
        vec3 c = mix(shallow, deep, smoothstep(0.0, 3.4, near));
        float r = sin(w.x * 2.3 + time * 1.6 + sin(w.z * 1.7)) * sin(w.z * 2.6 - time * 1.2 + sin(w.x * 1.3));
        c += vec3(0.09) * smoothstep(0.55, 1.0, r);
        float foam = smoothstep(0.34, 0.02, near - 0.14 * sin(time * 1.7 + w.x * 3.0 + w.z * 2.0));
        float ring = smoothstep(0.09, 0.0, abs(near - 0.75 - 0.18 * sin(time + w.x + w.z)));
        c = mix(c, vec3(1.0), clamp(foam * 0.85 + ring * 0.28, 0.0, 1.0));
        float far = smoothstep(30.0, 110.0, length(w - cameraPosition));
        c = mix(c, horizon, far);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const geo = new T.PlaneGeometry(360, 360, quality.low ? 60 : 200, quality.low ? 60 : 200)
  geo.rotateX(-P / 2)
  const mesh = new T.Mesh(geo, m)
  mesh.position.y = y
  mesh.userData.dynamic = true
  scene.add(mesh)
  return { mesh, tick: t => (m.uniforms.time.value = t) }
}

export function cloud(parent, x, y, z, s, color = 0xffffff) {
  const g = node(parent, x, y, z)
  for (const [dx, dy, r] of [[0, 0, 1], [0.95, -0.12, 0.72], [-0.95, -0.15, 0.66], [0.35, 0.42, 0.68], [-0.4, 0.3, 0.55]])
    egg(g, dx, dy, 0, r, r * 0.66, r * 0.72, color, { rough: 1, glow: 0.34 }).castShadow = false
  g.scale.setScalar(s)
  return g
}

// ---------- vegetation and small props ----------
export function tree(parent, kind, x, y, z, s = 1, seed = 1) {
  const g = node(parent, x, y, z), r = rng(seed + 5)
  g.scale.setScalar(s)
  g.rotation.y = r() * Q
  const trunk = (h, rad = 0.09, c = 0x96603a) => cyl(g, 0, h / 2, 0, rad * 0.72, rad, h, c, null, 9)
  if (kind === 'palm') {
    let px = 0
    for (let i = 0; i < 7; i++) { const c = cyl(g, px, 0.14 + i * 0.25, 0, 0.085, 0.11, 0.3, i % 2 ? 0xa86c3f : 0xbf8350, null, 9); c.rotation.z = -i * 0.035; px += i * 0.012 }
    for (let i = 0; i < 8; i++) {
      const arm = node(g, px, 1.82, 0)
      arm.rotation.y = (i * Q) / 8
      const leaf = egg(arm, 0.45, -0.07, 0, 0.55, 0.045, 0.18, i % 2 ? 0x2f9d4c : 0x5cc24a)
      leaf.rotation.z = -0.32
    }
    for (let i = 0; i < 3; i++) sph(g, px + 0.11 * Math.cos(i * 2.1), 1.7, 0.11 * Math.sin(i * 2.1), 0.1, 0x8a5a2c)
  } else if (kind === 'pine' || kind === 'snowpine') {
    trunk(0.5)
    for (let i = 0; i < 3; i++) {
      cone(g, 0, 0.66 + i * 0.36, 0, 0.55 - i * 0.12, 0.6, [0x1d7a58, 0x2b9a63, 0x57b95f][i], { flat: true }, 9)
      if (kind === 'snowpine') cone(g, 0, 0.81 + i * 0.36, 0, 0.36 - i * 0.08, 0.32, 0xf4fbff, { flat: true }, 9)
    }
  } else if (kind === 'round' || kind === 'autumn' || kind === 'blossom') {
    trunk(0.8)
    const cols = kind === 'autumn' ? [0xf08a24, 0xe9542f, 0xf6b93b] : kind === 'blossom' ? [0xff9dbc, 0xffc2d6, 0xf77fa6] : [0x3fa94f, 0x62c24c, 0x2f8f4a]
    for (let i = 0; i < 5; i++) sph(g, (r() - 0.5) * 0.6, 1.0 + r() * 0.45, (r() - 0.5) * 0.6, 0.3 + r() * 0.16, cols[i % 3])
  } else if (kind === 'bamboo') {
    for (let k = 0; k < 4; k++) {
      const bx = (r() - 0.5) * 0.5, bz = (r() - 0.5) * 0.5, h = 1.4 + r()
      for (let i = 0; i < h / 0.34; i++) cyl(g, bx, 0.17 + i * 0.34, bz, 0.045, 0.05, 0.32, i % 2 ? 0x74b63c : 0x8fcb4a, null, 8)
      for (let i = 0; i < 4; i++) { const l = egg(g, bx + 0.2 * Math.cos(i * 1.7), h - i * 0.17, bz + 0.2 * Math.sin(i * 1.7), 0.22, 0.025, 0.06, 0x4f9d35); l.rotation.y = -i * 1.7; l.rotation.z = -0.35 }
    }
  } else if (kind === 'fern') {
    for (let i = 0; i < 9; i++) {
      const arm = node(g, 0, 0.05, 0)
      arm.rotation.y = (i * Q) / 9
      const leaf = egg(arm, 0.3, 0.26, 0, 0.42, 0.04, 0.11, i % 2 ? 0x1e8a4b : 0x44b552)
      leaf.rotation.z = 0.62
    }
  } else if (kind === 'lolly') {
    trunk(1.1, 0.05, 0xfff5e6)
    const col = [0xff6f9f, 0x58d1c9, 0xffc43d, 0x9a78f0][Math.floor(r() * 4)]
    disc(g, 0, 1.4, 0, 0.43, 0.16, col)
    torus(g, 0, 1.4, 0.09, 0.27, 0.05, 0xffffff)
    torus(g, 0, 1.4, 0.09, 0.1, 0.045, 0xffffff)
  } else if (kind === 'cactus') {
    capsule(g, 0, 0.55, 0, 0.16, 0.75, 0x3e9b5b)
    capsule(g, 0.3, 0.65, 0, 0.09, 0.3, 0x3e9b5b)
    capsule(g, -0.3, 0.5, 0, 0.09, 0.22, 0x3e9b5b)
    box(g, 0.16, 0.45, 0, 0.3, 0.12, 0.12, 0x3e9b5b)
    box(g, -0.16, 0.34, 0, 0.3, 0.12, 0.12, 0x3e9b5b)
  } else if (kind === 'crystal') {
    for (let i = 0; i < 4; i++) {
      const c = cone(g, (r() - 0.5) * 0.45, 0.35 + r() * 0.2, (r() - 0.5) * 0.45, 0.16, 0.8 + r() * 0.6, [0x8fe8ff, 0xc6a4ff, 0x7fb4ff][i % 3], { glow: 0.45, rough: 0.2, flat: true }, 5)
      c.rotation.z = (r() - 0.5) * 0.5
    }
  }
  return g
}

export function rock(parent, x, y, z, s, color = 0x9aa4ab, seed = 2) {
  const g = new T.DodecahedronGeometry(s, 0), r = rng(seed)
  const m = add(parent, g, color, x, y + s * 0.35, z, { flat: true, rough: 0.95 })
  m.rotation.set(r() * 3, r() * 3, r() * 3)
  m.scale.y = 0.68
  return m
}

export function flower(parent, x, y, z, color) {
  cyl(parent, x, y + 0.09, z, 0.012, 0.012, 0.18, 0x3c9348, null, 5)
  for (let i = 0; i < 5; i++) egg(parent, x + 0.055 * Math.cos((i * Q) / 5), y + 0.19, z + 0.055 * Math.sin((i * Q) / 5), 0.045, 0.022, 0.045, color)
  sph(parent, x, y + 0.2, z, 0.032, 0xffd23f)
}

// Grass tufts as one instanced mesh.
export function grass(parent, points, color = 0x55b24a) {
  if (quality.flat || quality.low || !points.length) return
  const blade = new T.ConeGeometry(0.028, 0.2, 4)
  blade.translate(0, 0.1, 0)
  const inst = new T.InstancedMesh(blade, mat(color, { rough: 0.9 }), points.length * 3)
  const o = new T.Object3D(), r = rng(points.length)
  points.forEach(([x, y, z], i) => {
    for (let k = 0; k < 3; k++) {
      o.position.set(x + (r() - 0.5) * 0.12, y, z + (r() - 0.5) * 0.12)
      o.rotation.set((r() - 0.5) * 0.7, r() * Q, (r() - 0.5) * 0.7)
      o.scale.setScalar(0.7 + r() * 0.8)
      o.updateMatrix()
      inst.setMatrixAt(i * 3 + k, o.matrix)
    }
  })
  inst.receiveShadow = true
  inst.userData.dynamic = true
  parent.add(inst)
}

export function star(parent, x, y, z, size, color, depth = 0.08, o) {
  const s = new T.Shape()
  for (let j = 0; j < 10; j++) {
    const a = P / 2 + (j * P) / 5, r = size * (j % 2 ? 0.5 : 1)
    s[j ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a))
  }
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !quality.flat, bevelSize: size * 0.07, bevelThickness: 0.03, bevelSegments: 2 })
  g.translate(0, 0, -depth / 2)
  return add(parent, g, color, x, y, z, o)
}

export function lamps(scene, { sky: s = 0xdff1ff, ground = 0xe2c79c, sun = 0xfff0d2, dir = [-6, 10, 6], power = 2.1, fill = 1.0, area = 12 } = {}) {
  const hemi = new T.HemisphereLight(s, ground, fill)
  const key = new T.DirectionalLight(sun, power)
  key.position.set(...dir)
  if (!quality.flat && !quality.low) {
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    Object.assign(key.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.5, far: 50 })
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.03
    key.shadow.radius = 3
  }
  const rim = new T.DirectionalLight(0xbfe4ff, 0.7)
  rim.position.set(5, 4, -6)
  scene.add(hemi, key, key.target, rim)
  return { hemi, key, rim }
}
