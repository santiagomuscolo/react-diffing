import type { Mutation } from '../reconciler'
import type { Key, VNode } from '../vdom'
import { applyEvent } from './applyEvent'
import { resolveNode } from './resolveNode'
import type { ChangeRecord } from './types'

function keyOf(tree: VNode) {
  return typeof tree === 'string' ? undefined : tree.key
}

function markup(node: ChildNode, key?: Key) {
  const prefix = key === undefined ? '' : 'key=' + JSON.stringify(key) + '  '
  return node.nodeType === node.TEXT_NODE ? JSON.stringify(node.nodeValue) : prefix + (node as Element).outerHTML
}

function attributes(node: Element, names: string[]) {
  return names.filter(name => node.hasAttribute(name))
    .map(name => name + '=' + JSON.stringify(node.getAttribute(name))).join(' ') || undefined
}

// Read at the moment of each mutation: earlier moves may have shifted the paths.
export function recordChange(container: Element, change: Mutation, keys: WeakMap<Node, Key>): ChangeRecord {
  const { path } = change
  if (change.type === 'CREATE') {
    applyEvent(container, change)
    return { change, after: markup(resolveNode(container, path), keyOf(change.node)) }
  }

  const node = resolveNode(container, path)
  if (change.type === 'UPDATE') {
    const names = [...Object.keys(change.changes.set), ...change.changes.remove]
    const before = attributes(node as Element, names)
    applyEvent(container, change)
    return { change, before, after: attributes(node as Element, names) }
  }

  const before = markup(node, keys.get(node))
  applyEvent(container, change)
  if (change.type === 'REMOVE') return { change, before }
  if (change.type === 'MOVE') {
    return {
      change,
      before: '[' + path.at(-1) + '] ' + before,
      after: '[' + change.toIndex + '] ' + before,
    }
  }
  if (change.type === 'TEXT') return { change, before, after: markup(node) }
  return { change, before, after: markup(resolveNode(container, path), keyOf(change.node)) }
}
