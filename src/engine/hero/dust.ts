import * as THREE from 'three'
import type { Runtime } from '../core/runtime'
import { compileAhead } from '../core/shaders'

/** Ash and starlight in front of the shot. */
export function createDust(
  { scope, res, onQuality, pointer, reducedMotion: RM }: Runtime,
  canvas: HTMLCanvasElement,
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  const pr = res(1.25)
  renderer.setPixelRatio(pr)
  renderer.setSize(innerWidth, innerHeight, false)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 60)
  cam.position.set(0, 0, 6)

  const COUNT = innerWidth < 720 ? 1100 : 2600
  const pos = new Float32Array(COUNT * 3),
    col = new Float32Array(COUNT * 3),
    size = new Float32Array(COUNT),
    seed = new Float32Array(COUNT)
  const pale = new THREE.Color('#dbe7ff'),
    blue = new THREE.Color('#7aa9ff'),
    ember = new THREE.Color('#ffa56c')
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 7.5
    pos[i * 3 + 1] = (Math.random() * 2 - 1) * 5
    pos[i * 3 + 2] = -9 + Math.random() * 12
    const r = Math.random(),
      c = r < 0.03 ? ember : r < 0.14 ? blue : pale
    col.set([c.r, c.g, c.b], i * 3)
    size[i] =
      Math.random() < 0.04 ? 3 + Math.random() * 3 : 0.45 + Math.random() * Math.random() * 1.6
    seed[i] = Math.random()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPR: { value: pr },
    uSize: { value: 46 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uAspect: { value: innerWidth / innerHeight },
    uStill: { value: RM ? 1 : 0 },
  }
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uScroll, uPR, uSize, uAspect, uStill;
      uniform vec2 uMouse;
      attribute vec3 aColor; attribute float aSize, aSeed;
      varying vec3 vColor; varying float vAlpha;
      void main(){
        vec3 p = position;
        float t = uTime * (1.0 - uStill);
        p.y = mod(p.y + t * (0.05 + aSeed * 0.09) + 5.0, 10.0) - 5.0;       // ash rising slowly
        p.x += sin(t * 0.22 + aSeed * 31.0 + p.y * 0.6) * 0.28;
        p.z = mod(p.z - uScroll * 9.0 + 9.0, 12.0) - 9.0;                   // recedes as the camera pulls back
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mv;
        vec2 ndc = clip.xy / clip.w;
        vec2 d = ndc - uMouse; d.x *= uAspect;
        float f = smoothstep(0.42, 0.0, length(d));
        ndc += normalize(d + 1e-5) * f * f * 0.13 / vec2(uAspect, 1.0);         // parts around the cursor
        clip.xy = ndc * clip.w;
        gl_Position = clip;
        gl_PointSize = uSize * aSize * uPR / -mv.z * (1.0 + f * 0.9);
        float fade = smoothstep(-9.0, -5.0, p.z) * smoothstep(3.0, 1.2, p.z);
        float tw = 0.62 + 0.38 * sin(uTime * (0.8 + aSeed * 1.6) + aSeed * 50.0);
        vAlpha = fade * tw * mix(1.0, 0.18, step(2.9, aSize)) * (1.0 + f * 2.6);
        vColor = aColor;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d); a *= a;
        float core = smoothstep(0.16, 0.0, d);
        gl_FragColor = vec4(vColor * (a + core * 1.2), (a + core) * vAlpha);
      }`,
  })
  scene.add(new THREE.Points(geo, mat))
  const shaders = compileAhead(renderer, scene, cam)

  let pmx = 0,
    pmy = 0
  const render = (t: number, sp: number, mx: number, my: number) => {
    uniforms.uTime.value = t
    uniforms.uScroll.value = sp
    pmx += (pointer.x - pmx) * 0.12
    pmy += (pointer.y - pmy) * 0.12 // quicker than the parallax, so the cursor feels direct
    if (pointer.active) uniforms.uMouse.value.set(pmx, pmy)
    cam.position.x = mx * 0.45
    cam.position.y = my * 0.3
    cam.lookAt(0, 0, -3)
    if (shaders.ready) renderer.render(scene, cam)
  }
  const resize = () => {
    renderer.setPixelRatio((uniforms.uPR.value = res(1.25)))
    renderer.setSize(innerWidth, innerHeight, false)
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    uniforms.uAspect.value = cam.aspect
  }

  onQuality.push(resize)
  scope.add(() => {
    geo.dispose()
    mat.dispose()
    renderer.dispose()
  })
  return { render, resize }
}
export type Dust = ReturnType<typeof createDust>
