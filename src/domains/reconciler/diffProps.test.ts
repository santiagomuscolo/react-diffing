import { expect, it } from 'vitest'
import { diffProps } from './diffProps'

it('ignores attribute ordering', () => {
  expect(diffProps({ id: 'a', title: 'A' }, { title: 'A', id: 'a' })).toBeNull()
})

it('reports only the attributes to set and remove without mutating the inputs', () => {
  const previous = Object.freeze({ id: 'a', tabindex: 1, title: 'A' })
  const next = Object.freeze({ id: 'a', tabindex: 0, class: '' })

  expect(diffProps(previous, next)).toEqual({
    set: { tabindex: 0, class: '' },
    remove: ['title'],
  })
})

it('distinguishes own attributes from inherited properties', () => {
  expect(diffProps({ title: 'A', constructor: 'old' }, {})).toEqual({
    set: {},
    remove: ['title', 'constructor'],
  })
})
