import { templateKeyPattern } from './patterns'
import { expect, it, vi } from 'vitest'
import { setup } from '../app/testing/setup'
import es from './dictionaries/es.json'
import en from './dictionaries/en.json'
import { template } from '../app/template'

const interpolationVariablePattern = /{{\w+}}/g

it('covers every template binding and uses the same keys and variables in both languages', () => {
  function schema(dictionary: Record<string, Record<string, string>>) {
    return Object.fromEntries(Object.entries(dictionary).flatMap(([group, entries]) =>
      Object.entries(entries).map(([name, text]) => {
        expect(text.trim()).not.toBe('')
        return [group + '.' + name, text.match(interpolationVariablePattern)?.sort() ?? []]
      })))
  }
  const keys = schema(es)
  expect(schema(en)).toEqual(keys)
  for (const [, key] of template.matchAll(templateKeyPattern)) expect(Object.hasOwn(keys, key)).toBe(true)
})

it('changes language without restarting the workspace', () => {
  vi.useFakeTimers()
  const { app } = setup()
  const get = (selector: string) => app.querySelector<HTMLElement>(selector)!
  get('[lang=es]').click()
  expect(localStorage.getItem('diffing-lab:language')).toBe('es')
  const source = app.querySelector('textarea')!
  source.value = source.value.replace('Pera','Manzana')
  source.dispatchEvent(new Event('input'))
  vi.advanceTimersByTime(350)
  get('#virtual-zoom-in').click()
  const zoom = get('#virtual-zoom-value').textContent
  get('#history-tab').click()
  get('summary').click()
  get('[lang=en]').click()
  expect(document.documentElement.lang).toBe('en')
  expect(get('#restore').textContent).toContain('Restore')
  expect(get('summary').textContent).toContain('1 text change')
  expect(get('details').hasAttribute('open')).toBe(true)
  expect(get('#virtual-zoom-value').textContent).toBe(zoom)
  expect(source.value).toContain('Manzana')
  source.value = '<p>'
  source.dispatchEvent(new Event('input'))
  expect(get('#error').textContent).toContain('Invalid JSX')
  get('[lang=es]').click()
  expect(get('#error').textContent).toContain('JSX inválido')
  vi.useRealTimers()
})
