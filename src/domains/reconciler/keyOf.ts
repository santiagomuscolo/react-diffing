import type { VNode } from '../vdom'

export function keyOf(node: VNode): string | undefined {
  return typeof node === 'string' ? undefined : node.key?.toString()
}
