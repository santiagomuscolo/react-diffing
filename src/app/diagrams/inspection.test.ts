import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setup } from '../testing/setup'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('follows a pin from the old DOM through two uncommitted reorderings', () => {
  const { app, edit } = setup()
  edit('<ul><li key="potion">Poción</li><li key="sword">Espada</li></ul>', 50)
  app.querySelector('#live [data-path="0.0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  expect(app.querySelector('#virtual .pinned')?.getAttribute('data-path')).toBe('1.0')
  edit('<ul><li key="a">A</li><li key="potion">Poción</li><li key="sword">Espada</li></ul>')
  expect(app.querySelector('#live .pinned')?.getAttribute('data-path')).toBe('0.0')
  expect(app.querySelector('#virtual .pinned')?.getAttribute('data-path')).toBe('2.0')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live .pinned')?.getAttribute('data-path')).toBe('2.0')
})

it('clears a pinned node with the icon-only close button', () => {
  const { app } = setup()
  app.querySelector('#virtual [data-path="0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  const close = app.querySelector<HTMLButtonElement>('#inspector [aria-label="Cerrar selección"]')!
  expect(close.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
  close.click()
  expect(app.querySelector('.inspected')).toBeNull()
  expect(app.querySelector<HTMLElement>('#inspector')!.hidden).toBe(true)
})

it('uses JSX offsets to distinguish siblings on the same line and traces the branch', () => {
  const { app, source, edit } = setup()
  edit('<div><p>Uno</p><p>Dos</p></div>')
  vi.advanceTimersByTime(350)
  source.setSelectionRange(source.value.indexOf('Dos'), source.value.indexOf('Dos'))
  source.click()
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('1.0')
  expect(app.querySelectorAll('#live .route')).toHaveLength(2)
  const crumbs = app.querySelectorAll<HTMLButtonElement>('#inspector nav button')
  expect([...crumbs].map(item => item.textContent)).toEqual(['<div>', '<p>', '"Dos"'])
  expect(crumbs[2].title).toContain('Ruta: [1][0]')
  expect(app.querySelector('#inspector')?.textContent).not.toContain('[1][0]')
  crumbs[1].click()
  for (const id of ['virtual', 'live']) {
    expect(app.querySelector('#' + id + ' .pinned')?.getAttribute('data-path')).toBe('1')
  }
  expect(app.querySelector('#inspector [aria-current]')?.textContent).toBe('<p>')
  app.querySelector<HTMLButtonElement>('#inspector nav button')!.click()
  expect(app.querySelector('#virtual .pinned')?.getAttribute('data-path')).toBe('')
})

it('indicates the nearest collapsed ancestor for a hidden selection', () => {
  const { app } = setup()
  app.querySelector('#virtual [data-fold="0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  app.querySelector('#live [data-path="0.0"]')!.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('0')
  expect(app.querySelector('#inspector')?.textContent).toContain('plegada')
})

it('keeps the pinned DOM item across edits and clears it on deletion', () => {
  const { app, edit } = setup()
  app.querySelector('#live [data-path="0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('0')
  edit('<ul><li key="potion">Poción</li><li key="sword">Espada</li></ul>')
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('1')
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('0')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('1')
  edit('<ul/>')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('.inspected')).toBeNull()
})

it('can inspect from the DOM diagram and clears the highlight on exit', () => {
  const { app } = setup()
  const potion = app.querySelector('#live [data-path="1"]')!
  potion.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('1')
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('1')
  potion.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
  expect(app.querySelector('.inspected')).toBeNull()
})

it('tracks a hovered key across different paths and pins it through the commit', () => {
  const { app, edit } = setup()
  edit('<ul>\n<li key="potion">Poción</li>\n<li key="sword">Espada</li>\n</ul>')
  const group = app.querySelector('#virtual [data-path="1"]')!
  group.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('0')
  expect(app.querySelector('#inspector [aria-current]')?.getAttribute('title')).toContain('key=sword')
  expect(app.querySelector('#inspector')?.textContent).toContain('Línea 3')
  group.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  group.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('1')
  app.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  expect(app.querySelector('.inspected')).toBeNull()
})

it('does not match an inserted node with the previous occupant of its index', () => {
  const { app, source, edit } = setup()
  edit(source.value.replace('<ul>', '<ul><li key="x">X</li>'))
  const node = app.querySelector('#virtual [data-path="0"]')!
  expect(node.getAttribute('data-operation')).toBe('CREATE')
  node.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#live .inspected')).toBeNull()
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live [data-operation="CREATE"]')).not.toBeNull()
})
