// @vitest-environment jsdom
import { assert, expect, it } from 'vitest'
import { h } from '../vdom'
import { createNode } from './createNode'

it('creates nested DOM nodes with attributes, keeping key out of the DOM', () => {
  const tree = h('ul', { id: 'items' }, [
    h('li', { key: 0, tabindex: 0, title: '' }, ['<strong>Hola</strong>']),
  ])
  const root = createNode(document, tree)
  const item = root.firstChild

  expect(root).toHaveProperty('id', 'items')
  assert.instanceOf(item, HTMLLIElement)
  expect(item.getAttributeNames()).toEqual(['tabindex', 'title'])
  expect(item.getAttribute('tabindex')).toBe('0')
  expect(item.getAttribute('title')).toBe('')
  expect(item.firstChild).toBeInstanceOf(Text)
  expect(item.textContent).toBe('<strong>Hola</strong>')
})
