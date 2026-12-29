import { expect, it } from 'vitest'
import { h } from './h'

it('creates a leaf with empty props and children by default', () => {
  expect(h('br')).toEqual({ type: 'br', props: {}, children: [] })
})

it('keeps key separate from DOM attributes and preserves child order', () => {
  const props = Object.freeze({ key: 0, id: 'item' })
  const child = h('strong')
  expect(h('li', props, ['Apple', child])).toEqual({
    type: 'li',
    key: 0,
    props: { id: 'item' },
    children: ['Apple', child],
  })
})
