// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { diff } from '../reconciler'
import { h, type VNode } from '../vdom'
import { applyEvent, mount } from './index'

function updateList(before: VNode[], after: VNode[]) {
  const container = document.createElement('div')
  const previous = h('ul', {}, before)
  const next = h('ul', {}, after)
  const root = mount(container, previous)
  const original = Array.from(root.childNodes)
  for (const event of diff(previous, next)) applyEvent(container, event)

  const fresh = document.createElement('div')
  mount(fresh, next)
  expect(container.isEqualNode(fresh)).toBe(true)
  return { original, current: Array.from(root.childNodes) }
}

const item = (key: string) => h('li', { key }, [key])

it('distinguishes explicit key "0" from unkeyed position zero', () => {
  const { original, current } = updateList(['plain', item('0')], [item('0'), 'plain'])
  expect(current[0]).toBe(original[1])
  expect(current[1]).not.toBe(original[0])
})

function permutations(keys: string[]): string[][] {
  if (!keys.length) return [[]]
  return keys.flatMap(key =>
    permutations(keys.filter(other => other !== key)).map(tail => [key, ...tail])
  )
}

it('preserves all four identities across every permutation', () => {
  const keys = ['A', 'B', 'C', 'D']
  for (const order of permutations(keys)) {
    const { original, current } = updateList(keys.map(item), order.map(item))
    order.forEach((key, index) => {
      expect(current[index], order.join('')).toBe(original[keys.indexOf(key)])
    })
  }
})

it('scopes keys to their own parent when both levels move', () => {
  const group = (key: string, labels: string[]) => h('li', { key }, [
    h('ul', {}, labels.map(item)),
  ])
  const before = [group('one', ['A', 'B']), group('two', ['A', 'B'])]
  const after = [group('two', ['B', 'A']), group('one', ['B', 'A'])]
  const container = document.createElement('div')
  const root = mount(container, h('ul', {}, before))
  const firstA = root.firstChild?.firstChild?.firstChild
  const secondA = root.lastChild?.firstChild?.firstChild

  for (const event of diff(h('ul', {}, before), h('ul', {}, after))) {
    applyEvent(container, event)
  }

  expect(root.firstChild?.firstChild?.lastChild).toBe(secondA)
  expect(root.lastChild?.firstChild?.lastChild).toBe(firstA)
})

it('preserves moved nodes across removals, updates, reordering and insertion', () => {
  const { original, current } = updateList(
    ['A', 'X', 'B', 'C'].map(item),
    [item('C'), item('D'), h('li', { key: 'B', class: 'active' }, ['updated']), item('A')],
  )
  expect(current[0]).toBe(original[3])
  expect(current[2]).toBe(original[2])
  expect(current[3]).toBe(original[0])
  expect(original[1].parentNode).toBeNull()
})

it('only preserves unkeyed children that have the same position and type', () => {
  const plain = h('li', {}, ['plain'])
  const { original, current } = updateList(
    [item('A'), plain, item('B'), 'text'],
    [item('B'), plain, 'text', item('A')],
  )
  expect(current[0]).toBe(original[2])
  expect(current[1]).toBe(original[1])
  expect(current[2]).not.toBe(original[3])
  expect(current[3]).toBe(original[0])
})

it('replaces a child whose type changes despite the same key', () => {
  const { original, current } = updateList([item('A')], [h('div', { key: 'A' })])
  expect(current[0]).not.toBe(original[0])
})

it('keeps keyed DOM nodes when prepending an item', () => {
  const { original, current } = updateList(['B', 'C'].map(item), ['A', 'B', 'C'].map(item))
  expect(current[1]).toBe(original[0])
  expect(current[2]).toBe(original[1])
})

it('reuses positions instead of item identities without keys', () => {
  const plain = (label: string) => h('li', {}, [label])
  const { original, current } = updateList(['B', 'C'].map(plain), ['A', 'B', 'C'].map(plain))
  expect(current[0]).toBe(original[0])
  expect(current[1]).toBe(original[1])
})
