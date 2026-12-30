// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { start } from './start'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('clears a pinned node with the icon-only close button', () => {
  const { app } = setup()
  app.querySelector('#virtual [data-path="0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  const close = app.querySelector<HTMLButtonElement>('#inspector [aria-label="Cerrar selección"]')!
  expect(close.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
  close.click()
  expect(app.querySelector('.inspected')).toBeNull()
  expect(app.querySelector<HTMLElement>('#inspector')!.hidden).toBe(true)
})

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

it('uses JSX offsets to distinguish siblings on the same line and traces the branch', () => {
  const { app, source, edit } = setup()
  edit('<div><p>Uno</p><p>Dos</p></div>')
  vi.advanceTimersByTime(350)
  source.setSelectionRange(source.value.indexOf('Dos'), source.value.indexOf('Dos'))
  source.click()
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('1.0')
  expect(app.querySelectorAll('#live .route')).toHaveLength(2)
  expect(app.querySelector('#inspector')?.textContent).toContain('Profundidad: 2')
})

it('indicates the nearest collapsed ancestor for a hidden selection', () => {
  const { app } = setup()
  app.querySelector('#virtual [data-fold="0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  app.querySelector('#live [data-path="0.0"]')!.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('0')
  expect(app.querySelector('#inspector')?.textContent).toContain('plegada')
})

it('folds one keyed branch independently and follows it across a reorder', () => {
  const { app, edit, dom } = setup()
  const click = (path: string) => app.querySelector('#virtual [data-fold="' + path + '"]')!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }))
  click('0')
  expect(app.querySelector('#virtual [data-path="0.0"]')).toBeNull()
  expect(app.querySelector('#virtual [data-fold="0"]')?.textContent).toContain('+1')
  expect(app.querySelector('#live [data-path="0.0"]')).not.toBeNull()
  expect(dom.querySelector('li')?.textContent).toBe('Pera')
  edit('<ul><li key="mango">Mango</li><li key="pera">Pera roja</li></ul>')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#virtual [data-path="1.0"]')).toBeNull()
  click('1')
  expect(app.querySelector('#virtual [data-path="1.0"]')?.textContent).toContain('Pera roja')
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

it('keeps the pinned DOM item across edits and clears it on deletion', () => {
  const { app, edit } = setup()
  app.querySelector('#live [data-path="0"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('0')
  edit('<ul><li key="mango">Mango</li><li key="pera">Pera</li></ul>')
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('1')
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('0')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('1')
  edit('<ul/>')
  vi.advanceTimersByTime(350)
  expect(app.querySelector('.inspected')).toBeNull()
})

it('opens a single diagram in focus mode and exits via Escape', () => {
  const { app } = setup()
  app.querySelector<HTMLButtonElement>('#virtual-expand')!.click()
  expect(app.querySelector('.expanded #virtual')).not.toBeNull()
  expect(app.querySelector('.expanded #live')).toBeNull()
  app.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  expect(app.querySelector('.expanded')).toBeNull()
})

it('can inspect from the DOM diagram and clears the highlight on exit', () => {
  const { app } = setup()
  const mango = app.querySelector('#live [data-path="1"]')!
  mango.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#virtual .inspected')?.getAttribute('data-path')).toBe('1')
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('1')
  mango.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
  expect(app.querySelector('.inspected')).toBeNull()
})

it('keeps operation feedback without animation for reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  try {
    const { app, edit } = setup()
    edit('<div>Hola</div>')
    expect(app.querySelector('#virtual [data-operation="REPLACE"]')).not.toBeNull()
    expect(app.querySelector('.transfer, .leaving')).toBeNull()
  } finally {
    vi.unstubAllGlobals()
  }
})

it('links visible nodes only until the pending edit is committed', () => {
  const { app, edit, source } = setup()
  const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: Element) {
      if (this.matches('.trees')) return new DOMRect(0, 0, 800, 300)
      const left = this.closest('#live') ? 400 : 0
      if (this.matches('.tree')) return new DOMRect(left, 0, 400, 300)
      return new DOMRect(left + 130, 40, 80, 40)
    })
  try {
    edit(source.value.replace('Pera', 'Kiwi'))
    expect(app.querySelector('.transfer path')).not.toBeNull()
    vi.advanceTimersByTime(350)
    expect(app.querySelector('.transfer')).toBeNull()
  } finally {
    rect.mockRestore()
  }
})

it('animates moves and fades removed nodes without leaving interactive copies', () => {
  const animate = vi.fn(() => ({ finished: Promise.resolve() }))
  Object.defineProperty(SVGElement.prototype, 'animate', { value: animate, configurable: true })
  try {
    const { app, edit } = setup()
    edit('<ul><li key="mango">Mango</li><li key="pera">Pera</li></ul>')
    expect(animate).toHaveBeenCalled()
    edit('<ul><li key="pera">Pera</li></ul>')
    expect(app.querySelector('#virtual .leaving [data-operation="REMOVE"]')).not.toBeNull()
    expect(app.querySelector('#virtual .leaving [data-path]')).toBeNull()
  } finally {
    Reflect.deleteProperty(SVGElement.prototype, 'animate')
  }
})

it('tracks a hovered key across different paths and pins it through the commit', () => {
  const { app, edit } = setup()
  edit('<ul>\n<li key="mango">Mango</li>\n<li key="pera">Pera</li>\n</ul>')
  const group = app.querySelector('#virtual [data-path="1"]')!
  group.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  expect(app.querySelector('#live .inspected')?.getAttribute('data-path')).toBe('0')
  expect(app.querySelector('#inspector')?.textContent).toContain('pera')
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

it.each([
  ['<ul title="hi"><li key="pera">Pera</li><li key="mango">Mango</li></ul>', 'UPDATE'],
  ['<ul><li key="pera">A</li><li key="mango">Mango</li></ul>', 'TEXT'],
  ['<ul><li key="mango">Mango</li><li key="pera">Pera</li></ul>', 'MOVE'],
  ['<ul><li key="pera">Pera</li></ul>', 'REMOVE'],
  ['<p>Hola</p>', 'REPLACE'],
])('signals the operation for %s', (source, operation) => {
  const { app, edit } = setup()
  edit(source)
  expect(app.querySelector('#virtual .active')?.getAttribute('data-operation')).toBe(operation)
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live .active')?.getAttribute('data-operation')).toBe(operation)
  expect(app.querySelector('#changes b')?.getAttribute('data-operation')).toBe(operation)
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

function setup() {
  const app = document.createElement('div')
  const dom = document.createElement('div')
  start(app, dom)
  const source = app.querySelector('textarea')!
  function edit(value: string) {
    source.value = value
    source.dispatchEvent(new Event('input'))
  }
  return { app, source, dom, edit }
}

it('starts with one populated editor and no playback or run controls', () => {
  const { app, source, dom } = setup()
  expect(app.querySelector('header h1 img')?.getAttribute('src')).toBe('/icon.webp')
  expect(app.querySelector('#run, #play, #progress, .tabs')).toBeNull()
  expect(app.querySelector('#preview')).toBeNull()
  expect(app.textContent).not.toContain('Vista previa')
  expect(source.value).toContain('Pera')
  expect(dom.querySelectorAll('li')).toHaveLength(2)
})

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

it('highlights the final position of an edited child after a move', () => {
  const { app, edit, dom } = setup()
  const first = dom.querySelector('li')
  edit('<ul><li key="mango">Mango</li><li key="pera">Pera roja</li></ul>')
  vi.advanceTimersByTime(350)
  expect(dom.querySelectorAll('li')[1]).toBe(first)
  expect(app.querySelector('#live [data-path="1.0"].active')?.textContent).toContain('Pera roja')
  expect(app.querySelector('#changes')?.textContent).toContain('MOVE')
  expect(app.querySelector('#changes')?.textContent).toContain('TEXT')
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

it('keeps the first hint until a mutation and announces sync and diff labels', () => {
  const { app, source, edit } = setup()
  const changes = app.querySelector('#changes')!
  const status = app.querySelector('#status')!
  const hint = 'Cambiá Pera por Manzana y fijate qué nodo se actualiza'
  expect(changes.textContent).toContain(hint)
  edit(source.value + '\n')
  expect(changes.textContent).toContain(hint)
  edit(source.value.replace('Pera', 'Manzana'))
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
