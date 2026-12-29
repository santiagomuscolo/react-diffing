import type { Mutation } from '../reconciler'
import type { Key, VNode } from '../vdom'
import { mount } from './mount'
import { recordChange } from './recordChange'
import type { ReconciliationMetrics } from './types'

function collect(container: Element) {
  const nodes = new Set<Node>()
  const walker = container.ownerDocument.createTreeWalker(container)
  while (walker.nextNode()) nodes.add(walker.currentNode)
  return nodes
}

export function reconcileDom(
  container: Element,
  changes: readonly Mutation[],
  comparisons: number,
  previousTree: VNode | undefined,
  nextTree: VNode,
) {
  const previous = collect(container)
  // Keys belong to the VDOM. Track them by identity across sibling moves.
  const keys = new WeakMap<Node, Key>()
  function index(node: Node, tree: VNode) {
    if (typeof tree === 'string') return
    if (tree.key !== undefined) keys.set(node, tree.key)
    tree.children.forEach((child, i) => index(node.childNodes[i], child))
  }
  if (previousTree === undefined) mount(container, nextTree)
  else index(container.firstChild!, previousTree)
  const records = changes.map(change => recordChange(container, change, keys))
  const current = collect(container)
  let reused = 0
  for (const node of current) {
    if (previous.has(node)) reused++
  }
  const metrics: ReconciliationMetrics = {
    nodes: current.size, comparisons, mutations: records.length, reused,
  }
  return { records, metrics }
}
