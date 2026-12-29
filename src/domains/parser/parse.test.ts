import { expect, it } from 'vitest'
import { parse } from './parse'
import { h } from '../vdom'

it('maps JSX to vnodes', () => {
  const result = parse('<ul>\n  <li key={0} className="fruit">A &amp; B</li>\n</ul>')
  expect(result).toEqual(h('ul', {}, [h('li', { key: 0, class: 'fruit' }, ['A & B'])]))
})

it.each(['<script/>','<p onClick="x"/>','<p>{alert(1)}</p>', '<p {...args}/>','<p />; run()',
  '<div><b key="a"/><i key="a"/></div>', '<x-widget/>','<div>','<div style="display:none"/>',
])('rejects %s', source => {
  expect(() => parse(source)).toThrow()
})
