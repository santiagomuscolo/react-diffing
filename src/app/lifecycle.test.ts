import { afterEach, expect, it, vi } from 'vitest'
import { start } from './start'

afterEach(() => {
  document.body.replaceChildren()
  sessionStorage.clear()
  vi.useRealTimers()
})

it('stops pending work and releases shortcuts when the lab is mounted again', () => {
  vi.useFakeTimers()
  const app = document.createElement('div')
  const dom = document.createElement('div')
  const dispose = start(app, dom)
  document.body.append(app)
  const source = app.querySelector('textarea')!
  source.value = '<p>Pending</p>'
  source.dispatchEvent(new Event('input'))
  dispose()
  app.remove()
  const stop = start(app)
  document.body.append(app)
  vi.advanceTimersByTime(350)
  expect(dom.textContent).not.toContain('Pending')
  expect(app.querySelector('#history-count')!.textContent).toBe('0')
  const shortcut = () => document.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'l', altKey: true, cancelable: true,
  }))
  expect(shortcut()).toBe(false)
  expect(app.querySelector('#live-link')!.getAttribute('aria-pressed')).toBe('true')
  stop()
  expect(shortcut()).toBe(true)
})
