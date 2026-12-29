import * as THREE from 'three'
import { $ } from '../core/dom'
import { clamp } from '../core/math'
import type { Runtime } from '../core/runtime'
import { compileAhead } from '../core/shaders'
import { createTrishulModel } from './model'
/**
 * Shiva's trishul, in gold, stands behind the pass we recommend, with His damaru tied to it. It rises as you
 * arrive, turns a little towards your cursor, and the damaru sounds (to the eye) when you touch it.
 */
export function mountPassTrishul({ scope, raf, res, onQuality, reducedMotion: RM }: Runtime): void {
  const stage = $('#pass-stage'),
    wrap = $('#pass-trishul'),
    halo = $('i', wrap),
    cv = $<HTMLCanvasElement>('canvas', wrap)
  const head = $('.passes-head'),
    feat = $('.pass.feat', stage)
  const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true })
  R.setClearColor(0, 0)
  R.toneMapping = THREE.ACESFilmicToneMapping
  R.toneMappingExposure = 1.05
  const scene = new THREE.Scene(),
    FOV = 18,
    cam = new THREE.PerspectiveCamera(FOV, 1, 50, 9000)
  const TOP = 325,
    BOT = -190,
    WIDE = 300 // the frame, in design units: y = 0 is the top edge of the card
  const { all, drum, strings, tails } = createTrishulModel(R, scene)
  const shaders = compileAhead(R, scene, cam)
  let k = 1,
    on = false,
    last = 0,
    up = RM ? 1 : 0,
    shake = -9,
    glow = 0,
    yaw = -0.3,
    px = 0,
    laid = false
  function layout() {
    const sec = $('#passes')
    sec.classList.add('flat')
    const s = stage.getBoundingClientRect(),
      h = head.getBoundingClientRect(),
      f = feat.getBoundingClientRect(),
      text = $('p', head).getBoundingClientRect(),
      one = innerWidth <= 900
    sec.classList.remove('flat')
    if (!f.width) return
    k = clamp((one ? s.top - h.bottom - 10 : s.top - h.top) / 318, 0.5, 1.15)
    let x = f.left + f.width / 2
    if (!one) x = Math.max(x, text.right + 112 * k) // beside the words, never on them
    const w = WIDE * k,
      ht = (TOP - BOT) * k
    wrap.style.cssText = `left:${(x - s.left - w / 2).toFixed(1)}px;top:${(-TOP * k).toFixed(1)}px;width:${w.toFixed(1)}px;height:${ht.toFixed(1)}px`
    R.setPixelRatio(res(2))
    R.setSize(Math.round(w), Math.round(ht), false)
    cam.aspect = w / ht
    cam.position.set(0, (TOP + BOT) / 2, (TOP - BOT) / 2 / Math.tan((FOV * Math.PI) / 360))
    cam.updateProjectionMatrix()
    laid = true
    if (RM || !on) draw(0)
  }
  function draw(t: number) {
    const e = 1 - Math.pow(1 - up, 3),
      u = t - shake,
      ring = u < 1.5 ? Math.pow(1 - u / 1.5, 1.4) : 0
    all.position.y = -330 * (1 - e) + (RM ? 0 : Math.sin(t * 0.8) * 2.5)
    all.rotation.y = yaw + (1 - e) * 2.2
    drum.rotation.y = ring * Math.sin(u * 34) * 0.62 // twisted to and fro, as it is played
    strings.forEach((g, i) => {
      g.rotation.z = Math.sin(t * 1.3 + i) * 0.05 + ring * Math.sin(u * 34 - 1.2) * 1.25
      g.rotation.x = -ring * 0.5
    })
    tails.forEach((g, i) => {
      g.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.07 + ring * Math.sin(u * 17 + i) * 0.2
      g.rotation.y = Math.sin(t * 0.9 + i) * 0.2
    })
    R.toneMappingExposure = 1.05 + glow * 0.75
    halo.style.opacity = (e * (0.62 + glow * 0.38)).toFixed(3)
    if (shaders.ready || RM) R.render(scene, cam)
  }
  function frame(now: number) {
    const t = now / 1000,
      dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    if (laid) {
      const there =
        $('.pass-grid', stage).getBoundingClientRect().top - 170 * k < innerHeight * 0.86 // it rises once there is room on the screen to see it
      up = clamp(up + (there ? dt / 1.7 : -dt / 0.7), 0, 1)
      glow = Math.max(0, glow - dt * 0.8)
      yaw += (Math.sin(t * 0.45) * 0.26 + px * 0.42 - yaw) * (1 - Math.exp(-dt * 2.6))
      if (up > 0) draw(t)
      else halo.style.opacity = '0'
      cv.style.visibility = up > 0 ? '' : 'hidden'
    }
    if (on) raf(frame)
  }
  const ring = () => {
    const t = performance.now() / 1000
    if (!RM && up > 0.6 && t - shake > 0.9) {
      shake = t
      glow = 1
    }
  }
  scope.add(() => {
    scene.environment?.dispose()
    R.dispose()
  })
  layout()
  if (document.fonts) document.fonts.ready.then(layout)
  scope.resize(layout).observe(stage)
  scope.on(window, 'resize', layout)
  onQuality.push(layout)
  if (RM) return // reduced motion: it simply stands there
  scope.on(
    window,
    'pointermove',
    (e) => {
      if (on) {
        const r = wrap.getBoundingClientRect()
        px = clamp((e.clientX - r.left - r.width / 2) / (innerWidth * 0.5), -1, 1)
      }
    },
    { passive: true },
  )
  scope.on($('b', wrap), 'pointerenter', ring)
  scope.on($('b', wrap), 'click', ring)
  scope
    .intersection(
      (es) => {
        const v = es[es.length - 1].isIntersecting
        if (v && !on) {
          on = true
          last = performance.now()
          raf(frame)
        }
        on = v
      },
      { rootMargin: '10% 0px' },
    )
    .observe(wrap)
}
