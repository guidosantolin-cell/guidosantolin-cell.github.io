import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { DemoTimeline } from './signalTimeline'
import type { DemoEvent } from './signalTimeline'

const reducedQuery = '(prefers-reduced-motion: reduce)'
const prefersReducedMotion = () => window.matchMedia(reducedQuery).matches
const subscribeToMotion = (notify: () => void) => {
  const media = window.matchMedia(reducedQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
export function useReducedMotion() { return useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => true) }

export function useSignalPlayback() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(() => !prefersReducedMotion())
  const [optedIn, setOptedIn] = useState(false)
  const playing = enabled && (!reduced || optedIn)
  const pause = useCallback(() => setEnabled(false), [])
  const play = useCallback(() => { setOptedIn(true); setEnabled(true) }, [])
  const toggle = () => { if (playing) pause(); else play() }
  const restart = () => { setOptedIn(false); setEnabled(!reduced) }
  useEffect(() => {
    const hide = () => { if (document.hidden) pause() }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [pause])
  return { playing, reduced, pause, play, toggle, restart }
}

export function useDemoTimeline(key: string, running: boolean, createEvents: () => DemoEvent[]) {
  const latest = useRef(createEvents)
  useLayoutEffect(() => { latest.current = createEvents })
  const clock = useRef<DemoTimeline | null>(null)
  useEffect(() => {
    const timeline = new DemoTimeline(latest.current().map((event, index) => ({ at: event.at, run: () => latest.current()[index]?.run() })))
    clock.current = timeline
    return () => { timeline.dispose(); clock.current = null }
  }, [key])
  useEffect(() => {
    if (running) clock.current?.resume()
    else clock.current?.pause()
  }, [key, running])
}

