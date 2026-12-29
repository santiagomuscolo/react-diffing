import type { Attributes, VElement, VNode } from './types'

export function h(
  type: string,
  { key, ...props }: Attributes = {},
  children: readonly VNode[] = [],
): VElement {
  return { type, key, props, children }
}
