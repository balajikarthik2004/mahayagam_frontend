import type { Camera, Scene, WebGLRenderer } from 'three'

/**
 * Compiles a scene's shaders beside the page instead of in the middle of it, and says when they are ready. Drawing
 * before that would hold everything still until the graphics driver is done, up to a second on a small laptop.
 */
export function compileAhead(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
  // reading the shader logs waits for the driver as well
  renderer.debug.checkShaderErrors = import.meta.env.DEV
  const state = { ready: false }
  const done = () => {
    state.ready = true
    // some drivers finish the work at the first drawing: have that now, not when the scene comes up
    renderer.render(scene, camera)
  }
  renderer.compileAsync(scene, camera).then(done, done)
  return state
}
