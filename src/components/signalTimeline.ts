export type DemoEvent = { at: number; run: () => void }
export type TimelineClock = { now: () => number; schedule: (run: () => void, delay: number) => unknown; cancel: (handle: unknown) => void }

const browserClock: TimelineClock = {
  now: () => performance.now(),
  schedule: (run, delay) => setTimeout(run, delay),
  cancel: handle => clearTimeout(handle as ReturnType<typeof setTimeout>),
}

/** One clock per screen: completed actions never repeat after pause/resume. */
export class DemoTimeline {
  private events: DemoEvent[]
  private clock: TimelineClock
  private index = 0
  private elapsed = 0
  private started: number | null = null
  private timer: unknown = null
  private disposed = false

  constructor(events: DemoEvent[], clock: TimelineClock = browserClock) {
    this.events = [...events].sort((a, b) => a.at - b.at)
    this.clock = clock
  }
  resume() {
    if (this.disposed || this.started !== null || this.index >= this.events.length) return
    this.started = this.clock.now()
    this.arm()
  }
  pause() {
    if (this.started === null) return
    this.elapsed += this.clock.now() - this.started
    this.started = null
    if (this.timer !== null) this.clock.cancel(this.timer)
    this.timer = null
  }
  dispose() { this.pause(); this.disposed = true }
  private arm() {
    if (this.started === null || this.disposed || this.index >= this.events.length) return
    const event = this.events[this.index]
    const remaining = event.at - this.elapsed - (this.clock.now() - this.started)
    this.timer = this.clock.schedule(() => {
      this.timer = null
      if (this.disposed || this.started === null) return
      this.index += 1
      event.run()
      this.arm()
    }, Math.max(0, remaining))
  }
}
