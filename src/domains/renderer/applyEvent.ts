import { EventType, type DiffEvent } from '../reconciler'
import { createNode } from './createNode'
import { resolveNode } from './resolveNode'
import { setAttributes } from './setAttributes'

function isElement(node: Node): node is Element {
  return node.nodeType === node.ELEMENT_NODE
}

export function applyEvent(container: Element, event: DiffEvent): void {
  if (event.type === EventType.Compare) return

  if (event.type === EventType.Create) {
    const parent = resolveNode(container, event.path.slice(0, -1))
    const index = event.path.at(-1)
    if (index === undefined || index > parent.childNodes.length || index < 0 || !isElement(parent)) {
      throw new Error(`Invalid insertion at [${event.path}]`)
    }
    const child = createNode(container.ownerDocument, event.node)
    parent.insertBefore(child, parent.childNodes.item(index))
    return
  }

  const node = resolveNode(container, event.path)
  switch (event.type) {
    case EventType.Move: {
      const parent = node.parentNode
      const from = event.path.at(-1)
      if (
        !parent || from === undefined ||
        event.toIndex < 0 || event.toIndex >= parent.childNodes.length
      ) {
        throw new Error(`Invalid move at [${event.path}]`)
      }
      const reference = event.toIndex + (from < event.toIndex ? 1 : 0)
      parent.insertBefore(node, parent.childNodes.item(reference))
      return
    }
    case EventType.Remove:
      node.remove()
      return
    case EventType.Text:
      if (node.nodeType !== node.TEXT_NODE) throw new Error(`Expected text at [${event.path}]`)
      node.nodeValue = event.value
      return
    case EventType.Update:
      if (!isElement(node)) throw new Error(`Expected element at [${event.path}]`)
      for (const name of event.changes.remove) node.removeAttribute(name)
      setAttributes(node, event.changes.set)
      return
    case EventType.Replace:
      node.replaceWith(createNode(container.ownerDocument, event.node))
      return
    default:
      event satisfies never
  }
}
