import { Parser } from 'acorn'
import jsx from 'acorn-jsx'
import { h, type VNode } from '../vdom'
import { attributes, maxLength, tags } from './constants'
import type { SyntaxNode } from './types'

const parser = Parser.extend(jsx({ allowNamespaces: false }))

export class InputError extends Error {
  constructor(message: string, line: number) {
    super(message)
    this.line = line
  }
  readonly line: number
}

export function parse(source: string, lines?: Map<string, number>, ranges?: Map<string, [number, number]>): VNode {
  if (source.length > maxLength) throw new InputError('El ejemplo es demasiado largo.', 1)
  let root: SyntaxNode
  try {
    const program = parser.parse(source, { ecmaVersion: 2022, locations: true })
    const first = program.body[0]
    if (program.body.length !== 1 || first.type !== 'ExpressionStatement') {
      throw new InputError('Escribí un único árbol JSX.', program.body[1]?.loc?.start.line ?? 1)
    }
    root = first.expression as unknown as SyntaxNode
  } catch (error) {
    if (error instanceof InputError) throw error
    const line = (error as { loc?: { line: number } }).loc?.line ?? 1
    throw new InputError('JSX inválido. Revisá las etiquetas y comillas.', line)
  }

  let nodeCount = 0
  function visit(node: SyntaxNode, path: number[]): VNode {
    const line = node.loc.start.line
    if (path.length > 20 || nodeCount >= 150) throw new InputError('Simplificá el árbol.', line)
    nodeCount++
    lines?.set(path.join('.'), line)
    ranges?.set(path.join('.'), [node.start, node.end])
    if (node.type === 'JSXText') {
      return String(node.value).replace(/[ \t]*\r?\n[ \t]*/g, ' ').replace(/^ | $/g, match =>
        String(node.value).includes('\n') ? '' : match)
    }
    const tag = node.openingElement?.name.name
    if (node.type !== 'JSXElement' || !tag || !tags.includes(tag)) {
      throw new InputError('Usá etiquetas HTML permitidas y texto sin expresiones.', line)
    }
    const props: Record<string, string | number> = {}
    for (const attr of node.openingElement!.attributes) {
      const name = attr.name?.name
      const key = name === 'className' ? 'class' : name
      const literal = attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value
      const value = literal?.value
      if (!key || !attributes.includes(key) || Object.hasOwn(props, key) || literal?.type !== 'Literal'
        || (typeof value !== 'string' && typeof value !== 'number')) {
        throw new InputError('Atributo inválido. Usá valores de texto o números.', attr.loc.start.line)
      }
      props[key] = value
    }
    const children: VNode[] = []
    const keys = new Set<string>()
    for (const child of node.children!) {
      if (child.type === 'JSXText' && /^\s*\n\s*$/.test(String(child.value))) continue
      if (tag === 'br' || tag === 'hr') throw new InputError('Esta etiqueta no admite hijos.', line)
      const result = visit(child, [...path, children.length])
      if (typeof result !== 'string' && result.key !== undefined) {
        const key = String(result.key)
        if (keys.has(key)) throw new InputError('Key repetida: ' + key, child.loc.start.line)
        keys.add(key)
      }
      children.push(result)
    }
    return h(tag, props, children)
  }
  return visit(root, [])
}
