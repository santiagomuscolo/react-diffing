import { h, type VNode } from '../vdom'
import { attributes, maxDepth, maxNodes, tags } from './constants'
import { InputError } from './errors'
import { readRoot } from './syntax'
import type { SyntaxNode } from './types'

function readProps(node: SyntaxNode) {
  const props: Record<string, string | number> = {}
  for (const attr of node.openingElement!.attributes) {
    const name = attr.name?.name
    const key = name === 'className' ? 'class' : name
    const literal = attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value
    const value = literal?.value
    if (!key || !attributes.includes(key) || Object.hasOwn(props, key) || literal?.type !== 'Literal'
      || (typeof value !== 'string' && typeof value !== 'number')) {
      throw new InputError('attribute', attr.loc.start.line)
    }
    props[key] = value
  }
  return props
}

export function parse(source: string, lines?: Map<string, number>, ranges?: Map<string, [number, number]>): VNode {
  const root = readRoot(source)
  let nodeCount = 0
  function visit(node: SyntaxNode, path: number[]): VNode {
    const line = node.loc.start.line
    if (path.length > maxDepth || nodeCount >= maxNodes) throw new InputError('simplify', line)
    nodeCount++
    lines?.set(path.join('.'), line)
    ranges?.set(path.join('.'), [node.start, node.end])
    if (node.type === 'JSXText') {
      return String(node.value).replace(/[ \t]*\r?\n[ \t]*/g, ' ').replace(/^ | $/g, match =>
        String(node.value).includes('\n') ? '' : match)
    }
    const tag = node.openingElement?.name.name
    if (node.type !== 'JSXElement' || !tag || !tags.includes(tag)) {
      throw new InputError('tags', line)
    }
    const props = readProps(node)
    const children: VNode[] = []
    const keys = new Set<string>()
    for (const child of node.children!) {
      if (child.type === 'JSXText' && /^\s*\n\s*$/.test(String(child.value))) continue
      if (tag === 'br' || tag === 'hr') throw new InputError('children', line)
      const result = visit(child, [...path, children.length])
      if (typeof result !== 'string' && result.key !== undefined) {
        const key = String(result.key)
        if (keys.has(key)) throw new InputError('duplicate', child.loc.start.line, key)
        keys.add(key)
      }
      children.push(result)
    }
    return h(tag, props, children)
  }
  return visit(root, [])
}
