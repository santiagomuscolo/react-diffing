import { h, type VNode } from '../vdom'
import { isValidTag, isVoidElement } from '../html'
import { maxDepth, maxNodes } from './constants'
import { readProps } from './readProps'
import { InputError } from './errors'
import { readRoot } from './syntax'
import type { SyntaxNode } from './types'

const lineBreakWithIndentation = /[ \t]*\r?\n[ \t]*/g
const leadingOrTrailingSpace = /^ | $/g
const whitespaceOnlyMultilineText = /^\s*\n\s*$/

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
      return String(node.value).replace(lineBreakWithIndentation, ' ').replace(leadingOrTrailingSpace, match =>
        String(node.value).includes('\n') ? '' : match)
    }
    const tag = node.openingElement?.name.name
    if (node.type !== 'JSXElement' || !tag || !isValidTag(tag)) {
      throw new InputError('tags', line)
    }
    const props = readProps(tag, node.openingElement!.attributes)
    const children: VNode[] = []
    const keys = new Set<string>()
    for (const child of node.children!) {
      if (child.type === 'JSXText' && whitespaceOnlyMultilineText.test(String(child.value))) continue
      if (isVoidElement(tag)) throw new InputError('children', line)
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
