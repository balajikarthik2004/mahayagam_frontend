import * as THREE from 'three'
import { smooth } from '../core/math'

/** The trishul and its damaru, built once in design units: y = 0 is the top edge of the card it stands behind. */
export function createTrishulModel(R: THREE.WebGLRenderer, scene: THREE.Scene) {
  {
    // what the gold reflects: a dark blue night, a tall warm lamp on the left, a thin one in front, moonlight on the right
    const e = new THREE.Scene(),
      add = (g: THREE.BufferGeometry, c: string, m: number, x: number, y: number, z: number) => {
        const o = new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(c).multiplyScalar(m),
            side: THREE.DoubleSide,
          }),
        )
        o.position.set(x, y, z)
        o.lookAt(0, 0, 0)
        e.add(o)
      }
    add(new THREE.SphereGeometry(40, 16, 12), '#1a2038', 1, 0, 0, 0)
    add(new THREE.PlaneGeometry(9, 26), '#ffdca0', 9, -17, 8, 9)
    add(new THREE.PlaneGeometry(3, 24), '#ffe9bf', 5, 7, 5, 22)
    add(new THREE.PlaneGeometry(9, 22), '#7fa4ff', 4.5, 20, 3, 2)
    add(new THREE.PlaneGeometry(26, 9), '#ffcf8a', 3, 0, 22, 6)
    add(new THREE.PlaneGeometry(26, 14), '#7a4318', 1.4, 0, -20, 8)
    const pm = new THREE.PMREMGenerator(R)
    scene.environment = pm.fromScene(e, 0.025).texture
    pm.dispose()
  }
  const key = new THREE.DirectionalLight('#ffe2b0', 0.9)
  key.position.set(-300, 500, 600)
  scene.add(key)
  const mat = (
    color: string,
    metalness: number,
    roughness: number,
    o?: THREE.MeshStandardMaterialParameters,
  ) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...o })
  const gold = mat('#e9b24e', 1, 0.27),
    goldD = mat('#b87a2a', 1, 0.4),
    wood = mat('#5a1f14', 0.1, 0.42),
    skin = mat('#f1e2c2', 0, 0.75),
    cloth = mat('#c4161c', 0, 0.6, { side: THREE.DoubleSide }),
    cord = mat('#f0d9a4', 0, 0.8)
  const all = new THREE.Group()
  scene.add(all)
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = all) => {
    const o = new THREE.Mesh(g, m)
    to.add(o)
    return o
  }

  // a forged blade: a diamond section swept along a curve, crisp along its ridge and edges
  function blade(pts: number[][], half: number[], thick: number[], n = 56) {
    const c = new THREE.CatmullRomCurve3(
        pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
        false,
        'centripetal',
      ),
      P: number[] = [],
      I: number[] = []
    const at = (a: number[], t: number) => {
      const f = t * (a.length - 1),
        i = Math.min(a.length - 2, Math.floor(f)),
        g = smooth(f - i)
      return a[i] + (a[i + 1] - a[i]) * g
    }
    const ring: number[][][] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        p = c.getPointAt(t),
        d = c.getTangentAt(t),
        w = at(half, t),
        h = at(thick, t)
      ring.push([
        [p.x - d.y * w, p.y + d.x * w, 0],
        [p.x, p.y, h],
        [p.x + d.y * w, p.y - d.x * w, 0],
        [p.x, p.y, -h],
      ])
    }
    for (let s = 0; s < 4; s++) {
      const b = P.length / 3
      for (const r of ring) P.push(...r[s], ...r[(s + 1) % 4])
      for (let i = 0; i < n; i++) {
        const a = b + i * 2
        I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
    g.setIndex(I)
    g.computeVertexNormals()
    return g
  }
  const dbl = gold.clone()
  dbl.side = THREE.DoubleSide
  mesh(
    blade(
      [
        [0, 138],
        [0, 190],
        [0, 250],
        [0, 312],
      ],
      [6, 6.5, 17, 12, 0.2],
      [6, 6, 11, 8, 0.2],
    ),
    dbl,
  )
  for (const s of [-1, 1])
    mesh(
      blade(
        [
          [0, 140],
          [34 * s, 137],
          [70 * s, 160],
          [76 * s, 200],
          [66 * s, 236],
          [84 * s, 284],
        ],
        [7, 7, 7.5, 8, 14, 0.2],
        [7, 6.5, 6.5, 7, 9, 0.2],
      ),
      dbl,
    )
  const lathe = (pts: number[][], seg = 40) =>
    new THREE.LatheGeometry(
      pts.map(([r, y]) => new THREE.Vector2(r, y)),
      seg,
    )
  mesh(
    lathe([
      [5.2, -330],
      [5.2, 88],
      [8, 90],
      [9, 93],
      [8, 96],
      [5.6, 98],
      [5.6, 104],
      [10, 107],
      [13.5, 114],
      [10, 121],
      [6.4, 124],
      [6.4, 127],
      [11, 130],
      [12, 134],
      [10, 139],
      [12.5, 146],
      [9, 153],
      [6, 157],
    ]),
    gold,
  )
  for (const y of [22, 14, -18]) {
    const o = mesh(new THREE.TorusGeometry(6.2, 1.8, 10, 32), goldD)
    o.rotation.x = Math.PI / 2
    o.position.y = y
  }

  // the damaru: an hourglass of dark wood, a skin at each end, laced with cord, a gold band and red cloth at the waist
  const drum = new THREE.Group(),
    body = new THREE.Group()
  drum.position.set(0, 58, 0)
  all.add(drum)
  drum.add(body)
  body.position.z = 17
  body.rotation.set(0.34, 0, 1.18)
  mesh(
    lathe(
      [
        [26, -33],
        [25.5, -29],
        [19, -15],
        [11.5, -4],
        [10.5, 0],
        [11.5, 4],
        [19, 15],
        [25.5, 29],
        [26, 33],
      ],
      48,
    ),
    wood,
    body,
  )
  for (const s of [-1, 1]) {
    const sk = mesh(new THREE.CircleGeometry(25, 48), skin, body)
    sk.position.y = 33.4 * s
    sk.rotation.x = (-Math.PI / 2) * s
    const rim = mesh(new THREE.TorusGeometry(26, 2.4, 12, 56), gold, body)
    rim.position.y = 32 * s
    rim.rotation.x = Math.PI / 2
  }
  const yUp = new THREE.Vector3(0, 1, 0)
  const rod = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    r: number,
    m: THREE.Material,
    to: THREE.Object3D,
  ) => {
    const d = b.clone().sub(a),
      o = mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), m, to)
    o.position.copy(a).addScaledVector(d, 0.5)
    o.quaternion.setFromUnitVectors(yUp, d.normalize())
    return o
  }
  for (let i = 0; i < 14; i++)
    for (const s of [-1, 1]) {
      const a = (i / 14) * Math.PI * 2,
        b = a + Math.PI / 14
      rod(
        new THREE.Vector3(Math.cos(a) * 26.6, 30 * s, Math.sin(a) * 26.6),
        new THREE.Vector3(Math.cos(b) * 12.4, 2 * s, Math.sin(b) * 12.4),
        0.75,
        cord,
        body,
      )
    }
  mesh(new THREE.CylinderGeometry(13.2, 13.2, 8, 40), cloth, body)
  for (const y of [-4.4, 4.4]) {
    const o = mesh(new THREE.TorusGeometry(13.2, 1.2, 8, 40), gold, body)
    o.position.y = y
    o.rotation.x = Math.PI / 2
  }
  // its two strings, each with a bead that strikes the skin
  const strings = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(6 * s, 48, 31)
    all.add(g)
    drum.attach(g)
    rod(new THREE.Vector3(), new THREE.Vector3(0, -34, 0), 0.8, cord, g)
    mesh(new THREE.SphereGeometry(4.2, 20, 14), gold, g).position.y = -37
    return g
  })
  // the tails of the red cloth it is tied with
  const tails = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(3 * s, 44, 7)
    all.add(g)
    mesh(
      blade(
        [
          [0, 0],
          [12 * s, -14],
          [12 * s, -36],
          [21 * s, -58 - 8 * s],
        ],
        [2.5, 5, 6.5, 7.5],
        [1.2, 1.2, 1, 0.6],
        24,
      ),
      cloth,
      g,
    )
    return g
  })
  return { all, drum, strings, tails }
}
