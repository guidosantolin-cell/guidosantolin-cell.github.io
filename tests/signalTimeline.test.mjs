import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DemoTimeline } from '../src/components/signalTimeline.ts'

function clock() {
  let time = 0, id = 0
  const tasks = new Map()
  return {
    now: () => time,
    schedule(fn, delay) { tasks.set(++id, { fn, at: time + delay }); return id },
    cancel(key) { tasks.delete(key) },
    advance(ms) {
      const end = time + ms
      for (;;) {
        const next = [...tasks.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0]
        if (!next) break
        time = next[1].at; tasks.delete(next[0]); next[1].fn()
      }
      time = end
    },
  }
}

test('resume preserves elapsed time and does not replay completed selections', () => {
  const c = clock(), selected = []
  const timeline = new DemoTimeline([{ at: 1000, run: () => selected.push('terms') }, { at: 2000, run: () => selected.push('submit') }], c)
  timeline.resume(); c.advance(1300); timeline.pause(); c.advance(10000)
  assert.deepEqual(selected, ['terms'])
  timeline.resume(); c.advance(699)
  assert.deepEqual(selected, ['terms'])
  c.advance(1)
  assert.deepEqual(selected, ['terms', 'submit'])
})

test('processing stays paused until explicitly resumed', () => {
  const c = clock(); let stage = 'processing'
  const timeline = new DemoTimeline([{ at: 2200, run: () => { stage = 'success' } }], c)
  timeline.resume(); c.advance(800); timeline.pause(); c.advance(5000)
  assert.equal(stage, 'processing')
  timeline.resume(); c.advance(1400)
  assert.equal(stage, 'success')
})

test('disposing a screen cancels every pending action', () => {
  const c = clock(), selected = []
  const timeline = new DemoTimeline([{ at: 100, run: () => selected.push('stale cursor') }], c)
  timeline.resume(); c.advance(50); timeline.dispose(); timeline.resume(); c.advance(1000)
  assert.deepEqual(selected, [])
})

test('actions run in timestamp order and resume is idempotent', () => {
  const c = clock(), selected = []
  const timeline = new DemoTimeline([{ at: 200, run: () => selected.push(2) }, { at: 100, run: () => selected.push(1) }], c)
  timeline.resume(); timeline.resume(); c.advance(300); timeline.pause(); timeline.resume(); c.advance(300)
  assert.deepEqual(selected, [1, 2])
})
