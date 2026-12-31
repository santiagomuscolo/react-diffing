import { expect, it } from 'vitest'
import { parseDocument, InputError } from './index'

it('locates the innermost node and the exact source span for each path', () => {
  const source = '<ul>\n  <li>A</li><li>B</li>\n</ul>'
  const doc = parseDocument(source)
  expect(doc.pathAt(source.indexOf('B'))).toBe('1.0')
  expect(doc.pathAt(source.indexOf('</li>'))).toBe('0')
  expect(doc.lines.get('1')).toBe(2)
  expect(source.slice(...doc.ranges.get('1')!)).toBe('<li>B</li>')
  expect(doc.pathAt(source.length)).toBeUndefined()
})

it('reports the offending key and line independently of the UI language', () => {
  expect.assertions(2)
  try {
    parseDocument('<ul><li key="fruit"/>\n<li key="fruit"/></ul>')
  } catch (error) {
    expect(error).toBeInstanceOf(InputError)
    expect(error).toMatchObject({ code: 'duplicate', line: 2, detail: 'fruit' })
  }
})
