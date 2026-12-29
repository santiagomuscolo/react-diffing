import { expect, it } from 'vitest'
import { h, type Key } from '../vdom'
import { diff, EventType } from './index'

const item = (key: Key) => h('li', { key }, [String(key)])
const list = (...keys: Key[]) => h('ul', {}, keys.map(item))

it('moves the first child behind the retained sequence in one operation', () => {
  const events = diff(list('A', 'B', 'C'), list('B', 'C', 'A'))
  expect(events.filter(event => event.type !== EventType.Compare)).toEqual([
    { type: 'MOVE', path: [0], toIndex: 2 },
  ])
})

it('uses live positions for each move after removing an obsolete child', () => {
  const events = diff(list('A', 'X', 'B', 'C'), list('C', 'B', 'A'))
  expect(events.filter(event => event.type !== EventType.Compare)).toEqual([
    { type: 'REMOVE', path: [1] },
    { type: 'MOVE', path: [1], toIndex: 2 },
    { type: 'MOVE', path: [0], toIndex: 2 },
  ])
})

it('matches numeric and string representations of the same key', () => {
  expect(diff(list(0), list('0')).every(event => event.type === EventType.Compare)).toBe(true)
})

it('prepends one keyed item without rewriting the other siblings', () => {
  const events = diff(list(0, 'B'), list('A', 0, 'B'))
  expect(events.filter(event => event.type !== EventType.Compare)).toEqual([
    { type: 'CREATE', path: [0], node: item('A') },
  ])
  expect(events).toContainEqual({ type: 'COMPARE', path: [0], nextPath: [1] })
  expect(events).toContainEqual({ type: 'COMPARE', path: [0, 0], nextPath: [1, 0] })
})

it('removes a missing key without replacing the remaining children', () => {
  const events = diff(list('A', 'B', 'C'), list('A', 'C'))
  expect(events.filter(event => event.type !== EventType.Compare)).toEqual([
    { type: 'REMOVE', path: [1] },
  ])
})

it('rejects duplicate keys in either sibling list', () => {
  expect(() => diff(list(0, 0), list(0))).toThrow('Duplicate key "0"')
  expect(() => diff(list(), list('B', 'B'))).toThrow('Duplicate key "B"')
})
