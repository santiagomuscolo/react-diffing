import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setup } from './testing/setup'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('persists the Portfolio theme without resetting the editor', () => {
  const { app, source, edit } = setup()
  edit('<p>Hola</p>')
  const button = app.querySelector<HTMLButtonElement>('#theme')!
  button.click()
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
  expect(source.value).toBe('<p>Hola</p>')
  button.click()
  expect(localStorage.getItem('theme')).toBe('light')
})

it('starts with one populated editor and no playback or run controls', () => {
  const { app, source, dom } = setup()
  expect(app.querySelector('header h1 img')?.getAttribute('src')).toBe('/icon.webp')
  expect(app.querySelector('#run, #play, #progress, .tabs')).toBeNull()
  expect(app.querySelector('#preview')).toBeNull()
  expect(app.textContent).not.toContain('Vista previa')
  expect(source.value).toContain('Espada')
  expect(dom.querySelectorAll('li')).toHaveLength(2)
})
