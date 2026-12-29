type Options = AddEventListenerOptions | boolean

/**
 * Owns everything a running engine attaches to the page: listeners, observers, timers and frames.
 * `dispose()` takes all of it away again, so React can mount and unmount the page safely.
 */
export class Scope {
  private readonly controller = new AbortController()
  private readonly cleanups: (() => void)[] = []

  get active(): boolean {
    return !this.controller.signal.aborted
  }

  on<K extends keyof WindowEventMap>(
    target: Window,
    type: K,
    handler: (event: WindowEventMap[K]) => void,
    options?: Options,
  ): void
  on<K extends keyof DocumentEventMap>(
    target: Document,
    type: K,
    handler: (event: DocumentEventMap[K]) => void,
    options?: Options,
  ): void
  on<K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
    options?: Options,
  ): void
  on(target: EventTarget, type: string, handler: (event: Event) => void, options?: Options): void
  on(
    target: EventTarget,
    type: string,
    handler: (event: never) => void,
    options: Options = {},
  ): void {
    const settings = typeof options === 'boolean' ? { capture: options } : options
    target.addEventListener(type, handler as EventListener, {
      ...settings,
      signal: this.controller.signal,
    })
  }

  timeout(callback: () => void, ms: number): number {
    return window.setTimeout(() => {
      if (this.active) callback()
    }, ms)
  }

  frame(callback: FrameRequestCallback): number {
    return requestAnimationFrame((now) => {
      if (this.active) callback(now)
    })
  }

  intersection(
    callback: (entries: IntersectionObserverEntry[]) => void,
    options?: IntersectionObserverInit,
  ): IntersectionObserver {
    const observer = new IntersectionObserver(callback, options)
    this.add(() => observer.disconnect())
    return observer
  }

  resize(callback: () => void): ResizeObserver {
    const observer = new ResizeObserver(callback)
    this.add(() => observer.disconnect())
    return observer
  }

  add(cleanup: () => void): void {
    this.cleanups.push(cleanup)
  }

  dispose(): void {
    this.controller.abort()
    for (const cleanup of this.cleanups.splice(0)) cleanup()
  }
}
