// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { start } from '../start'

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false } },
  })
})

afterEach(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
  vi.restoreAllMocks()
})

function setup() {
  const app = document.createElement('div')
  start(app)
  const click = (id: string) => app.querySelector<HTMLButtonElement>('#' + id)!.click()
  const dialog = app.querySelector('dialog')!
  const key = (key: string) => dialog.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  return { app, click, dialog, key }
}

it('walks through all four targets without changing the draft or zoom', () => {
  const { app, dialog, click, key } = setup()
  expect(app.querySelector('#help')?.textContent).toBe('Iniciar tour')
  const draft = app.querySelector('textarea')!
  draft.value = '<p>Mi borrador'
  draft.dispatchEvent(new Event('input'))
  click('virtual-zoom-in')
  expect(dialog.open).toBe(false)
  click('help')
  expect(dialog.open).toBe(true)
  expect(dialog.dataset.step).toBe('editor')
  click('tour-next')
  expect(dialog.dataset.step).toBe('virtual')
  key('ArrowLeft')
  expect(dialog.dataset.step).toBe('editor')
  key('ArrowRight')
  click('tour-next')
  expect(dialog.dataset.step).toBe('live')
  expect(dialog.textContent).toContain('350 ms')
  click('tour-next')
  expect(dialog.dataset.step).toBe('changes')
  expect(app.querySelector('#tour-next')?.textContent).toContain('Finalizar')
  click('tour-next')
  expect(dialog.open).toBe(false)
  expect(draft.value).toBe('<p>Mi borrador')
  expect(app.querySelector('#virtual-zoom-value')?.textContent).toBe('120%')
})

it('skips, restarts at the editor and supports Escape and outside click', () => {
  const { dialog, click, key } = setup()
  click('help')
  click('tour-next')
  click('tour-skip')
  expect(dialog.open).toBe(false)
  click('help')
  expect(dialog.dataset.step).toBe('editor')
  key('Escape')
  expect(dialog.open).toBe(false)
  click('help')
  dialog.click()
  expect(dialog.open).toBe(false)
})

it('places the guide beside the editor, then below it on a narrow screen', () => {
  const { app, dialog, click } = setup()
  const card = dialog.querySelector<HTMLElement>('.tour-card')!
  const target = app.querySelector<HTMLElement>('.code-panel')!
  let width = 1280
  Object.defineProperties(dialog, {
    clientWidth: { get: () => width },
    clientHeight: { value: 800 },
  })
  vi.spyOn(card, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 340, 280))
  vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 90, 350, 340))
  click('help')
  expect(parseFloat(card.style.left)).toBeGreaterThan(370)
  width = 390
  window.dispatchEvent(new Event('resize'))
  expect(parseFloat(card.style.top)).toBeGreaterThan(430)
  expect(parseFloat(card.style.left) + 340).toBeLessThan(width)
  click('tour-close')
  expect(dialog.open).toBe(false)
})
