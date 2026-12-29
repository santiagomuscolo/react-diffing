import { expect, it } from 'vitest'
import { reconcileChildren } from './reconcileChildren'

it('pairs siblings by index before creating the remaining children', () => {
  const calls: unknown[] = []
  reconcileChildren(['A'], ['B', 'C', 'D'], {
    compare: (index, before, after) => calls.push(['compare', index, before, after]),
    create: (index, node) => calls.push(['create', index, node]),
    remove: index => calls.push(['remove', index]),
    move: () => expect.unreachable(),
  })
  expect(calls).toEqual([
    ['compare', 0, 'A', 'B'],
    ['create', 1, 'C'],
    ['create', 2, 'D'],
  ])
})

it('removes all children from the highest index down to zero', () => {
  const indices: number[] = []
  reconcileChildren(['A', 'B', 'C'], [], {
    compare: () => expect.unreachable(),
    create: () => expect.unreachable(),
    remove: index => indices.push(index),
    move: () => expect.unreachable(),
  })
  expect(indices).toEqual([2, 1, 0])
})
