import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setup } from '../testing/setup'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('shows a navigable minimap only for overflowing diagrams', () => {
  const { app, edit } = setup()
  const host = app.querySelector<HTMLElement>('#virtual')!
  const map = host.parentElement!.querySelector<HTMLButtonElement>('.minimap')!
  expect(map.hidden).toBe(true)
  Object.defineProperties(host, {
    clientWidth: { value: 400 }, clientHeight: { value: 300 },
    scrollWidth: { get: () => Number(host.querySelector('svg')?.getAttribute('width')) },
    scrollHeight: { value: 300 },
  })
  edit('<ul>' + '<li>Item</li>'.repeat(10) + '</ul>')
  app.querySelector<HTMLButtonElement>('#virtual-zoom-value')!.click()
  expect(map.hidden).toBe(false)
  expect(map.querySelector('[data-path]')).toBeNull()
  map.click()
  expect(host.scrollLeft).toBe(320)
  app.querySelector<HTMLButtonElement>('#virtual-zoom-fit')!.click()
  expect(map.hidden).toBe(true)
})

it('folds one keyed branch independently and follows it across a reorder', () => {
  const { app, edit, dom } = setup()
  const click = (path: string) => app.querySelector('#virtual [data-fold="' + path + '"]')!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }))
  click('0')
  expect(app.querySelector('#virtual [data-path="0.0"]')).toBeNull()
  expect(app.querySelector('#virtual [data-fold="0"]')?.textContent).toContain('+1')
  expect(app.querySelector('#live [data-path="0.0"]')).not.toBeNull()
  expect(dom.querySelector('li')?.textContent).toBe('Espada')
  edit('<ul><li key="potion">Poción</li><li key="sword">Espada roja</li></ul>')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#virtual [data-path="1.0"]')).toBeNull()
  click('1')
  expect(app.querySelector('#virtual [data-path="1.0"]')?.textContent).toContain('Espada roja')
})

it('zooms independently with the wheel until linking both panels', () => {
  const { app } = setup()
  const wheel = () => app.querySelector('#virtual')!.dispatchEvent(
    new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }))
  const read = (id: string) => app.querySelector('#' + id + '-zoom-value')!.textContent
  wheel()
  expect(read('virtual')).toBe('120%')
  expect(read('live')).toBe('100%')
  app.querySelector<HTMLButtonElement>('#virtual-link')!.click()
  expect(read('live')).toBe('120%')
  wheel()
  expect(read('live')).toBe(read('virtual'))
})

it('opens a single diagram in focus mode and exits via Escape', () => {
  const { app } = setup()
  app.querySelector<HTMLButtonElement>('#virtual-expand')!.click()
  expect(app.querySelector('.expanded #virtual')).not.toBeNull()
  expect(app.querySelector('.expanded #live')).toBeNull()
  app.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  expect(app.querySelector('.expanded')).toBeNull()
})

it('fits large diagrams, scales panels independently and keeps manual zoom across edits', () => {
  const { app, edit } = setup()
  const click = (id: string) => app.querySelector<HTMLButtonElement>('#' + id)!.click()
  const hosts = Array.from(app.querySelectorAll('.tree'))
  for (const host of hosts) {
    Object.defineProperties(host, { clientWidth: { value: 540 }, clientHeight: { value: 380 } })
  }
  const wide = '<ul>' + '<li>A</li>'.repeat(13) + '</ul>'
  edit(wide)
  vi.advanceTimersByTime(350)
  const widths = () => hosts.map(host => Number(host.querySelector('svg')!.getAttribute('width')))
  expect(widths()[0]).toBeLessThanOrEqual(540)
  const fitted = widths()[0]
  click('virtual-zoom-out')
  const smaller = widths()[0]
  expect(smaller).toBeLessThan(fitted)
  edit(wide.replace('A', 'B'))
  vi.advanceTimersByTime(350)
  expect(widths()).toEqual([smaller, fitted])
  click('live-zoom-in')
  const larger = widths()[1]
  expect(larger).toBeGreaterThan(fitted)
  expect(widths()[0]).toBe(smaller)
  click('virtual-zoom-in')
  expect(widths()[0]).toBeGreaterThan(smaller)
  click('virtual-zoom-fit')
  expect(widths()).toEqual([fitted, larger])
  click('live-zoom-fit')
  expect(widths()).toEqual([fitted, fitted])
})
