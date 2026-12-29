import type { VNode } from '../vdom'
import { createNode } from './createNode'

export function mount(container: Element, tree: VNode): ChildNode {
  const root = createNode(container.ownerDocument, tree)
  container.replaceChildren(root)
  return root
}
