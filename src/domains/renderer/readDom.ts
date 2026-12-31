import { h, type VNode } from '../vdom'

export function readDom(node: Node): VNode {
  if (node.nodeType === node.TEXT_NODE) return node.nodeValue ?? ''
  const element = node as Element
  const props = Object.fromEntries(Array.from(element.attributes, a => [a.name, a.value]))
  return h(element.localName, props, Array.from(node.childNodes, readDom))
}
