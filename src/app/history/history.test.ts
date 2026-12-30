// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { start } from '../start'
import { initialSource } from '../../examples/initial'

beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers() })
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers() })

function setup() {
  const app = document.createElement('div')
  start(app)
  const source = app.querySelector('textarea')!
  function edit(value: string, delay = 350) {
    source.value = value
    source.dispatchEvent(new Event('input'))
    vi.advanceTimersByTime(delay)
  }
  const click = (selector: string) => app.querySelector<HTMLElement>(selector)!.click()
  const entries = () => [...app.querySelectorAll<HTMLDetailsElement>('#history details')]
  return { app, edit, source, click, entries }
}

it('records only committed mutations and restores valid JSX without another entry', () => {
  const lab = setup()
  lab.edit('<p>A</p>', 50)
  lab.edit('<p>B</p>', 349)
  expect(lab.app.querySelector('#history-count')?.textContent).toBe('0')
  vi.advanceTimersByTime(1)
  lab.edit('<p>B</p>\n')
  lab.edit('<p>')
  const restored = setup()
  restored.click('#history-tab')
  expect(restored.entries()).toHaveLength(1)
  expect(restored.source.value).toBe('<p>B</p>\n')
  expect(restored.app.querySelector('#live')?.textContent).toContain('B')
})

it('restores code during the delay without recording an unapplied mutation', () => {
  setup().edit('<p>Piña 🍍</p>', 100)
  const { source, app } = setup()
  expect(source.value).toBe('<p>Piña 🍍</p>')
  expect(app.querySelector('#history-count')?.textContent).toBe('0')
})

it('preserves expanded diffs and their metrics when new changes arrive', () => {
  const { edit, entries, click, app } = setup()
  edit('<p>A</p>')
  click('#history-tab')
  const first = entries()[0]
  first.querySelector('summary')!.click()
  edit('<p>B</p>')
  expect(entries()[1]).toBe(first)
  expect(first.open).toBe(true)
  expect(first.querySelector('footer')?.textContent).toContain('Reutilizados 0')
  expect(entries()[0].querySelector('footer')?.textContent).toContain('Reutilizados 2')
  expect(first.querySelector('summary')?.textContent).toBe('1 reemplazo · 0 nodos reutilizados')
  click('#latest-tab')
  expect(app.querySelector('#changes ins')?.textContent).toBe('"B"')
})

it('retains the latest 20 immutable diffs, browses and clears without altering the workspace', () => {
  const { app, edit, click, entries, source } = setup()
  for (let i = 0; i <= 20; i++) edit('<p>' + i + '</p>')
  const trees = app.querySelector('.trees')!.innerHTML
  click('#history-tab')
  expect(entries()).toHaveLength(20)
  expect(entries()[0].querySelector('ins')?.textContent).toBe('"20"')
  entries()[19].querySelector('summary')!.click()
  expect(entries()[19].querySelector('ins')?.textContent).toBe('"1"')
  expect(entries()[19].textContent).toContain('2 nodos reutilizados')
  click('#clear-history')
  expect(app.querySelector('.trees')!.innerHTML).toBe(trees)
  expect(source.value).toBe('<p>20</p>')
  const restored = setup()
  restored.click('#history-tab')
  expect(restored.entries()).toHaveLength(0)
  expect(restored.source.value).toBe(source.value)
})

it('keeps only text and numbers, recovers from damaged storage and works without storage', () => {
  setup().edit('<div>Prueba</div>')
  const key = sessionStorage.key(0)!
  expect(sessionStorage.getItem(key)).not.toContain('"children"')
  sessionStorage.setItem(key, '{')
  expect(setup().source.value).toBe(initialSource)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error() })
  const lab = setup()
  lab.edit('<p>X</p>')
  lab.click('#history-tab')
  expect(lab.entries()).toHaveLength(1)
})
