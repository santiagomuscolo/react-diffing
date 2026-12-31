import { onTestFinished, vi } from 'vitest'
import { start } from '../start'

export function setup() {
  const app = document.createElement('div')
  const dom = document.createElement('div')
  const dispose = start(app, dom)
  onTestFinished(dispose)
  const source = app.querySelector('textarea')!

  function edit(value: string, wait = 0) {
    source.value = value
    source.dispatchEvent(new Event('input'))
    if (wait) vi.advanceTimersByTime(wait)
  }

  return { app, dom, source, edit }
}
