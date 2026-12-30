// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { start } from '../start'

let app: HTMLElement
const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
const dialog = () => get('palette') as HTMLDialogElement
function key(target: HTMLElement, key: string, options: KeyboardEventInit = {}) {
  return target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }))
}
function search(text: string) {
  const input = get('command-search') as HTMLInputElement
  input.value = text
  input.dispatchEvent(new Event('input'))
  return input
}

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false } },
  })
  app = document.createElement('div')
  start(app)
  document.body.append(app)
})
afterEach(() => {
  app.remove()
  document.documentElement.removeAttribute('data-theme')
  vi.unstubAllGlobals()
})

it('fits only the real DOM when panels are unlinked', () => {
  get('virtual-zoom-in').click()
  get('live-zoom-in').click()
  const virtual = get('virtual-zoom-value').textContent
  expect(virtual).not.toBe('100%')
  get('commands').click()
  const input = search('ajustar')
  key(input, 'ArrowDown')
  key(input, 'Enter')
  expect(get('live-zoom-value').textContent).toBe('100%')
  expect(get('virtual-zoom-value').textContent).toBe(virtual)
  expect(dialog().open).toBe(false)
})

it('respects editor shortcuts and restores focus on cancellation', () => {
  for (const id of ['monaco', 'fallback']) {
    expect(key(get(id), 'k', { ctrlKey: true })).toBe(true)
    expect(dialog().open).toBe(false)
  }
  get('restore').focus()
  expect(key(get('restore'), 'k', { metaKey: true })).toBe(false)
  expect(document.activeElement).toBe(get('command-search'))
  const input = search('desconocido')
  key(input, 'Enter')
  expect(dialog().open).toBe(true)
  key(input, 'Escape')
  expect(document.activeElement).toBe(get('restore'))
})

it('uses existing controls for zoom, theme, history and tour', () => {
  for (const term of ['zoom', 'oscuro', 'historial', 'tour']) {
    key(document.body, 'k', { ctrlKey: true })
    key(search(term), 'Enter')
  }
  expect(get('live-link').getAttribute('aria-pressed')).toBe('true')
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(get('history').hidden).toBe(false)
  expect((get('tour') as HTMLDialogElement).open).toBe(true)
})

it('finds the JSX copy action and copies the draft', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  get('commands').click()
  key(search('copiar enlace'), 'Enter')
  await Promise.resolve()
  expect(writeText).toHaveBeenCalledWith((get('fallback') as HTMLTextAreaElement).value)
})

it('runs shortcuts directly and shows matching bindings', () => {
  const alt = (value: string) => key(document.body, value, { altKey: true })
  get('virtual-zoom-in').click()
  get('live-zoom-in').click()
  expect(alt('2')).toBe(false)
  expect(get('virtual-zoom-value').textContent).not.toBe('100%')
  expect(get('live-zoom-value').textContent).toBe('100%')
  alt('3')
  expect(get('virtual-zoom-value').textContent).toBe('100%')
  alt('l')
  expect(get('live-link').title).toContain('Alt+L')
  expect(get('virtual-link').getAttribute('aria-pressed')).toBe('true')
  alt('t')
  expect(document.documentElement.dataset.theme).toBe('dark')
  alt('h')
  expect(get('history').hidden).toBe(false)
  expect(dialog().open).toBe(false)
  get('commands').click()
  expect(get('command-options').querySelectorAll('kbd')).toHaveLength(10)
  expect(alt('t')).toBe(true)
})

it('switches the expanded tree and leaves browser and editing shortcuts alone', () => {
  for (const id of ['monaco', 'fallback']) expect(key(get(id), 'v', { altKey: true })).toBe(true)
  expect(key(document.body, 'd', { altKey: true })).toBe(true)
  expect(key(document.body, 'v', { altKey: true, ctrlKey: true })).toBe(true)
  key(document.body, 'v', { altKey: true })
  expect(get('virtual-expand').getAttribute('aria-pressed')).toBe('true')
  key(document.body, 'r', { altKey: true })
  expect(app.querySelectorAll('.expanded')).toHaveLength(1)
  expect(get('live-expand').getAttribute('aria-pressed')).toBe('true')
  key(document.body, 'r', { altKey: true })
  expect(app.querySelector('.expanded')).toBeNull()
})

it('copies directly outside the palette and opens the tour', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  key(document.body, 'c', { altKey: true })
  await Promise.resolve()
  expect(writeText).toHaveBeenCalledOnce()
  expect(get('shortcut-feedback').textContent).toContain('copiado')
  key(document.body, 'g', { altKey: true })
  expect((get('tour') as HTMLDialogElement).open).toBe(true)
})
