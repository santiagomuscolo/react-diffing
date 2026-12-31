import { templateKeyPattern } from './patterns'
import { expect, it, vi } from 'vitest'
import { setup } from '../app/testing/setup'
import es from './dictionaries/es.json'
import en from './dictionaries/en.json'
import { template } from '../app/template'
import { chooseLanguage } from './index'

it('localizes only the starter inventory and keeps the signature out of the DOM', () => {
  sessionStorage.clear()
  chooseLanguage('en')
  try {
    const { app, source, dom, edit } = setup()
    const click = (selector: string) => app.querySelector<HTMLElement>(selector)!.click()
    expect(source.value.startsWith('// Have fun experimenting! With love, Santi ♡\n\n<ul>')).toBe(true)
    expect(dom.textContent).toBe('SwordPotion')
    click('[lang=es]')
    expect(source.value.startsWith('// Jueguen sin miedo. Con amor, Santi ♡\n\n<ul>')).toBe(true)
    expect(dom.textContent).toBe('EspadaPoción')
    expect(app.querySelector('#history-count')?.textContent).toBe('0')
    edit('<section>')
    click('[lang=en]')
    expect(source.value).toBe('<section>')
    click('#restore')
    expect(source.value).toContain('Sword')
    click('[lang=es]')
    expect(source.value).toContain('Espada')
    click('#undo-restore')
    expect(source.value).toBe('<section>')
  } finally {
    chooseLanguage('es')
    sessionStorage.clear()
  }
})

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
  source.value = source.value.replace('Espada','Espada +1')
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
  expect(source.value).toContain('Espada +1')
  source.value = '<p>'
  source.dispatchEvent(new Event('input'))
  expect(get('#error').textContent).toContain('Invalid JSX')
  get('[lang=es]').click()
  expect(get('#error').textContent).toContain('JSX inválido')
  vi.useRealTimers()
})
