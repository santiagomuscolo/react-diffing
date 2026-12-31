import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setup } from './testing/setup'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('patches the same DOM node as each valid change arrives', () => {
  const { app, source, dom, edit } = setup()
  const text = dom.querySelector('li')!.firstChild
  edit(source.value.replace('Pera', 'Manzana'))
  expect(app.querySelector('#virtual .active')?.textContent).toContain('Manzana')
  vi.advanceTimersByTime(349)
  expect(text?.nodeValue).toBe('Pera')
  expect(app.querySelector('#live')?.textContent).toContain('Pera')
  vi.advanceTimersByTime(1)
  expect(text?.nodeValue).toBe('Manzana')
  expect(app.querySelector('#changes')?.textContent).toContain('TEXT')
  edit(source.value.replace('Manzana', 'Uva'))
  vi.advanceTimersByTime(350)
  expect(dom.querySelector('li')!.firstChild).toBe(text)
  for (const tree of ['#virtual', '#live']) {
    expect(app.querySelector(tree + ' .active')?.textContent).toContain('Uva')
  }
})

it('coalesces rapid edits against the mounted tree and cancels a reverted change', () => {
  const { edit, dom, source } = setup()
  const first = dom.querySelector('li')
  const original = source.value
  edit('<p>Temporal</p>')
  vi.advanceTimersByTime(200)
  edit(original.replace('Pera', 'Kiwi'))
  vi.advanceTimersByTime(349)
  expect(first?.textContent).toBe('Pera')
  vi.advanceTimersByTime(1)
  expect(first?.textContent).toBe('Kiwi')
  edit('<p>Temporal</p>')
  edit(original.replace('Pera', 'Kiwi'))
  vi.advanceTimersByTime(500)
  expect(dom.querySelector('li')).toBe(first)
})
