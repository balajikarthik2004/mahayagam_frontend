import { $, context2d } from '../core/dom'
import { clamp, smooth } from '../core/math'
import type { Runtime } from '../core/runtime'
import type { WaysPosition } from './position'
import { FRAGMENT, VERTEX } from './shaders'
/** The pictures, alive: they have depth and turn with the pointer. Null when WebGL 2 is not there; the plain pictures stay. */
export function createLivePictures(
  { scope }: Runtime,
  stageW: HTMLElement,
  deva: HTMLElement,
  pics: HTMLImageElement[],
) {
  const cv = $<HTMLCanvasElement>('canvas', deva)
  const context = cv.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!context) return null
  const gl: WebGL2RenderingContext = context
  const pr = gl.createProgram()
  const shaders: [number, string][] = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]
  for (const [k, src] of shaders) {
    const s = gl.createShader(k)
    if (!s) return null
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(pr, s)
  }
  gl.linkProgram(pr)
  gl.bindVertexArray(gl.createVertexArray())
  const findUniforms = () => {
    const place = (name: string) => gl.getUniformLocation(pr, name)
    gl.useProgram(pr)
    gl.uniform1i(place('T'), 0)
    gl.uniform1i(place('D'), 1)
    return {
      fit: place('fit'),
      par: place('par'),
      t: place('t'),
      o: place('o'),
      head: place('head'),
      tint: place('tint'),
    }
  }
  let U: ReturnType<typeof findUniforms> | null = null
  // asking whether it linked waits for the driver, so ask only once it says it is done
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const whenLinked = () => {
    if (parallel && !gl.getProgramParameter(pr, parallel.COMPLETION_STATUS_KHR)) {
      scope.timeout(whenLinked, 50)
    } else if (gl.getProgramParameter(pr, gl.LINK_STATUS)) U = findUniforms()
    else console.warn('pictures stay still:', gl.getProgramInfoLog(pr))
  }
  scope.timeout(whenLinked, 50)
  const tex = (unit: number, mip = false) => {
    const x = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, x)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    return x
  }
  // how near each part of a picture stands, 0 far to 1 near: [top, foot], then soft shapes [x, y, rx, ry, nearness]
  type Shape = [x: number, y: number, rx: number, ry: number, near: number]
  const DEPTH: [far: number, near: number, ...shapes: Shape[]][] = [
    [
      0.1,
      1,
      [0.5, 0.4, 0.15, 0.42, 0.42],
      [0.2, 0.5, 0.19, 0.32, 0.68],
      [0.79, 0.5, 0.19, 0.32, 0.68],
      [0.5, 0.64, 0.08, 0.12, 0.72],
    ],
    [
      0.1,
      1,
      [0.47, 0.36, 0.15, 0.42, 0.42],
      [0.18, 0.5, 0.17, 0.34, 0.62],
      [0.8, 0.5, 0.17, 0.34, 0.62],
      [0.52, 0.68, 0.15, 0.17, 0.92],
    ],
    [
      0.1,
      1,
      [0.5, 0.36, 0.15, 0.42, 0.42],
      [0.24, 0.4, 0.13, 0.24, 0.25],
      [0.2, 0.68, 0.2, 0.28, 0.8],
      [0.78, 0.68, 0.2, 0.28, 0.8],
    ],
    [
      0.1,
      1,
      [0.5, 0.34, 0.18, 0.42, 0.32],
      [0.49, 0.62, 0.13, 0.26, 0.74],
      [0.15, 0.6, 0.17, 0.3, 0.7],
      [0.84, 0.6, 0.17, 0.3, 0.7],
    ],
    [
      0.1,
      1,
      [0.5, 0.4, 0.1, 0.44, 0.66],
      [0.26, 0.5, 0.08, 0.34, 0.45],
      [0.38, 0.5, 0.07, 0.34, 0.52],
      [0.63, 0.5, 0.07, 0.34, 0.52],
      [0.75, 0.5, 0.08, 0.34, 0.45],
    ],
  ]
  // where His head is in each picture, how wide the light behind it is, and its colour
  const HEAD = [
    [0.5, 0.145, 0.22],
    [0.466, 0.157, 0.22],
    [0.498, 0.18, 0.22],
    [0.497, 0.157, 0.22],
    [0.508, 0.148, 0.2],
  ]
  const TINT = [
    [1, 0.72, 0.32],
    [1, 0.6, 0.22],
    [1, 0.78, 0.42],
    [1, 0.66, 0.3],
    [1, 0.54, 0.2],
  ]
  const depth = DEPTH.map(([a, b, ...sh]) => {
    const m = document.createElement('canvas')
    m.width = 96
    m.height = 54
    const x = context2d(m),
      G = (v: number) => Math.round(v * 255)
    const bg = x.createLinearGradient(0, 0, 0, 54)
    bg.addColorStop(0, `rgb(${G(a)},0,0)`)
    bg.addColorStop(0.6, `rgb(${G(a + (b - a) * 0.4)},0,0)`)
    bg.addColorStop(1, `rgb(${G(b)},0,0)`)
    x.fillStyle = bg
    x.fillRect(0, 0, 96, 54)
    for (const [cx, cy, rx, ry, v] of sh) {
      x.save()
      x.translate(cx * 96, cy * 54)
      x.scale(rx * 96, ry * 54)
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, `rgba(${G(v)},0,0,1)`)
      g.addColorStop(0.55, `rgba(${G(v)},0,0,.85)`)
      g.addColorStop(1, `rgba(${G(v)},0,0,0)`)
      x.fillStyle = g
      x.fillRect(-1, -1, 2, 2)
      x.restore()
    }
    const id = tex(1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m)
    return id
  })
  // the textures go up one at a time, while the section is still a screen away
  const T: (WebGLTexture | null)[] = pics.map(() => null)
  let asked = false,
    W = 1,
    H = 1,
    dead = false
  const wide = innerWidth < 720 ? 1280 : 1920
  /** Decoded beside the page: from an `<img>` it would hold the page still. */
  async function decode(pic: HTMLImageElement): Promise<ImageBitmap> {
    const source =
      location.protocol === 'file:' ? pic : await (await fetch(pic.currentSrc || pic.src)).blob()
    return createImageBitmap(source, {
      premultiplyAlpha: 'premultiply',
      ...(pic.naturalWidth === wide
        ? {}
        : { resizeWidth: wide, resizeHeight: (wide * 9) / 16, resizeQuality: 'high' as const }),
    })
  }
  async function load() {
    if (asked) return
    asked = true
    for (let i = 0; i < pics.length; i++) {
      try {
        await pics[i].decode()
        const b = await decode(pics[i])
        if (dead) return
        const id = tex(0, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b)
        gl.generateMipmap(gl.TEXTURE_2D)
        b.close()
        T[i] = id
      } catch {} // that one stays a plain picture
      await new Promise<void>((r) => scope.timeout(r, 60))
    }
  }
  const POS = pics.map((p) => (parseFloat(p.style.getPropertyValue('--x')) || 50) / 100)
  const size = () => {
    W = deva.clientWidth || 1
    H = deva.clientHeight || 1
    const d = Math.min(devicePixelRatio || 1, innerWidth < 720 ? 2 : 1.5)
    cv.width = Math.round(W * d)
    cv.height = Math.round(H * d)
    gl.viewport(0, 0, cv.width, cv.height)
  }
  size()
  scope.on(window, 'resize', size)
  scope.on(cv, 'webglcontextlost', (e) => {
    e.preventDefault()
    dead = true
    deva.classList.remove('live')
  })

  scope.add(() => {
    dead = true
  })
  const P = { x: 0, y: 0, tx: 0, ty: 0, at: -1e9 }
  scope.on(
    stageW,
    'pointermove',
    (e) => {
      P.tx = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1)
      P.ty = clamp((e.clientY / innerHeight) * 2 - 1, -1, 1)
      P.at = performance.now()
    },
    { passive: true },
  )
  scope.on(stageW, 'pointerleave', () => {
    P.at = -1e9
  })

  return {
    load,
    draw(w: WaysPosition, now: number, dt: number) {
      // one picture shows at a time: the one going, or the one coming
      const go = 1 - smooth(clamp(w.f / 0.42, 0, 1)),
        come = smooth(clamp((w.f - 0.44) / 0.56, 0, 1))
      const j = come > 0 ? w.j : w.i,
        o = come > 0 ? come : go,
        ready = !dead && !!U && !!T[j]
      deva.classList.toggle('live', ready)
      if (!U || !ready || w.img <= 0 || w.out >= 1) return
      const idle = now - P.at > 2500,
        ts = now / 1000,
        e = 1 - Math.exp(-dt * 3.2)
      P.x += ((idle ? Math.sin(ts * 0.55) * 0.75 : P.tx) - P.x) * e
      P.y += ((idle ? Math.sin(ts * 0.4 + 1) * 0.5 : P.ty) - P.y) * e
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, T[j])
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, depth[j])
      const b = ((W / H) * 9) / 16,
        sx = 1.08 * Math.max(Math.min(1, b), 0.72),
        sy = sx / b
      gl.uniform4f(U.fit, (1 - sx) * POS[j], (1 - sy) * 0.5, sx, sy)
      gl.uniform2f(U.par, P.x * 0.075 * sx, P.y * 0.05)
      gl.uniform1f(U.t, ts % 1000)
      gl.uniform1f(U.o, o)
      gl.uniform3fv(U.head, HEAD[j])
      gl.uniform3fv(U.tint, TINT[j])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      cv.style.transform = `perspective(1300px) rotateY(${(P.x * 7.5).toFixed(2)}deg) rotateX(${(-P.y * 4.5).toFixed(2)}deg)`
    },
  }
}
export type LivePictures = NonNullable<ReturnType<typeof createLivePictures>>
