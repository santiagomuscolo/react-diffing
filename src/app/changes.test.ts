// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { start } from './start'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('explains a root key change even when the resulting HTML is identical', () => {
  const { edit, text, metrics } = setup()
  edit('<p key="a">Hola</p>')
  edit('<p key="b">Hola</p>')
  expect(text('del')).toContain('key="a"')
  expect(text('ins')).toContain('key="b"')
  expect(metrics()).toEqual([2, 1, 1, 0])
})

it('renders text resembling markup as plain text and ignores intermediate edits', () => {
  const { edit, app, text, metrics } = setup()
  edit('<p>A</p>')
  edit('<p>B</p>', 20)
  edit('<p>&lt;img /&gt;</p>')
  expect(text('del')).toContain('A')
  expect(text('ins')).toContain('<img />')
  expect(app.querySelector('#changes img')).toBeNull()
  expect(metrics()).toEqual([2, 2, 1, 2])
})

function setup() {
  const app = document.createElement('div')
  start(app)
  const source = app.querySelector('textarea')!
  function edit(code: string, wait = 350) {
    source.value = code
    source.dispatchEvent(new Event('input'))
    vi.advanceTimersByTime(wait)
  }
  const metrics = () => Array.from(app.querySelectorAll('#metrics strong'), el => Number(el.textContent))
  const text = (selector: string) => app.querySelector('#changes ' + selector)?.textContent
  return { app, source, edit, metrics, text }
}

it('shows the committed text diff and counts unchanged DOM identities', () => {
  const { edit, source, text, metrics } = setup()
  expect(metrics()).toEqual([5, 0, 0, 0])
  edit(source.value.replace('Pera', 'Kiwi'), 349)
  expect(text('del')).toBeUndefined()
  vi.advanceTimersByTime(1)
  expect(text('del')).toContain('Pera')
  expect(text('ins')).toContain('Kiwi')
  expect(text('code')).toContain('[0][0]')
  expect(metrics()).toEqual([5, 5, 1, 5])
  edit('<ul>')
  expect(text('del')).toContain('Pera')
  expect(metrics()).toEqual([5, 5, 1, 5])
})

it('distinguishes a moved node from a replaced subtree', () => {
  const { edit, metrics, text } = setup()
  edit('<ul><li key="mango">Mango</li><li key="pera">Pera</li></ul>')
  expect(metrics()).toEqual([5, 5, 1, 5])
  expect(text('del')).toContain('[0]')
  expect(text('ins')).toContain('[1]')
  edit('<section><b>Hola</b></section>')
  expect(metrics()).toEqual([3, 1, 1, 0])
  expect(text('del')).toContain('<ul>')
  expect(text('ins')).toContain('<section>')
})

it('shows attribute edits without repeating unchanged properties', () => {
  const { edit, metrics, text } = setup()
  edit('<p title="Uno" className="item" lang="es">A</p>')
  edit('<p title="Dos" dir="rtl" lang="es">A</p>')
  expect(text('del')).toContain('title="Uno"')
  expect(text('del')).toContain('class="item"')
  expect(text('ins')).toContain('title="Dos"')
  expect(text('ins')).toContain('dir="rtl"')
  expect(text('ins')).not.toContain('lang=')
  expect(metrics()).toEqual([2, 2, 1, 2])
})

it('shows one-sided insertions and removals and counts descendants', () => {
  const { edit, source, metrics, text } = setup()
  const original = source.value
  edit(original.replace('<ul>', '<ul><li key="x">X</li>'))
  expect(metrics()).toEqual([7, 5, 1, 5])
  expect(text('ins')).toContain('X')
  expect(text('del')).toBeUndefined()
  edit(original)
  expect(text('del')).toContain('X')
  expect(text('ins')).toBeUndefined()
  expect(metrics()).toEqual([5, 5, 1, 5])
})
