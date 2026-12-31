import * as THREE from 'three'
import { $ } from '../core/dom'
import { clamp, smooth, TAU, easeOutCubic as easeOut } from '../core/math'
import type { Runtime } from '../core/runtime'
import { compileAhead } from '../core/shaders'
import { HEAD_MID, headAt, Q0, SCALE, VIS_H } from '../hero/film'
import type { FrameStore } from '../hero/frameStore'
import type { Ways, WaysPosition } from '../ways/position'
import { createFilmPlayer } from './filmPlayer'
import { createMotes } from './motes'
import { drawDevaPictures, drawFilmFrame } from './pictures'
import { FRAGMENT, VERTEX } from './shaders'
/**
 * The Trishula and Damru as a constellation of light: it wakes out of the opening film, crosses the timer as you
 * scroll, becomes the film beside the words, then the pictures of what you can do there.
 */
export function mountTrishul(rt: Runtime, store: FrameStore, { el: waysEl, waysAt }: Ways): void {
  const { scope, raf, res, onQuality, topOf, pinH, pointer, reducedMotion: RM } = rt
  const sec = $('#countdown'),
    canvas = $<HTMLCanvasElement>('#trishul'),
    pin = $('#pin')
  const devaEl = $('.deva', waysEl),
    film = createFilmPlayer(rt, store),
    { el: filmEl, video: filmV, warm, setPlay } = film
  const motes = createMotes()
  const {
    count: ALL,
    pos,
    nor,
    col,
    scat,
    siz,
    sed,
    clo,
    kind,
    prt,
    frm,
    fcol,
    fillCount: FILL_N,
  } = motes
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('aFrame', new THREE.BufferAttribute(frm, 3))
  geo.setAttribute('aFCol', new THREE.BufferAttribute(fcol, 3))
  drawFilmFrame(rt, geo, motes)
  const { picTex, shv, shc } = drawDevaPictures(rt, geo, motes)
  geo.setAttribute('aSh', new THREE.BufferAttribute(shv, 4))
  geo.setAttribute('aShC', new THREE.BufferAttribute(shc, 3))
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aNormal', new THREE.BufferAttribute(nor, 3))
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
  const meta = new Float32Array(ALL * 4),
    sc4 = new Float32Array(ALL * 4) // packed: GPUs allow only sixteen attributes
  for (let k = 0; k < ALL; k++) {
    meta.set([siz[k], sed[k], clo[k], kind[k]], k * 4)
    sc4.set([scat[k * 3], scat[k * 3 + 1], scat[k * 3 + 2], prt[k]], k * 4)
  }
  geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4))
  geo.setAttribute('aScat4', new THREE.BufferAttribute(sc4, 4))

  const pr = res(1.25)
  const uni = {
    uTime: { value: 0 },
    uForm0: { value: RM ? 1 : 0 },
    uForm1: { value: RM ? 1 : 0 },
    uDiss: { value: 0 },
    uPR: { value: pr },
    uSize: { value: 240 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uAspect: { value: 1 },
    uTrail: { value: 0 },
    uStir: { value: 0 },
    uFrame: { value: 0 },
    uVid: { value: 0 },
    uFillA: { value: 1 },
    uFC: { value: new THREE.Vector3() },
    uFS: { value: new THREE.Vector2(1, 1) },
    uSh: { value: 0 },
    uShC: { value: new THREE.Vector3() },
    uShS: { value: new THREE.Vector2(1, 1) },
    uImg: { value: 0 },
    uShA: { value: 1 },
    uAt: { value: 0 },
    uExp: { value: 0 },
    uHC: { value: new THREE.Vector3() },
    uHR: { value: 1 },
    uVW: { value: new THREE.Vector2(1, 1) },
    uSp: { value: 1 },
    uAtA: { value: 1 },
    uPic: { value: picTex },
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: uni,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  })
  const obj = new THREE.Points(geo, mat)
  obj.frustumCulled = false // the shader decides where the light goes (the frame), not the object's box
  obj.rotation.order = 'ZYX' // spin about its own shaft, then lean
  const scene = new THREE.Scene()
  scene.add(obj)
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  cam.position.z = 20
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(pr)
  const shaders = compileAhead(renderer, scene, cam)
  function size() {
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight
    renderer.setPixelRatio((uni.uPR.value = res(1.25)))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    uni.uAspect.value = cam.aspect
  }
  size()
  onQuality.push(size)
  scope.on(window, 'resize', () => {
    size()
    if (RM) draw(performance.now())
  })

  const visW = () => 2 * cam.position.z * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect
  const stageCd = $('.count-stage')
  let tiltX = 0,
    tiltY = 0,
    lastVid = -1,
    recIn = false
  const timerEl = $('#timer'),
    timerParts = [$('#mala'), $('#rest'), $('.when', timerEl)]
  let lastT = -1
  const recEl = $('.rec')
  let pmx = 9,
    pmy = 9,
    on = false,
    lastX: number | null = null,
    lastNow = 0,
    trail = 0,
    stir = 0,
    g: number | null = null,
    shown = false
  function draw(now: number) {
    const t = RM ? 0 : now / 1000,
      ih = innerHeight,
      dt = Math.min(0.05, (now - lastNow) / 1000 || 0)
    let ign = 1,
      b = 1,
      gather = 1,
      travel = 0.78,
      diss = 0,
      frame = 0,
      vid = 0,
      W: WaysPosition | null = null,
      live = true
    if (!RM) {
      g =
        g == null || Math.abs(scrollY - g) > ih * 2.5
          ? scrollY
          : g + (scrollY - g) * (1 - Math.exp(-dt * 4)) // eases after the scroll, so wheel steps glide
      const pinTop = topOf(pin),
        heroEnd = pinTop + pinH() - ih,
        q0 = pinTop + (pinH() - ih) * Q0
      const P = heroEnd - q0,
        secEnd = topOf(sec) + sec.offsetHeight,
        T0 = heroEnd + ih * 0.72
      const q = clamp((g - q0) / P, 0, 1),
        c = (g - T0) / (ih * 0.85) // c: the crossing, 0 to 1; past 1 the light becomes the film
      ign = smooth(clamp((q - 0.45) / 0.35, 0, 1)) // the trishula in the film lights up, mote by mote
      b = smooth(clamp((g - heroEnd + ih * 0.15) / (ih * 0.35), 0, 1)) // then leans into its pose as the film lets go
      gather = smooth(clamp((g - heroEnd + ih * 0.2) / (ih * 0.35), 0, 1)) // while the damru and cloth gather in
      travel = smooth(clamp(c / 0.9, 0, 1))
      diss = smooth(clamp((c - 0.74) / 0.26, 0, 1))
      frame = clamp((c - 0.8) / 0.5, 0, 1) // swept into the frame
      vid = smooth(clamp((c - 1.22) / 0.24, 0, 1)) // the film takes over from the light
      W = waysAt(g)
      live = q > 0.3 && W.out < 1 && !(g > secEnd && W.sh <= 0) // nothing to draw while the speakers are on screen
      const rv = Math.round(clamp((g - heroEnd + ih * 0.14) / (ih * 0.42), 0, 1) * 400) / 400,
        dv = Math.round(clamp((c - 0.2) / 0.5, 0, 1) * 400) / 400
      if (rv + dv * 10 !== lastT) {
        // the mala rises, then the words under it, and they go as the trishula sweeps through them
        lastT = rv + dv * 10
        timerParts.forEach((u, k) => {
          const r = easeOut(clamp(rv * 1.5 - k * 0.22, 0, 1)),
            o = smooth(clamp(dv * 1.5 - k * 0.1, 0, 1))
          u.style.opacity = (r * (1 - o)).toFixed(3)
          u.style.transform =
            r < 1 || o > 0
              ? `translate3d(${(o * 34).toFixed(1)}px,${((1 - r) * 36).toFixed(1)}px,0) scale(${(0.94 + 0.06 * r).toFixed(3)})`
              : ''
        })
        if (innerWidth < 820) canvas.style.opacity = (1 - 0.62 * rv * (1 - dv)).toFixed(3) // on a phone it passes behind the numbers, so it dims while they are read
        timerEl.style.visibility = rv === 0 || dv === 1 ? 'hidden' : ''
      }
      const vv = Math.round(vid * 400) / 400
      if (vv !== lastVid) {
        lastVid = vv
        filmEl.style.opacity = vv.toFixed(3)
        filmEl.style.visibility = vv > 0 ? 'visible' : ''
        filmEl.style.pointerEvents = vv > 0.1 ? 'auto' : ''
        filmEl.style.transform =
          vv > 0 && vv < 1 ? `scale(${(1.035 - 0.035 * easeOut(vv)).toFixed(4)})` : ''
        filmEl.style.filter = vv > 0 && vv < 1 ? `blur(${((1 - vv) * 10).toFixed(1)}px)` : ''
      }
      if (frame > 0.05) warm() // ready, and held on its first frame: the one the light drew
      setPlay(near.has(sec) && vid > 0.55)
      const wantRec = recIn ? c > 0.68 : c > 0.78 // the words rise on the left as the trishula passes
      if (wantRec !== recIn) {
        recIn = wantRec
        recEl.classList.toggle('in', recIn)
      }
      if (!film.playing && vv === 0 && filmV.readyState > 0 && filmV.currentTime > 0)
        filmV.currentTime = 0
    }
    if (live !== shown) {
      shown = live
      canvas.style.visibility = live ? 'visible' : 'hidden'
    }
    if (live) {
      const pxu = ih / VIS_H,
        at = headAt()
      const xA = (at.x - innerWidth / 2) / pxu,
        yA = (ih / 2 - at.y) / pxu - HEAD_MID * SCALE // pose A: over the trishula in the film
      // pose B: leaning on a diagonal, on the timer's line; it crosses left to right, turning once about its own shaft
      const xB = xA - Math.sin(0.38) * HEAD_MID * SCALE,
        xEnd = (visW() / 2) * 0.62
      obj.position.x = xA + (xB - xA) * b + (xEnd - xB) * travel
      const sr = stageCd.getBoundingClientRect()
      const yLine = 0 // it crosses at the middle of the stage, on the rings' line
      const lift = RM ? 0 : Math.max(0, -sr.top) / pxu // once the timer scrolls away, the trishula goes with it
      obj.position.y = yA * (1 - b) + (yLine + Math.sin(t * 0.6) * 0.05) * b + lift // with a slow breath
      obj.rotation.z = (-0.38 + Math.sin(t * 0.45) * 0.012) * b // leans on a diagonal, swaying a breath
      tiltX += ((pointer.active ? pointer.x : 0) - tiltX) * 0.05
      tiltY += ((pointer.active ? pointer.y : 0) - tiltY) * 0.05
      obj.rotation.y = RM ? 0 : travel * TAU + tiltX * 0.14 * b // one full turn: its back faces you at the centre, its front again at the end
      obj.rotation.x = -tiltY * 0.08 * b // and it leans a touch toward the cursor
      obj.scale.setScalar(SCALE)
      if (lastX != null && now > lastNow) {
        const vx = (obj.position.x - lastX) / ((now - lastNow) / 1000)
        trail += (clamp(vx * 0.3, -2, 2.5) - trail) * 0.08 // a soft trail behind the movement
        stir += (Math.min(Math.abs(vx) * 0.12, 1) - stir) * 0.06
      }
      lastX = obj.position.x
      uni.uForm0.value = ign
      uni.uForm1.value = gather
      uni.uDiss.value = diss
      uni.uFrame.value = frame
      uni.uVid.value = vid
      if (frame > 0) {
        // the frame, in the particles' world, from the page's own film box
        const op = (filmEl.offsetParent ?? sec).getBoundingClientRect(),
          fcx = op.left + filmEl.offsetLeft + filmEl.offsetWidth / 2,
          fcy = op.top + filmEl.offsetTop + filmEl.offsetHeight / 2
        uni.uFC.value.set((fcx - innerWidth / 2) / pxu, (ih / 2 - fcy) / pxu, 0)
        uni.uFS.value.set(filmEl.offsetWidth / 2 / pxu, filmEl.offsetHeight / 2 / pxu)
        uni.uFillA.value = clamp(
          Math.pow((0.022 * filmEl.offsetWidth * filmEl.offsetHeight) / FILL_N, 0.6),
          0.35,
          1,
        ) // the same glow however small the frame
      }
      if (W && W.sh > 0) {
        // Shiva, from the page's own portrait
        const dr = devaEl.getBoundingClientRect(),
          side = innerWidth < 820 || innerWidth / ih < 0.9
        uni.uSh.value = W.sh
        uni.uImg.value = W.img
        uni.uAt.value = W.at
        uni.uExp.value = W.exp
        uni.uShC.value.set(
          (dr.left + dr.width / 2 - innerWidth / 2) / pxu,
          (ih / 2 - dr.top - dr.height / 2) / pxu,
          0,
        )
        uni.uShS.value.set(dr.width / 2 / pxu, dr.height / 2 / pxu)
        uni.uHC.value.set(
          (dr.left + dr.width * 0.5 - innerWidth / 2) / pxu,
          (ih / 2 - dr.top - dr.height * 0.4) / pxu,
          0,
        ) // His head, at 40% down the portrait
        uni.uHR.value = (dr.height * 0.3) / pxu
        uni.uVW.value.set(innerWidth / 2 / pxu, ih / 2 / pxu)
        uni.uSp.value = (innerWidth / 2 / pxu) * (side ? 0.95 : 0.52) // on a wide screen the light keeps off the words either side
        uni.uShA.value =
          clamp(Math.pow((0.022 * dr.width * dr.height * 0.45) / ALL, 0.6), 0.3, 1) * (1 - W.out)
        uni.uAtA.value = clamp(dr.width / 567, 0.65, 1) * 0.4 * (1 - W.out) // and His light goes with the scene
      } else uni.uSh.value = uni.uImg.value = uni.uAt.value = uni.uExp.value = 0
      uni.uTrail.value = RM ? 0 : trail
      uni.uStir.value = RM ? 0 : stir
      if (pointer.active) {
        pmx += (pointer.x - pmx) * 0.12
        pmy += (pointer.y - pmy) * 0.12
        uni.uMouse.value.set(pmx, pmy)
      }
      uni.uTime.value = t
      if (shaders.ready) renderer.render(scene, cam)
    }
    lastNow = now
    if (on && !RM) raf(draw)
    else if (!RM) {
      shown = false
      canvas.style.visibility = 'hidden'
    }
  }
  const near = new Set<Element>(),
    nio = scope.intersection(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) near.add(e.target)
          else near.delete(e.target)
        }
        const v = near.size > 0
        if (v && !on) {
          on = true
          raf(draw)
        }
        on = v
        if (!v && !RM) {
          g = null
          lastX = null
          trail = stir = 0
          shown = false
          canvas.style.visibility = 'hidden'
        } // jumped far away: put it out at once, and start afresh next time
        if (!near.has(sec)) setPlay(false)
      },
      { rootMargin: '0px 0px 150% 0px' },
    )
  nio.observe(sec)
  nio.observe(waysEl)

  scope.add(() => {
    geo.dispose()
    mat.dispose()
    picTex.dispose()
    renderer.dispose()
  })
}
