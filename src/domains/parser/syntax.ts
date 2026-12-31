import { Parser } from 'acorn'
import jsx from 'acorn-jsx'
import { maxLength } from './constants'
import { InputError } from './errors'
import type { SyntaxNode } from './types'

const parser = Parser.extend(jsx({ allowNamespaces: false }))

export function readRoot(source: string): SyntaxNode {
  if (source.length > maxLength) throw new InputError('long', 1)
  try {
    const program = parser.parse(source, { ecmaVersion: 2022, locations: true })
    const first = program.body[0]
    if (program.body.length !== 1 || first.type !== 'ExpressionStatement') {
      throw new InputError('single', program.body[1]?.loc?.start.line ?? 1)
    }
    return first.expression as unknown as SyntaxNode
  } catch (error) {
    if (error instanceof InputError) throw error
    const line = (error as { loc?: { line: number } }).loc?.line ?? 1
    throw new InputError('invalid', line)
  }
}
