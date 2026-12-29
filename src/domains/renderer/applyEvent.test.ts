// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { diff, EventType } from '../reconciler'
import { h, type VNode } from '../vdom'
import { applyEvent } from './applyEvent'
import { mount } from './mount'

function preview(before: VNode) {
  const container = document.createElement('div')
  const root = mount(container, before)

  function update(after: VNode) {
    for (const event of diff(before, after)) applyEvent(container, event)

    const fresh = document.createElement('div')
    mount(fresh, after)
    expect(container.isEqualNode(fresh)).toBe(true)
    return container.firstChild
  }

  return { root, update }
}

it('updates the text in place only when the TEXT event is applied', () => {
  const container = document.createElement('div')
  const before = h('p', {}, ['Hola'])
  const after = h('p', {}, ['Chau'])
  const paragraph = mount(container, before)
  const text = paragraph.firstChild

  for (const event of diff(before, after)) {
    applyEvent(container, event)
    if (event.type === EventType.Compare) expect(text?.nodeValue).toBe('Hola')
  }

  expect(container.firstChild).toBe(paragraph)
  expect(paragraph.firstChild).toBe(text)
  expect(text?.nodeValue).toBe('Chau')
})

it('changes attributes in place, including removals and numeric zero', () => {
  const { root, update } = preview(h('p', { id: 'old', title: 'x' }, ['Hola']))
  const text = root.firstChild
  const result = update(h('p', { id: 'new', tabindex: 0 }, ['Hola']))

  expect(result).toBe(root)
  expect(result?.firstChild).toBe(text)
})

it.each([
  { before: h('p', {}, ['A']), after: h('div', {}, [h('br')]) },
  { before: 'A', after: h('p', {}, ['B']) },
  { before: h('p'), after: '' },
])('replaces the root for $before → $after', ({ before, after }) => {
  const { root, update } = preview(before)
  expect(update(after)).not.toBe(root)
  expect(root.parentNode).toBeNull()
})

it('replaces a nested subtree without touching adjacent text or siblings', () => {
  const sibling = h('span', {}, ['keep'])
  const { root, update } = preview(h('div', {}, ['', 'A', h('p'), sibling]))
  const children = Array.from(root.childNodes)
  const result = update(h('div', {}, ['', 'A', h('section', {}, ['new']), sibling]))

  expect(result).toBe(root)
  expect(root.childNodes[0]).toBe(children[0])
  expect(root.childNodes[1]).toBe(children[1])
  expect(root.childNodes[2]).not.toBe(children[2])
  expect(root.childNodes[3]).toBe(children[3])
})

it('creates nested subtrees and empty text nodes after retained children', () => {
  const { root, update } = preview(h('main', {}, [h('p', {}, ['A'])]))
  const paragraph = root.firstChild
  const text = paragraph?.firstChild
  const result = update(h('main', {}, [
    h('p', {}, ['B', '', h('strong', { title: 'new' }, ['C'])]),
    h('hr'),
  ]))

  expect(result?.firstChild).toBe(paragraph)
  expect(paragraph?.firstChild).toBe(text)
  expect(paragraph?.childNodes).toHaveLength(3)
})

it('removes multiple children while preserving the first node and the next branch', () => {
  const { root, update } = preview(h('main', {}, [
    h('p', {}, ['keep', h('br'), 'more']),
    h('span', {}, ['old']),
    h('div'),
  ]))
  const firstText = root.firstChild?.firstChild
  const span = root.childNodes[1]
  const result = update(h('main', {}, [h('p', {}, ['keep']), h('span', {}, ['new'])]))

  expect(result?.firstChild?.firstChild).toBe(firstText)
  expect(result?.lastChild).toBe(span)
})

it('inserts at the requested index without overwriting the current child', () => {
  const container = document.createElement('div')
  const root = mount(container, h('ul', {}, [h('li', {}, ['B'])]))
  const item = root.firstChild
  applyEvent(container, { type: EventType.Create, path: [0], node: h('li', {}, ['A']) })
  expect(root.textContent).toBe('AB')
  expect(root.lastChild).toBe(item)
})

it('reports a missing target instead of modifying a different node', () => {
  const container = document.createElement('div')
  mount(container, h('p', {}, ['keep']))
  expect(() => applyEvent(container, { type: EventType.Remove, path: [1] }))
    .toThrow('[1]')
  expect(container.textContent).toBe('keep')
})

it('rejects a text event that targets an element', () => {
  const container = document.createElement('div')
  mount(container, h('p', {}, ['keep']))
  expect(() => applyEvent(container, { type: EventType.Text, path: [], value: 'bad' }))
    .toThrow('Expected text')
  expect(container.textContent).toBe('keep')
})

it('updates attributes in a preview owned by another document', () => {
  const frame = document.createElement('iframe')
  document.body.appendChild(frame)
  try {
    const container = frame.contentDocument!.body
    const before = h('p')
    const after = h('p', { title: 'updated' })
    mount(container, before)
    for (const event of diff(before, after)) applyEvent(container, event)
    expect(container.firstElementChild?.getAttribute('title')).toBe('updated')
  } finally {
    frame.remove()
  }
})
