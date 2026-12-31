import { expect, it } from 'vitest'
import { completions } from './completions'

it('generates JSX snippets for normal and void elements', () => {
  const items = completions('<')
  expect(items).toContainEqual({ label: 'img', insertText: 'img />' })
  expect(items).toContainEqual({ label: 'table', insertText: 'table>$0</table>' })
  expect(items.some(item => item.label === 'script')).toBe(false)
})

it('suggests only applicable attributes, including across lines', () => {
  const labels = (prefix: string) => completions(prefix).map(item => item.label)
  expect(labels('<input\n  ')).toEqual(expect.arrayContaining(['placeholder', 'className', 'key', 'required']))
  expect(labels('<label ')).toContain('htmlFor')
  expect(labels('<div ')).not.toContain('placeholder')
  expect(labels('<img ')).not.toContain('src')
  expect(labels('<input className="x" ')).not.toContain('class')
  expect(labels('<p>Texto ')).toEqual([])
})
