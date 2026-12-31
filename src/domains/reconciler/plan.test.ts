import { expect, it } from 'vitest'
import { h } from '../vdom'
import { planUpdate } from './plan'

it('compares rapid edits against the mounted tree and animates from the latest draft', () => {
  const mounted = h('p', {}, ['A'])
  const draft = h('p', {}, ['B'])
  const plan = planUpdate(mounted, draft, mounted)
  expect(plan.changes).toEqual([])
  expect(plan.comparisons).toBe(2)
  expect(plan.virtualEvents).toContainEqual({ type: 'TEXT', path: [0], value: 'A' })
})

it('shares the comparison when both trees are in sync', () => {
  const old = h('p', {}, ['A'])
  const plan = planUpdate(old, old, h('p', {}, ['B']))
  expect(plan.virtualEvents).toBe(plan.events)
  expect(plan.changes).toHaveLength(1)
  expect(plan.comparisons).toBe(2)
})
