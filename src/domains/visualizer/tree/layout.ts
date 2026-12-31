import type { VNode } from '../../vdom'
import type { NodePath } from '../../reconciler'
import { COLUMN, ROW } from '../constants'
import type { TreeNode } from '../types'

function count(node: VNode): number {
  return typeof node === 'string' ? 0 : node.children.reduce<number>((n, child) => n + 1 + count(child), 0)
}

export function layout(root: VNode, folded: ReadonlySet<string>) {
  const nodes: TreeNode[] = []
  let leaves = 0
  let depth = 0
  function visit(node: VNode, path: NodePath, parent?: TreeNode): number {
    const text = typeof node === 'string'
    const detail = text ? undefined : node.key !== undefined
      ? 'key=' + node.key
      : Object.entries(node.props).map(([name, value]) => name + '=' + value).join(' ')
    const entry: TreeNode = {
      folded: folded.has(path.join('.')),
      descendants: text ? 0 : node.children.length,
      label: text ? JSON.stringify(node) : '<' + node.type + '>',
      detail, text, path, parent, x: 0, y: 40 + path.length * ROW,
    }
    nodes.push(entry)
    depth = Math.max(depth, path.length)
    if (entry.folded) entry.descendants = count(node)
    if (text || !node.children.length || entry.folded) {
      entry.x = (leaves++ + 0.5) * COLUMN
    } else {
      const positions = node.children.map((child, i) => visit(child, [...path, i], entry))
      entry.x = (positions[0] + positions[positions.length - 1]) / 2
    }
    return entry.x
  }
  visit(root, [])
  return { nodes, width: leaves * COLUMN, height: depth * ROW + 80 }
}
