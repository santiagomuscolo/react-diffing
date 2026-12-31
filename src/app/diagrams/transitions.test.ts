import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setup } from '../testing/setup'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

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
    edit(source.value.replace('Espada', 'Espada +1'))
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
    edit('<ul><li key="potion">Poción</li><li key="sword">Espada</li></ul>')
    expect(animate).toHaveBeenCalled()
    edit('<ul><li key="sword">Espada</li></ul>')
    expect(app.querySelector('#virtual .leaving [data-operation="REMOVE"]')).not.toBeNull()
    expect(app.querySelector('#virtual .leaving [data-path]')).toBeNull()
  } finally {
    Reflect.deleteProperty(SVGElement.prototype, 'animate')
  }
})

it.each([
  ['<ul title="hi"><li key="sword">Espada</li><li key="potion">Poción</li></ul>', 'UPDATE'],
  ['<ul><li key="sword">A</li><li key="potion">Poción</li></ul>', 'TEXT'],
  ['<ul><li key="potion">Poción</li><li key="sword">Espada</li></ul>', 'MOVE'],
  ['<ul><li key="sword">Espada</li></ul>', 'REMOVE'],
  ['<p>Hola</p>', 'REPLACE'],
])('signals the operation for %s', (source, operation) => {
  const { app, edit } = setup()
  edit(source)
  expect(app.querySelector('#virtual .active')?.getAttribute('data-operation')).toBe(operation)
  vi.advanceTimersByTime(350)
  expect(app.querySelector('#live .active')?.getAttribute('data-operation')).toBe(operation)
  expect(app.querySelector('#changes b')?.getAttribute('data-operation')).toBe(operation)
})

it('highlights the final position of an edited child after a move', () => {
  const { app, edit, dom } = setup()
  const first = dom.querySelector('li')
  edit('<ul><li key="potion">Poción</li><li key="sword">Espada roja</li></ul>')
  vi.advanceTimersByTime(350)
  expect(dom.querySelectorAll('li')[1]).toBe(first)
  expect(app.querySelector('#live [data-path="1.0"].active')?.textContent).toContain('Espada roja')
  expect(app.querySelector('#changes')?.textContent).toContain('MOVE')
  expect(app.querySelector('#changes')?.textContent).toContain('TEXT')
})
