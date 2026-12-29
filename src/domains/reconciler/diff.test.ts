import { expect, it } from 'vitest'
import { h } from '../vdom'
import { diff } from './diff'

it('patches attributes before descending into the retained element', () => {
  const previous = h('div', {}, [h('p', { title: 'old' }, ['A'])])
  const next = h('div', {}, [h('p', { class: 'active' }, ['B'])])

  expect(diff(previous, next)).toEqual([
    { type: 'COMPARE', path: [] },
    { type: 'COMPARE', path: [0] },
    { type: 'UPDATE', path: [0], changes: { set: { class: 'active' }, remove: ['title'] } },
    { type: 'COMPARE', path: [0, 0] },
    { type: 'TEXT', path: [0, 0], value: 'B' },
  ])
})

it('updates only changed text, including an empty string', () => {
  const previous = h('p', {}, ['Hola', '!'])
  const next = h('p', {}, ['', '!'])

  expect(diff(previous, next)).toEqual([
    { type: 'COMPARE', path: [] },
    { type: 'COMPARE', path: [0] },
    { type: 'TEXT', path: [0], value: '' },
    { type: 'COMPARE', path: [1] },
  ])
})

it.each([
  { previous: h('p', {}, ['old']), next: h('div', {}, ['new']) },
  { previous: 'old', next: h('span', {}, ['new']) },
  { previous: h('span', {}, ['old']), next: 'new' },
  { previous: h('li', { key: 0 }), next: h('li', { key: 1 }) },
])('replaces $previous with $next without traversing descendants', ({ previous, next }) => {
  expect(diff(previous, next)).toEqual([
    { type: 'COMPARE', path: [] },
    { type: 'REPLACE', path: [], node: next },
  ])
})

it('compares equal trees in depth-first order without mutations', () => {
  const tree = () => h('p', {}, ['Hola', h('strong', {}, [' mundo']), '!'])

  expect(diff(tree(), tree())).toEqual([
    { type: 'COMPARE', path: [] },
    { type: 'COMPARE', path: [0] },
    { type: 'COMPARE', path: [1] },
    { type: 'COMPARE', path: [1, 0] },
    { type: 'COMPARE', path: [2] },
  ])
})

it('appends each new subtree in order without comparing its descendants', () => {
  const item = h('strong', {}, ['mundo'])
  const previous = h('p', {}, ['Hola'])
  const next = h('p', {}, ['Hola', '', item])

  expect(diff(previous, next)).toEqual([
    { type: 'COMPARE', path: [] },
    { type: 'COMPARE', path: [0] },
    { type: 'CREATE', path: [1], node: '' },
    { type: 'CREATE', path: [2], node: item },
  ])
})

it('removes surplus children from right to left so remaining paths stay valid', () => {
  const previous = h('div', {}, [h('p', {}, ['A', h('br'), ''])])
  const next = h('div', {}, [h('p', {}, ['A'])])

  expect(diff(previous, next)).toEqual([
    { type: 'COMPARE', path: [] },
    { type: 'COMPARE', path: [0] },
    { type: 'COMPARE', path: [0, 0] },
    { type: 'REMOVE', path: [0, 2] },
    { type: 'REMOVE', path: [0, 1] },
  ])
})

it('matches unkeyed siblings by position when prepending an item', () => {
  const item = (text: string) => h('li', {}, [text])
  const previous = h('ul', {}, [item('B'), item('C')])
  const next = h('ul', {}, [item('A'), item('B'), item('C')])

  expect(diff(previous, next).filter(event => event.type !== 'COMPARE')).toEqual([
    { type: 'TEXT', path: [0, 0], value: 'A' },
    { type: 'TEXT', path: [1, 0], value: 'B' },
    { type: 'CREATE', path: [2], node: item('C') },
  ])
})
