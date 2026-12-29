import type { VNode } from '../vdom'
import { setAttributes } from './setAttributes'

export function createNode(doc: Document, node: VNode): Element | Text {
  if (typeof node === 'string') return doc.createTextNode(node)

  const element = doc.createElement(node.type)
  setAttributes(element, node.props)
  for (const child of node.children) {
    element.appendChild(createNode(doc, child))
  }
  return element
}
