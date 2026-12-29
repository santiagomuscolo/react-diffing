// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { h } from '../vdom'
import { mount } from './mount'

it('mounts a paragraph with a text node in the preview container', () => {
  const container = document.createElement('div')
  const root = mount(container, h('p', {}, ['Hola']))

  expect(container.firstChild).toBe(root)
  expect(root.nodeName).toBe('P')
  expect(root.firstChild).toBeInstanceOf(Text)
  expect(root.firstChild?.nodeValue).toBe('Hola')
})
