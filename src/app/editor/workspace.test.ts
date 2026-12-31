import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setup } from '../testing/setup'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('recovers from incomplete input using the last valid tree', () => {
  const { app, dom, edit } = setup()
  edit('<p>Uno</p>')
  vi.advanceTimersByTime(350)
  const paragraph = dom.querySelector('p')
  edit('<p>Dos')
  expect(app.querySelector('#error')?.textContent).toContain('Línea 1')
  expect(paragraph?.textContent).toBe('Uno')
  edit('<p>Dos</p>')
  vi.advanceTimersByTime(350)
  expect(dom.querySelector('p')).toBe(paragraph)
  expect(paragraph?.textContent).toBe('Dos')
  expect(app.querySelector('#error')?.textContent).toBe('')
})

it('preserves keyed siblings on insertion and restores the original code', () => {
  const { app, dom, source, edit } = setup()
  const original = source.value
  const first = dom.querySelector('li')
  edit(original.replace('<ul>', '<ul><li key="a">A</li>'))
  vi.advanceTimersByTime(350)
  expect(dom.querySelectorAll('li')[1]).toBe(first)
  expect(app.querySelector('#changes')?.textContent).toContain('CREATE')
  app.querySelector<HTMLButtonElement>('#restore')!.click()
  vi.advanceTimersByTime(350)
  expect(source.value).toBe(original)
  expect(dom.querySelector('li')).toBe(first)
})

it('keeps the first hint until a mutation and announces sync and diff labels', () => {
  const { app, source, edit } = setup()
  const changes = app.querySelector('#changes')!
  const status = app.querySelector('#status')!
  const hint = 'Cambiá Espada por Espada +1 y fijate qué nodo se actualiza'
  expect(changes.textContent).toContain(hint)
  edit(source.value + '\n')
  expect(changes.textContent).toContain(hint)
  edit(source.value.replace('Espada', 'Espada +1'))
  expect(status.textContent).toBe('Actualizando…')
  vi.advanceTimersByTime(350)
  expect(status.textContent).toBe('En vivo')
  expect(changes.textContent).not.toContain(hint)
  expect(changes.querySelector('del')?.getAttribute('aria-label')).toContain('Antes')
  expect(changes.querySelector('ins')?.getAttribute('aria-label')).toContain('Después')
})

it('keeps the invalid draft warning after a pending valid commit', () => {
  const { app, edit } = setup()
  edit('<p>Uno</p>')
  edit('<p>')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#status')?.textContent).toContain('Los árboles conservan la última versión válida')
  expect(app.querySelector('#live')?.textContent).toContain('Uno')
})

it('undoes restore for invalid drafts, expires and dismisses on the next edit', () => {
  const { app, source, edit } = setup()
  const restore = app.querySelector<HTMLButtonElement>('#restore')!
  const undo = app.querySelector<HTMLButtonElement>('#undo-restore')!
  const initial = source.value
  edit('<p>Borrador')
  restore.click()
  expect(source.value).toBe(initial)
  expect(undo.hidden).toBe(false)
  undo.click()
  expect(source.value).toBe('<p>Borrador')
  expect(undo.hidden).toBe(true)
  restore.click()
  vi.advanceTimersByTime(10000)
  expect(undo.hidden).toBe(true)
  edit('<p>Otro</p>')
  restore.click()
  edit('<p>Nuevo</p>')
  expect(undo.hidden).toBe(true)
  undo.click()
  expect(source.value).toBe('<p>Nuevo</p>')
})
