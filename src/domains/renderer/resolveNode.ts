import type { NodePath } from '../reconciler'

export function resolveNode(container: Element, path: NodePath): ChildNode {
  let node = container.firstChild
  for (const index of path) {
    node = node?.childNodes.item(index) ?? null
  }
  if (!node) throw new Error(`Missing DOM node at [${path}]`)
  return node
}
